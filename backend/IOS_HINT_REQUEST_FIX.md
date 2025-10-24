# 🔧 iOS Hint Request Fix - Missing Session & Step Info

**Issue:** Hint requests are logging `"sessionId": "no-session"` and `"stepNumber": "unknown"`  
**Cause:** iOS app is not sending these fields in the hint request  
**Fix:** Update iOS hint request to include session and step information

---

## ❌ **Current iOS Request (Missing Fields)**

```swift
// Current iOS hint request
let requestBody: [String: Any] = [
    "step": [
        "question": step.question,
        "correctAnswer": step.correctAnswer,
        "options": step.options,
        "expression": step.expression
    ],
    "problemContext": problemContext,
    "userGradeLevel": userGradeLevel,
    "userId": userId,
    "deviceId": deviceId
    // ❌ Missing: sessionId
    // ❌ Missing: stepNumber
    // ❌ Missing: userAttempt
]
```

**Resulting Logs:**
```json
{
  "sessionId": "no-session",      // ❌ Not useful
  "stepNumber": "unknown",         // ❌ Can't correlate
  "question": "...",
  "hintText": "..."
}
```

---

## ✅ **Fixed iOS Request (With All Fields)**

```swift
// Fixed iOS hint request with session tracking
let requestBody: [String: Any] = [
    "step": [
        "question": step.question,
        "correctAnswer": step.correctAnswer,
        "options": step.options,
        "expression": step.expression,
        "subject": step.subject  // Optional but helpful
    ],
    "sessionId": session.id,          // ✅ ADD THIS
    "stepNumber": currentStepIndex,   // ✅ ADD THIS (1-5)
    "userAttempt": userLastAnswer,    // ✅ ADD THIS (optional)
    "problemContext": problemContext,
    "userGradeLevel": userGradeLevel,
    "userId": userId,
    "deviceId": deviceId
]
```

**Resulting Logs:**
```json
{
  "sessionId": "user_abc_1729725900",  // ✅ Can track session
  "stepNumber": 3,                      // ✅ Can correlate step
  "question": "...",
  "userAttempt": "40",                  // ✅ See what they tried
  "hintText": "..."
}
```

---

## 📍 **Where to Get These Values in iOS**

### 1. `sessionId`
This should come from your tutoring session object:

```swift
// When you create/start a tutoring session:
struct TutoringSession {
    let id: String  // e.g., "user_f1ba3a5e_1729725900"
    let userId: String
    let deviceId: String
    let steps: [Step]
    var currentStepIndex: Int
    // ...
}

// Use this in hint request:
let sessionId = session.id
```

**If you don't have a session ID yet**, you can generate one:
```swift
let sessionId = "user_\(userId)_\(Int(Date().timeIntervalSince1970))"
// or
let sessionId = "anonymous_\(deviceId)_\(Int(Date().timeIntervalSince1970))"
```

### 2. `stepNumber`
This should be the current step index in your tutoring flow:

```swift
// Your tutoring view should track this:
@State private var currentStepIndex: Int = 0  // 0-based
// or
@State private var currentStepNumber: Int = 1  // 1-based

// Use in hint request:
let stepNumber = currentStepIndex + 1  // If 0-based, convert to 1-based
// or
let stepNumber = currentStepNumber     // If already 1-based
```

### 3. `userAttempt` (Optional but Helpful)
Track what the user selected before requesting the hint:

```swift
@State private var selectedAnswer: String?
@State private var lastSubmittedAnswer: String?

// When user requests hint:
let userAttempt = lastSubmittedAnswer ?? selectedAnswer ?? "not-provided"
```

---

## 🔍 **Where to Add This in iOS Code**

### Find Your Hint Request Function

Look for something like:

```swift
func requestHint(for step: Step) async {
    // ... existing code ...
    
    let requestBody: [String: Any] = [
        // Your current fields
    ]
    
    // ... API call ...
}
```

### Update It To:

