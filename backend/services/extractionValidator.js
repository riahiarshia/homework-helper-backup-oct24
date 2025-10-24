/**
 * Universal Measurement Extraction Validator
 * 
 * Purpose: Validate OCR/Vision extractions for logical consistency
 * This validator is UNIVERSAL - works for any measurement problem across all subjects
 * 
 * Checks:
 * 1. Per-unit consistency (e.g., 1 cup vs 5 cups average)
 * 2. Logical impossibilities (more items = less total?)
 * 3. Single unit exceeding average by large margin
 * 4. Missing critical data
 */

/**
 * Main validation function
 * @param {Object} extraction - The extracted data from vision model
 * @param {String} model - Model used for extraction (for logging)
 * @returns {Object} - Validation result with passed flag and details
 */
function validateExtraction(extraction, model = 'unknown') {
  console.log(`🔍 EXTRACTION VALIDATOR: Validating ${model} output...`);
  
  const validationResults = {
    passed: true,
    model: model,
    issues: [],
    warnings: [],
    details: {}
  };

  // Extract measurements from the extraction
  const measurements = extractMeasurements(extraction);
  
  if (!measurements || measurements.length === 0) {
    console.log('   ⚠️ No measurements found to validate');
    return validationResults; // Pass if no measurements
  }

  console.log(`   📊 Found ${measurements.length} measurement(s) to validate`);

  // Run all validators
  const validators = [
    validateSufficientData,
    validateLogicalImpossibilities,
    validatePerUnitConsistency,
    validateSingleUnitRatio
  ];

  for (const validator of validators) {
    const result = validator(measurements);
    
    if (!result.passed) {
      validationResults.passed = false;
      validationResults.issues.push(result);
      console.log(`   ❌ ${result.name}: ${result.reason}`);
    } else if (result.warnings && result.warnings.length > 0) {
      validationResults.warnings.push(...result.warnings);
      console.log(`   ⚠️ ${result.name}: ${result.warnings.join(', ')}`);
    } else {
      console.log(`   ✅ ${result.name}: Passed`);
    }
  }

  // Summary
  if (validationResults.passed) {
    console.log(`   ✅ VALIDATION PASSED - Extraction looks good`);
  } else {
    console.log(`   ❌ VALIDATION FAILED - ${validationResults.issues.length} issue(s) detected`);
    console.log(`      Issues: ${validationResults.issues.map(i => i.name).join(', ')}`);
  }

  return validationResults;
}

/**
 * Extract measurements from various extraction formats
 * Supports different JSON structures from vision models
 */
function extractMeasurements(extraction) {
  // NEW: Check for optional extractedData field (universal format)
  if (extraction.extractedData && extraction.extractedData.measurements) {
    const measurements = extraction.extractedData.measurements.filter(m => 
      m.value !== undefined && 
      m.value !== null && 
      m.value !== 'unknown' &&
      m.quantity !== undefined &&
      typeof m.value === 'number'  // Ensure numeric
    );
    
    if (measurements.length > 0) {
      console.log(`   📊 Found ${measurements.length} structured measurements in extractedData`);
      return measurements;
    }
  }

  // Fallback: Handle legacy direct measurements array
  if (extraction.measurements && Array.isArray(extraction.measurements)) {
    return extraction.measurements.filter(m => 
      m.value !== undefined && 
      m.value !== null && 
      m.value !== 'unknown' &&
      m.quantity !== undefined &&
      typeof m.value === 'number'
    );
  }

  // No measurements found (e.g., English, History, simple math)
  console.log('   ℹ️  No measurements found - this is normal for non-measurement problems');
  return [];
}

/**
 * Validator 1: Check for sufficient data
 */
function validateSufficientData(measurements) {
  if (measurements.length < 2) {
    return {
      name: 'Sufficient Data Check',
      passed: false,
      reason: `Insufficient measurements: Only ${measurements.length} found, need at least 2 for comparison`,
      severity: 'high'
    };
  }

  return { name: 'Sufficient Data Check', passed: true };
}

/**
 * Validator 2: Check for logical impossibilities
 * Rule: More items CANNOT have less total (unless compression, but not typical)
 */
function validateLogicalImpossibilities(measurements) {
  const sorted = [...measurements].sort((a, b) => a.quantity - b.quantity);
  
  for (let i = 0; i < sorted.length - 1; i++) {
    const smaller = sorted[i];
    const larger = sorted[i + 1];
    
    // Skip if either value is unknown or not a number
    if (typeof smaller.value !== 'number' || typeof larger.value !== 'number') {
      continue;
    }
    
    // Rule: More items must have equal or greater total
    if (larger.quantity > smaller.quantity && larger.value < smaller.value) {
      return {
        name: 'Logical Impossibility Check',
        passed: false,
        reason: `Impossible: ${larger.quantity} ${larger.unit || 'units'} (${larger.value} ${larger.valueUnit || ''}) has LESS total than ${smaller.quantity} ${smaller.unit || 'units'} (${smaller.value} ${smaller.valueUnit || ''})`,
        severity: 'critical',
        details: {
          smaller: smaller,
          larger: larger
        }
      };
    }
  }

  return { name: 'Logical Impossibility Check', passed: true };
}

