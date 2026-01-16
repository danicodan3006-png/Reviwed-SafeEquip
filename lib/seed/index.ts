/**
 * Epsylon Data - Main Export
 */

// Re-export everything from helpers
export * from './helpers';

// Re-export synergies
export * from './synergies';

// Re-export training data
export * from './training-data';

// Re-export raw data for direct access
export {
    COMPANY,
    CONTRACTORS,
    DEPARTMENTS,
    SECTIONS,
    EMPLOYEES,
    TRAINING_COURSES,
    HEADS_OF_DEPARTMENT,
    VME_EQUIPMENT,
    HSE_INCIDENTS,
    SITE_ZONES,
} from './epsylon-data';