```swift
func requestHint(for step: Step, 
                 session: TutoringSession,     // ✅ Add session parameter
                 userAttempt: String? = nil)    // ✅ Add attempt parameter
                 async {
    
    let requestBody: [String: Any] = [
        "step": [
            "question": step.question,
            "correctAnswer": step.correctAnswer,
            "options": step.options,
            "expression": step.expression,
            "subject": step.subject
        ],
        "sessionId": session.id,                          // ✅ NEW
        "stepNumber": session.currentStepIndex + 1,       // ✅ NEW
        "userAttempt": userAttempt ?? "not-provided",     // ✅ NEW
        "problemContext": session.problemContext,
        "userGradeLevel": userGradeLevel,
        "userId": userId,
        "deviceId": deviceId
    ]
    
    // ... rest of API call ...
}
```

---

## 📊 **Expected Backend Logs After Fix**

### Before Fix:
```
🔍 HINT REQUESTED {
  "sessionId": "no-session",        ❌
  "stepNumber": "unknown",          ❌
  "userAttempt": "not-provided",    ❌
  ...
}
```

### After Fix:
```
🔍 HINT REQUESTED {
  "sessionId": "user_f1ba3a5e_1729725900",  ✅
  "stepNumber": 3,                           ✅
  "userAttempt": "40",                       ✅
  "question": "Calculate 5 × 8 + 3",
  "correctAnswer": "43",
  ...
}

💡 HINT GENERATED {
  "sessionId": "user_f1ba3a5e_1729725900",  ✅ Same ID
  "stepNumber": 3,                           ✅ Same step
  "hintText": "Remember PEMDAS...",
  "modelUsed": "gpt-4o-mini",                ✅ Fixed
  "tokenUsage": {                            ✅ Fixed
    "prompt_tokens": 450,
    "completion_tokens": 32,
    "total_tokens": 482
  },
  "cost": {                                  ✅ Fixed
    "total_cost_usd": "0.000087"
  },
  ...
}

💰 HINT TOKEN USAGE & COST {
  "sessionId": "user_f1ba3a5e_1729725900",  ✅ Same ID
  "stepNumber": 3,                           ✅ Same step
  "tokenUsage": { ... },
  "cost": { ... },
  ...
}
```

---

## 🎯 **Benefits After Fix**

### Correlation:
- ✅ Track all hints for a specific tutoring session
- ✅ See which steps need hints most often
- ✅ Correlate hint effectiveness with final answers

### Training Data:
- ✅ Build datasets: (question + wrong_attempt) → hint
- ✅ See which hints work best for specific mistakes
- ✅ Improve hint generation quality

### Analytics:
- ✅ Session-level metrics (e.g., hints per session)
- ✅ Step-level metrics (e.g., which steps are hardest)
- ✅ Cost per session/step

---

## 🧪 **Testing the Fix**

1. **Update iOS code** with the three new fields
2. **Build and run** the iOS app
3. **Submit a homework problem**
4. **Request a hint** for any step
5. **Check Azure logs**:
   ```bash
   az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f | grep "HINT"
   ```

**Look for:**
- ✅ `sessionId` has actual value (not "no-session")
- ✅ `stepNumber` has actual number (not "unknown")
- ✅ `userAttempt` shows what user tried (not "not-provided")
- ✅ `modelUsed` shows "gpt-4o-mini" (not "gpt-4o")
- ✅ `tokenUsage` and `cost` are present

---

## 📝 **Quick Checklist**

iOS code needs to send:
- [ ] `sessionId` - from tutoring session object
- [ ] `stepNumber` - current step index (1-5)
- [ ] `userAttempt` - what user selected/tried (optional)

Backend will then log:
- [ ] Proper session correlation
- [ ] Correct step numbers
- [ ] User's attempted answer
- [ ] Correct model name (gpt-4o-mini)
- [ ] Token usage and cost

---

## 🚀 **Summary**

**What was fixed on backend (deployed):**
- ✅ Model name now shows "gpt-4o-mini" (not "gpt-4o")
- ✅ Token usage now in `💡 HINT GENERATED` log
- ✅ Cost calculation now in `💡 HINT GENERATED` log
- ✅ Correct pricing for gpt-4o-mini ($0.15/$0.60 per 1M tokens)

**What needs to be fixed on iOS:**
- ⏳ Add `sessionId` to hint request
- ⏳ Add `stepNumber` to hint request
- ⏳ Add `userAttempt` to hint request (optional)

---

**Backend Status:** ✅ **DEPLOYED AND READY**  
**iOS Status:** ⏳ **WAITING FOR UPDATE**

Once iOS sends these fields, you'll have perfect session/step correlation in all logs! 🎉

