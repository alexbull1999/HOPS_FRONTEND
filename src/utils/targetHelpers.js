/**
 * Utility functions for handling specialty targets and inheritance
 */

/**
 * Merge specialty targets with trust defaults
 * Specialty targets override trust defaults where they exist
 * 
 * @param {Object} specialtyTargets - Specialty-level targets (can be null or partial)
 * @param {Object} trustDefaults - Trust-level default targets (can be null)
 * @returns {Object} Merged targets object
 */
export function mergeTargets(specialtyTargets, trustDefaults) {
  if (!trustDefaults) return specialtyTargets;
  if (!specialtyTargets) return trustDefaults;
  
  // Merge each field, specialty overrides trust
  const merged = { ...trustDefaults };
  Object.keys(specialtyTargets).forEach(key => {
    if (specialtyTargets[key] !== null && specialtyTargets[key] !== undefined) {
      merged[key] = specialtyTargets[key];
    }
  });
  
  return merged;
}

/**
 * Get effective outpatient targets for a specialty
 * @param {Object} specialtyTargets - Specialty outpatient targets
 * @param {Object} trustDefaults - Trust default outpatient targets
 * @returns {Object} Effective outpatient targets
 */
export function getEffectiveOutpatientTargets(specialtyTargets, trustDefaults) {
  return {
    patientsPerClinic: specialtyTargets?.patients_per_clinic ?? trustDefaults?.patients_per_clinic ?? null,
    firstFollowRatio: specialtyTargets?.first_follow_ratio ?? trustDefaults?.first_follow_ratio ?? null,
    dnaRate: specialtyTargets?.dna_rate ?? trustDefaults?.dna_rate ?? null,
    hicRate: specialtyTargets?.hic_rate ?? trustDefaults?.hic_rate ?? null,
    picRate: specialtyTargets?.pic_rate ?? trustDefaults?.pic_rate ?? null,
  };
}

/**
 * Get effective theatre targets for a specialty
 * @param {Object} specialtyTargets - Specialty theatre targets
 * @param {Object} trustDefaults - Trust default theatre targets
 * @returns {Object} Effective theatre targets
 */
export function getEffectiveTheatreTargets(specialtyTargets, trustDefaults) {
  return {
    patientsPerSession: specialtyTargets?.patients_per_session ?? trustDefaults?.patients_per_session ?? null,
    touchtimeUtil: specialtyTargets?.touchtime_util ?? trustDefaults?.touchtime_util ?? null,
    cancellationRate: specialtyTargets?.cancellation_rate ?? trustDefaults?.cancellation_rate ?? null,
    lateStart: specialtyTargets?.late_start ?? trustDefaults?.late_start ?? null,
    earlyFinish: specialtyTargets?.early_finish ?? trustDefaults?.early_finish ?? null,
  };
}

/**
 * Format specialty data from API response for display in table
 * @param {Object} specialty - Specialty from API
 * @param {Object} trustDefaults - Trust default targets
 * @returns {Object} Formatted specialty object
 */
export function formatSpecialtyForDisplay(specialty, trustDefaults) {
  return {
    id: specialty.specialty_id,
    name: specialty.specialty_name,
    consultantCount: specialty.consultant_count,
    // Store both raw API data and effective merged targets
    rawOutpatientTargets: specialty.outpatient_targets,
    rawTheatreTargets: specialty.theatre_targets,
    outpatientTargets: getEffectiveOutpatientTargets(
      specialty.outpatient_targets,
      trustDefaults?.outpatient_targets
    ),
    theatreTargets: getEffectiveTheatreTargets(
      specialty.theatre_targets,
      trustDefaults?.theatre_targets
    ),
  };
}

/**
 * Convert frontend form data to API format
 * @param {Object} formData - Form data with camelCase keys
 * @returns {Object} API-formatted data with snake_case keys
 */
export function convertToApiFormat(formData) {
  const result = {};
  
  if (formData.outpatientTargets !== undefined) {
    const outpatient = formData.outpatientTargets;
    result.outpatient_targets = {};
    
    if (outpatient.patientsPerClinic !== undefined && outpatient.patientsPerClinic !== '') {
      result.outpatient_targets.patients_per_clinic = outpatient.patientsPerClinic;
    }
    if (outpatient.firstFollowRatio !== undefined && outpatient.firstFollowRatio !== '') {
      result.outpatient_targets.first_follow_ratio = outpatient.firstFollowRatio;
    }
    if (outpatient.dnaRate !== undefined && outpatient.dnaRate !== '') {
      result.outpatient_targets.dna_rate = outpatient.dnaRate;
    }
    if (outpatient.hicRate !== undefined && outpatient.hicRate !== '') {
      result.outpatient_targets.hic_rate = outpatient.hicRate;
    }
    if (outpatient.picRate !== undefined && outpatient.picRate !== '') {
      result.outpatient_targets.pic_rate = outpatient.picRate;
    }
  }
  
  if (formData.theatreTargets !== undefined) {
    const theatre = formData.theatreTargets;
    result.theatre_targets = {};
    
    if (theatre.patientsPerSession !== undefined && theatre.patientsPerSession !== '') {
      result.theatre_targets.patients_per_session = theatre.patientsPerSession;
    }
    if (theatre.touchtimeUtil !== undefined && theatre.touchtimeUtil !== '') {
      result.theatre_targets.touchtime_util = theatre.touchtimeUtil;
    }
    if (theatre.cancellationRate !== undefined && theatre.cancellationRate !== '') {
      result.theatre_targets.cancellation_rate = theatre.cancellationRate;
    }
    if (theatre.lateStart !== undefined && theatre.lateStart !== '') {
      result.theatre_targets.late_start = theatre.lateStart;
    }
    if (theatre.earlyFinish !== undefined && theatre.earlyFinish !== '') {
      result.theatre_targets.early_finish = theatre.earlyFinish;
    }
  }
  
  return result;
}

/**
 * Check if a target value is specialty-specific (different from trust default)
 * @param {any} specialtyValue - Value from specialty targets
 * @param {any} trustValue - Value from trust defaults
 * @returns {boolean} True if specialty has a specific value
 */
export function isSpecialtySpecific(specialtyValue, trustValue) {
  if (specialtyValue === null || specialtyValue === undefined) return false;
  if (trustValue === null || trustValue === undefined) return true;
  return specialtyValue !== trustValue;
}
