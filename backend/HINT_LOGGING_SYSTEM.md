# 💡 Comprehensive Hint Logging System

**Implemented:** October 23, 2025  
**Purpose:** Track hint generation with full correlation, cost tracking, and training data collection

---

## 🎯 **What's Logged**

### 1️⃣ **Hint Request Log** (`🔍 HINT REQUESTED`)
Logged when a student requests a hint for a specific step.

```json
{
  "sessionId": "user_f1ba3a5e_1729725900",
  "userId": "f1ba3a5e-b20d-410d-add0-1aefcf5717e5",
  "deviceId": "2CACD9BD-47E4-4F81-8DFA-4E481AA74E86",
  "stepNumber": 3,
  "question": "Problem 1: Calculate 5 × 8 + 3",
  "correctAnswer": "43",
  "userAttempt": "40",
  "subject": "Math",
  "gradeLevel": "3rd grade",
  "hasExpression": true,
  "expression": "5 * 8 + 3",
  "optionsProvided": ["40", "43", "45", "48"],
  "timestamp": "2025-10-23T22:45:32.123Z"
}
```

**Key Fields:**
- `sessionId` - Unique identifier for the tutoring session
- `stepNumber` - Which step (1-5) in the tutoring flow
- `question` - The exact question the student is stuck on
- `userAttempt` - What the student tried (if provided)
- `expression` - Mathematical expression (if calculation engine involved)

---

### 2️⃣ **Hint Generated Log** (`💡 HINT GENERATED`)
Logged immediately after the hint is successfully created.

```json
{
  "sessionId": "user_f1ba3a5e_1729725900",
  "userId": "f1ba3a5e-b20d-410d-add0-1aefcf5717e5",
  "deviceId": "2CACD9BD-47E4-4F81-8DFA-4E481AA74E86",
  "stepNumber": 3,
  "question": "Problem 1: Calculate 5 × 8 + 3",
  "hintText": "Remember order of operations: multiply first (5×8=40), then add 3!",
  "modelUsed": "gpt-4o",
  "calculationEngineInvolved": true,
  "expression": "5 * 8 + 3",
  "generationTimeMs": 1250,
  "timestamp": "2025-10-23T22:45:33.373Z"
}
```

**Key Fields:**
- `hintText` - The actual hint shown to the student
- `modelUsed` - AI model used (gpt-4o)
- `calculationEngineInvolved` - Whether calculation engine was used
- `generationTimeMs` - Time to generate the hint

---

### 3️⃣ **Token Usage & Cost Log** (`💰 HINT TOKEN USAGE & COST`)
Logged with detailed token consumption and USD cost.

```json
{
  "sessionId": "user_f1ba3a5e_1729725900",
  "stepNumber": 3,
  "question": "Problem 1: Calculate 5 × 8 + 3",
  "tokenUsage": {
    "prompt_tokens": 450,
    "completion_tokens": 32,
    "total_tokens": 482,
    "cached_tokens": 0
  },
  "cost": {
    "prompt_cost_usd": "0.001125",
    "completion_cost_usd": "0.000320",
    "total_cost_usd": "0.001445"
  },
  "model": "gpt-4o",
  "gradeLevel": "3rd grade",
  "timestamp": "2025-10-23T22:45:33.373Z"
}
```

**Cost Calculation:**
- **GPT-4o Pricing:**
  - Input: $2.50 per 1M tokens
  - Output: $10.00 per 1M tokens
- **Formula:**
  ```
  prompt_cost = (prompt_tokens / 1,000,000) × $2.50
  completion_cost = (completion_tokens / 1,000,000) × $10.00
  total_cost = prompt_cost + completion_cost
  ```

---

### 4️⃣ **Error Log** (`❌ HINT ERROR`)
Logged if hint generation fails.

```json
{
  "sessionId": "user_f1ba3a5e_1729725900",
  "userId": "f1ba3a5e-b20d-410d-add0-1aefcf5717e5",
  "deviceId": "2CACD9BD-47E4-4F81-8DFA-4E481AA74E86",
  "stepNumber": 3,
  "error": "OpenAI API rate limit exceeded",
  "duration": 245,
  "timestamp": "2025-10-23T22:45:33.500Z"
}
```

---

## 🔍 **Correlation System**

Every log entry contains **three correlation keys:**

1. **`sessionId`** - Links all events in a tutoring session
2. **`stepNumber`** - Links events to specific steps
3. **`timestamp`** - Enables chronological ordering