/**
 * Validator 3: Check per-unit consistency
 * Rule: Per-unit values should be reasonably similar (within 100% variance)
 */
function validatePerUnitConsistency(measurements) {
  const perUnitData = measurements
    .filter(m => typeof m.value === 'number' && m.quantity > 0)
    .map(m => ({
      ...m,
      perUnit: m.value / m.quantity
    }));

  if (perUnitData.length < 2) {
    return { name: 'Per-Unit Consistency Check', passed: true };
  }

  // Calculate average per-unit
  const average = perUnitData.reduce((sum, d) => sum + d.perUnit, 0) / perUnitData.length;
  
  console.log(`      Per-unit analysis:`);
  perUnitData.forEach(d => {
    console.log(`        ${d.quantity} ${d.unit || 'units'} = ${d.value} ${d.valueUnit || ''} → ${d.perUnit.toFixed(2)} per unit`);
  });
  console.log(`        Average: ${average.toFixed(2)} per unit`);

  const warnings = [];
  
  for (const data of perUnitData) {
    const percentDiff = Math.abs(data.perUnit - average) / average * 100;
    
    // Threshold: 10% variance indicates potential OCR error or nesting behavior
    // This catches problems like cup stacking (16% variance) and other real errors
    // while ignoring tiny measurement variations
    if (percentDiff > 10) {
      return {
        name: 'Per-Unit Consistency Check',
        passed: false,
        reason: `Per-unit variance too high: ${data.quantity} ${data.unit || 'units'} shows ${percentDiff.toFixed(1)}% deviation from average (threshold: 10%)`,
        severity: 'high',
        details: {
          measurement: `${data.quantity} ${data.unit || 'units'}`,
          perUnit: data.perUnit,
          average: average,
          variance: percentDiff
        }
      };
    } else if (percentDiff > 5) {
      warnings.push(`${data.quantity} ${data.unit || 'units'}: ${percentDiff.toFixed(1)}% variance (monitor)`);
    }
  }

  return { 
    name: 'Per-Unit Consistency Check', 
    passed: true,
    warnings: warnings
  };
}

/**
 * Validator 4: Check if single unit value is suspiciously large
 * Rule: 1 unit can't be 2.5x+ larger than average from N units
 */
function validateSingleUnitRatio(measurements) {
  // Find single unit measurements
  const singleUnits = measurements.filter(m => 
    m.quantity === 1 && typeof m.value === 'number'
  );

  if (singleUnits.length === 0) {
    return { name: 'Single Unit Ratio Check', passed: true };
  }

  // Find multi-unit measurements
  const multiUnits = measurements.filter(m => 
    m.quantity > 1 && typeof m.value === 'number'
  );

  if (multiUnits.length === 0) {
    return { name: 'Single Unit Ratio Check', passed: true };
  }

  // Check each single unit against multi-unit averages
  for (const single of singleUnits) {
    for (const multi of multiUnits) {
      const multiPerUnit = multi.value / multi.quantity;
      const ratio = single.value / multiPerUnit;
      
      console.log(`      Single unit check:`);
      console.log(`        1 ${single.unit || 'unit'} = ${single.value} ${single.valueUnit || ''}`);
      console.log(`        ${multi.quantity} ${multi.unit || 'units'} avg = ${multiPerUnit.toFixed(2)} per unit`);
      console.log(`        Ratio: ${ratio.toFixed(2)}x`);
      
      // Threshold: 2.5x is very suspicious
      if (ratio > 2.5) {
        return {
          name: 'Single Unit Ratio Check',
          passed: false,
          reason: `Single unit suspiciously large: 1 ${single.unit || 'unit'} (${single.value}) is ${ratio.toFixed(2)}x the per-unit average from ${multi.quantity} ${multi.unit || 'units'} (${multiPerUnit.toFixed(2)})`,
          severity: 'high',
          details: {
            singleUnit: single,
            multiUnit: multi,
            ratio: ratio
          }
        };
      } else if (ratio < 0.4) {
        // Inverse check: single unit too small
        return {
          name: 'Single Unit Ratio Check',
          passed: false,
          reason: `Single unit suspiciously small: 1 ${single.unit || 'unit'} (${single.value}) is only ${ratio.toFixed(2)}x the per-unit average from ${multi.quantity} ${multi.unit || 'units'} (${multiPerUnit.toFixed(2)})`,
          severity: 'high',
          details: {
            singleUnit: single,
            multiUnit: multi,
            ratio: ratio
          }
        };
      }
    }
  }

  return { name: 'Single Unit Ratio Check', passed: true };
}

module.exports = {
  validateExtraction,
  extractMeasurements,
  // Export individual validators for testing
  validateSufficientData,
  validateLogicalImpossibilities,
  validatePerUnitConsistency,
  validateSingleUnitRatio
};