### Example Timeline:
```
22:45:00 📚 SESSION CREATED (sessionId: user_abc_123)
22:45:02 📝 STEP 1 SHOWN (sessionId: user_abc_123, stepNumber: 1)
22:45:10 🔍 HINT REQUESTED (sessionId: user_abc_123, stepNumber: 1)
22:45:11 💡 HINT GENERATED (sessionId: user_abc_123, stepNumber: 1)
22:45:11 💰 HINT TOKEN USAGE & COST (sessionId: user_abc_123, stepNumber: 1)
22:45:20 ✅ STEP 1 COMPLETED (sessionId: user_abc_123, stepNumber: 1)
22:45:22 📝 STEP 2 SHOWN (sessionId: user_abc_123, stepNumber: 2)
22:45:30 🔍 HINT REQUESTED (sessionId: user_abc_123, stepNumber: 2)
22:45:31 💡 HINT GENERATED (sessionId: user_abc_123, stepNumber: 2)
22:45:31 💰 HINT TOKEN USAGE & COST (sessionId: user_abc_123, stepNumber: 2)
```

---

## 📊 **Azure Log Queries**

### Get all hints for a specific session:
```bash
az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f \
  | grep "user_abc_123456" | grep "HINT"
```

### Get all hints for a specific step:
```bash
az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f \
  | grep "HINT" | grep "\"stepNumber\": 2"
```

### Get all hint costs:
```bash
az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f \
  | grep "HINT TOKEN USAGE & COST"
```

### Get expensive hints (> $0.005):
```bash
az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f \
  | grep "HINT TOKEN USAGE & COST" | grep -E "0\.00[5-9]|0\.0[1-9]"
```

### Track a full session:
```bash
az webapp log tail --name homework-helper-api --resource-group homework-helper-rg-f \
  | grep "user_abc_123456"
```

---

## 🎓 **Training Data Extraction**

### What Can Be Extracted:

From the logs, you can create training datasets:

```json
{
  "input": {
    "question": "Problem 1: Calculate 5 × 8 + 3",
    "correctAnswer": "43",
    "options": ["40", "43", "45", "48"],
    "gradeLevel": "3rd grade",
    "subject": "Math",
    "expression": "5 * 8 + 3",
    "userAttempt": "40"
  },
  "output": {
    "hint": "Remember order of operations: multiply first (5×8=40), then add 3!"
  },
  "metadata": {
    "sessionId": "user_f1ba3a5e_1729725900",
    "stepNumber": 3,
    "cost": "$0.001445",
    "generationTime": "1250ms"
  }
}
```

### Extraction Script Example:
```bash
# Download logs
az webapp log download --name homework-helper-api --resource-group homework-helper-rg-f

# Parse JSON logs
grep "HINT REQUESTED" logfile.txt > hint_requests.jsonl
grep "HINT GENERATED" logfile.txt > hint_responses.jsonl

# Join by sessionId and stepNumber
python join_hints.py
```

---

## 📈 **Analytics Possible**

### Cost Analysis:
- Total hint costs per day/week/month
- Average cost per hint
- Most expensive subjects/grade levels
- Cost per user/device

### Performance Analysis:
- Average hint generation time
- Slowest hints (for optimization)
- Cache hit rates (cached_tokens)

### Quality Analysis:
- Hints that led to correct answers
- Hints that required multiple attempts
- Most requested hint topics

### Usage Patterns:
- Which steps need hints most often
- Which subjects/grades need more hints
- Peak hint request times

---

## 🔧 **Implementation Details**

### Files Modified:
1. **`routes/imageAnalysis.js`** (lines 272-379)
   - Enhanced `/api/hint` endpoint
   - Added comprehensive request/response logging
   - Added timing measurements

2. **`services/openaiService.js`** (lines 2250-2296)
   - Enhanced `generateHint()` function
   - Added cost calculation
   - Added token usage logging

### Request Format:
iOS app should send:
```json
POST /api/hint
{
  "step": {
    "question": "...",
    "correctAnswer": "...",
    "options": [...],
    "expression": "..." // if available
  },
  "sessionId": "user_abc_123456",
  "stepNumber": 2,
  "userId": "f1ba3a5e-...",
  "deviceId": "2CACD9BD-...",
  "userAttempt": "40", // optional
  "problemContext": "Calculate...",
  "userGradeLevel": "3rd grade"
}
```

---

## ✅ **Benefits**

### Immediate:
- ✅ Full cost tracking per hint
- ✅ Performance monitoring
- ✅ Error tracking with context
- ✅ Easy debugging

### Long-term:
- 🎓 Build training datasets for custom hint models
- 📊 Optimize hint generation costs
- 🎯 Identify common help patterns
- 🔄 A/B test different hint strategies
- 📈 Track hint effectiveness

---

## 🚀 **Deployment**

Deployed to: **homework-helper-api.azurewebsites.net**  
Date: October 23, 2025  
Method: Azure CLI (manual ZIP deployment)

---

## 📞 **Support**

For questions about the logging system:
- Check Azure Log Stream
- Review this documentation
- Contact: riahiarshia@gmail.com

---

**Status:** ✅ **DEPLOYED AND ACTIVE**  
**Version:** 1.0  
**Last Updated:** October 23, 2025

