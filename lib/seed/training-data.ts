/**
 * EPSYLON TRAINING DATA - MASTER DATA
 * 
 * Real training records from "Epsylon project Training Data"
 * Used for competency validation in Permit to Work system
 */

// Training Record Type
export interface TrainingRecord {
    id: string;
    employeeName: string;
    employeeId: string;
    gender: 'Male' | 'Female';
    employerType: 'MUMI' | 'CONTRACTOR' | 'WATU WETU';
    contractor?: string;
    department: string;
    section?: string;
    headOfDepartment: string;
    function: 'Manager' | 'Supervisor' | 'Employee';
    localExpat: 'Local' | 'Expat';
    trainingCourse: string;
    trainingType: string;
    trainingDate: string;
    onJobInductionDate?: string;
    durationHours: number;
    durationDays: number;
    totalHours: number;
    result?: string;
    attended: boolean;
}

// Unique Employee Type (aggregated from training records)
export interface TrainedEmployee {
    id: string;
    name: string;
    employeeId: string;
    gender: 'Male' | 'Female';
    employerType: 'MUMI' | 'CONTRACTOR' | 'WATU WETU';
    contractor?: string;
    department: string;
    section?: string;
    headOfDepartment: string;
    function: 'Manager' | 'Supervisor' | 'Employee';
    localExpat: 'Local' | 'Expat';
    trainings: EmployeeTraining[];
}

export interface EmployeeTraining {
    courseName: string;
    courseType: string;
    completedDate: string;
    expiryDate: string;  // Calculated: +2 years for most, +1 year for driving
    durationHours: number;
    isValid: boolean;    // Based on current date vs expiry
}

// =============================================================================
// RAW TRAINING RECORDS FROM CSV
// =============================================================================

export const TRAINING_RECORDS: TrainingRecord[] = [
    { id: 'TR-001', employeeName: 'Nkuembe Kalala Peters', employeeId: '52430', gender: 'Male', employerType: 'MUMI', department: 'Engineering', headOfDepartment: 'Aubrey Thiel', function: 'Manager', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-08', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-002', employeeName: 'Kita Kitele Freddy', employeeId: '52518', gender: 'Male', employerType: 'MUMI', department: 'Human Ressources', headOfDepartment: 'Mboso Eliane', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-08', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-003', employeeName: 'Lange Christine', employeeId: 'BRAS SECURITY', gender: 'Female', employerType: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Manager', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-01', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-004', employeeName: 'Matala Mike', employeeId: '51486', gender: 'Male', employerType: 'MUMI', department: 'Engineering', headOfDepartment: 'Aubrey Thiel', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-06', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-005', employeeName: 'Mayoyo Kansa Moses', employeeId: '53768', gender: 'Male', employerType: 'MUMI', department: 'Human Ressources', headOfDepartment: 'Mboso Eliane', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-08', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-006', employeeName: 'Mufaume Koromoni Francis', employeeId: 'SOTRAFER', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'SOTRAFER', department: 'Environment and Community', headOfDepartment: 'Hugues Munung', function: 'Employee', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2021-01-06', onJobInductionDate: '2024-01-16', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
    { id: 'TR-007', employeeName: 'Mufaume Koromoni Francis', employeeId: 'SOTRAFER', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'SOTRAFER', department: 'Environment and Community', headOfDepartment: 'Hugues Munung', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-06', onJobInductionDate: '2024-01-16', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-008', employeeName: 'Mufaume Koromoni Francis', employeeId: 'SOTRAFER', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'SOTRAFER', department: 'Environment and Community', headOfDepartment: 'Hugues Munung', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-08', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-009', employeeName: 'Mukonde Mupale Valery', employeeId: '54298', gender: 'Male', employerType: 'MUMI', department: 'Human Ressources', headOfDepartment: 'Mboso Eliane', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-08', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-010', employeeName: 'Baudouin Lwamba', employeeId: 'IFS', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'IFS', department: 'Human Ressources', section: 'Camp', headOfDepartment: 'Mboso Eliane', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-14', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-011', employeeName: 'Ben Mtambo', employeeId: 'IFS', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'IFS', department: 'Human Ressources', section: 'Camp', headOfDepartment: 'Mboso Eliane', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-14', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-012', employeeName: 'Kashama Nkoyi', employeeId: 'PNC', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'PNC', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Employee', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2021-01-13', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
    { id: 'TR-013', employeeName: 'Kashama Nkoyi', employeeId: 'PNC', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'PNC', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-13', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-014', employeeName: 'Lubanga Jerry', employeeId: 'IFS', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'IFS', department: 'Human Ressources', section: 'Camp', headOfDepartment: 'Mboso Eliane', function: 'Manager', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-14', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-015', employeeName: 'Mulimbi Mulongoy Salomon', employeeId: 'WATU WETU', gender: 'Male', employerType: 'WATU WETU', contractor: 'WATU WETU', department: 'Medical', headOfDepartment: 'Oleksandr Sadovyi', function: 'Employee', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2021-01-13', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
    { id: 'TR-016', employeeName: 'Mulimbi Mulongoy Salomon', employeeId: 'WATU WETU', gender: 'Male', employerType: 'WATU WETU', contractor: 'WATU WETU', department: 'Medical', headOfDepartment: 'Oleksandr Sadovyi', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-13', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-017', employeeName: 'Alain Kamuze', employeeId: '50455', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-018', employeeName: 'Alain Kamuze', employeeId: '50455', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-019', employeeName: 'Asmanis Monga Jo', employeeId: 'BRAS SECURITY', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Employee', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2021-01-11', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
    { id: 'TR-020', employeeName: 'Asmanis Monga Jo', employeeId: 'BRAS SECURITY', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-11', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-021', employeeName: 'Dilenge Muzinga JEAN PIERRE', employeeId: '51206', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-022', employeeName: 'Dilenge Muzinga JEAN PIERRE', employeeId: '51206', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-023', employeeName: 'Fwan Kalend Prosper', employeeId: '54508', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Supervisor', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-024', employeeName: 'Fwan Kalend Prosper', employeeId: '54508', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Supervisor', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-025', employeeName: 'Ilunga Masangu Herve', employeeId: '52590', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-026', employeeName: 'Ilunga Masangu Herve', employeeId: '52590', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-027', employeeName: 'Ilunga Nkulu Prosabel', employeeId: '54232', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-028', employeeName: 'Ilunga Nkulu Prosabel', employeeId: '54232', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-029', employeeName: 'Itela Anga Marcel', employeeId: '54593', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-030', employeeName: 'Itela Anga Marcel', employeeId: '54593', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-031', employeeName: 'Izamba Iwino Valentin', employeeId: '54607', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-032', employeeName: 'Izamba Iwino Valentin', employeeId: '54607', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-033', employeeName: 'Kabamba Yav Freddy', employeeId: '53134', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-034', employeeName: 'Kabamba Yav Freddy', employeeId: '53134', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-035', employeeName: 'Kabila Ngoie Grace', employeeId: '54227', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', onJobInductionDate: '2023-01-16', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-036', employeeName: 'Kabila Ngoie Grace', employeeId: '54227', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', onJobInductionDate: '2023-01-16', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-037', employeeName: 'Kabondo Mujinga', employeeId: '51114', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-038', employeeName: 'Kabondo Mujinga', employeeId: '51114', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-039', employeeName: 'Kakeza Tshiyangi Ilde', employeeId: '50421', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-040', employeeName: 'Kakeza Tshiyangi Ilde', employeeId: '50421', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-041', employeeName: 'Kamoj Alain', employeeId: '52422', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-042', employeeName: 'Kamoj Alain', employeeId: '52422', gender: 'Male', employerType: 'MUMI', department: 'Process Plant', headOfDepartment: 'Jean Claude Sindani', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-043', employeeName: 'Kamwamini Tshifula Mardochee', employeeId: '52671', gender: 'Male', employerType: 'MUMI', department: 'Engineering', headOfDepartment: 'Aubrey Thiel', function: 'Employee', localExpat: 'Local', trainingCourse: 'Def. Driv. Theorical', trainingType: 'Driving', trainingDate: '2021-01-11', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-044', employeeName: 'Kamwanya Nzungu', employeeId: '51421', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-045', employeeName: 'Kamwanya Nzungu', employeeId: '51421', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-046', employeeName: 'Kariambile Marco', employeeId: '50587', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-047', employeeName: 'Kariambile Marco', employeeId: '50587', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-048', employeeName: 'Kasongo Katebi MaxMax', employeeId: '52956', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-049', employeeName: 'Kasongo Katebi MaxMax', employeeId: '52956', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-050', employeeName: 'Kayembe Mukulu', employeeId: '51612', gender: 'Male', employerType: 'MUMI', department: 'Supply Chain', headOfDepartment: 'Riaan De Wet', function: 'Employee', localExpat: 'Local', trainingCourse: 'Truck Traffic Management', trainingType: 'Driving', trainingDate: '2021-01-20', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-051', employeeName: 'Kayembe Ntumba Cedrick', employeeId: '54618', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-052', employeeName: 'Kayembe Ntumba Cedrick', employeeId: '54618', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-053', employeeName: 'Kioma Kabuta Tarsis', employeeId: '54498', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-054', employeeName: 'Kioma Kabuta Tarsis', employeeId: '54498', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-055', employeeName: 'Kubangu Kahilu', employeeId: '53501', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-056', employeeName: 'Kubangu Kahilu', employeeId: '53501', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-057', employeeName: 'Lubanga Jerry', employeeId: 'IFS', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'IFS', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Manager', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2021-01-11', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
    { id: 'TR-058', employeeName: 'Lubanga Jerry', employeeId: 'IFS', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'IFS', department: 'Security', headOfDepartment: 'Patrick Sinyembo', function: 'Manager', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-11', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-059', employeeName: 'Lukanda Lumanya Mwepu', employeeId: '50769', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-060', employeeName: 'Lukanda Lumanya Mwepu', employeeId: '50769', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-061', employeeName: 'Makungu Mwenya', employeeId: '52331', gender: 'Male', employerType: 'MUMI', department: 'Supply Chain', headOfDepartment: 'Riaan De Wet', function: 'Employee', localExpat: 'Local', trainingCourse: 'Truck Traffic Management', trainingType: 'Driving', trainingDate: '2021-01-20', durationHours: 3, durationDays: 1, totalHours: 3, attended: true },
    { id: 'TR-062', employeeName: 'Makungu Yamungu Didier', employeeId: '52592', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-063', employeeName: 'Makungu Yamungu Didier', employeeId: '52592', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Employee', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-064', employeeName: 'Tang0 Ebondo Lusanga', employeeId: '51044', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Supervisor', localExpat: 'Local', trainingCourse: 'Return To Work', trainingType: 'Induction', trainingDate: '2021-01-21', durationHours: 8, durationDays: 1, totalHours: 8, attended: true },
    { id: 'TR-065', employeeName: 'Tang0 Ebondo Lusanga', employeeId: '51044', gender: 'Male', employerType: 'MUMI', department: 'Mining', headOfDepartment: 'Leslie Crabbe', function: 'Supervisor', localExpat: 'Local', trainingCourse: 'GCOM', trainingType: 'Safework Tools', trainingDate: '2021-01-21', durationHours: 2, durationDays: 1, totalHours: 2, attended: true },
    { id: 'TR-066', employeeName: 'Diango Mulongo Antonio', employeeId: 'KIE', gender: 'Male', employerType: 'CONTRACTOR', contractor: 'KIE', department: 'Engineering', section: 'LV Workshop', headOfDepartment: 'Aubrey Thiel', function: 'Employee', localExpat: 'Local', trainingCourse: 'General Induction', trainingType: 'Induction', trainingDate: '2022-05-23', durationHours: 8, durationDays: 2, totalHours: 16, attended: true },
];

// =============================================================================
// TRAINING TYPES (for Permit to Work validation)
// =============================================================================

export const TRAINING_COURSES = {
    // Inductions
    'General Induction': { type: 'Induction', validityYears: 2, mandatory: true },
    'Return To Work': { type: 'Induction', validityYears: 1, mandatory: true },

    // Driving
    'Def. Driv. Theorical': { type: 'Driving', validityYears: 2, mandatory: false },
    'Truck Traffic Management': { type: 'Driving', validityYears: 2, mandatory: false },

    // Safework Tools
    'GCOM': { type: 'Safework Tools', validityYears: 2, mandatory: true },

    // High Risk (for Permit to Work)
    'Working At Height': { type: 'High Risk', validityYears: 1, mandatory: true },
    'Confined Space Entry': { type: 'High Risk', validityYears: 1, mandatory: true },
    'Hot Work': { type: 'High Risk', validityYears: 1, mandatory: true },
    'Lockout Tagout': { type: 'High Risk', validityYears: 2, mandatory: true },
    'Electrical Safety': { type: 'High Risk', validityYears: 2, mandatory: true },
    'Excavation Safety': { type: 'High Risk', validityYears: 2, mandatory: true },
    'Lifting Operations': { type: 'High Risk', validityYears: 1, mandatory: true },
    'Radiation Safety': { type: 'High Risk', validityYears: 1, mandatory: true },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all unique employees from training records
 */
export function getTrainedEmployees(): TrainedEmployee[] {
    const employeeMap = new Map<string, TrainedEmployee>();

    TRAINING_RECORDS.forEach(record => {
        const key = `${record.employeeName}-${record.employeeId}`;

        if (!employeeMap.has(key)) {
            employeeMap.set(key, {
                id: `EMP-${record.employeeId}`,
                name: record.employeeName,
                employeeId: record.employeeId,
                gender: record.gender,
                employerType: record.employerType,
                contractor: record.contractor,
                department: record.department,
                section: record.section,
                headOfDepartment: record.headOfDepartment,
                function: record.function,
                localExpat: record.localExpat,
                trainings: [],
            });
        }

        const employee = employeeMap.get(key)!;
        const courseConfig = TRAINING_COURSES[record.trainingCourse as keyof typeof TRAINING_COURSES];
        const validityYears = courseConfig?.validityYears || 2;

        const completedDate = new Date(record.trainingDate);
        const expiryDate = new Date(completedDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + validityYears);

        employee.trainings.push({
            courseName: record.trainingCourse,
            courseType: record.trainingType,
            completedDate: record.trainingDate,
            expiryDate: expiryDate.toISOString().split('T')[0],
            durationHours: record.totalHours,
            isValid: expiryDate > new Date(),
        });
    });

    return Array.from(employeeMap.values());
}

/**
 * Check if an employee has a valid training for a specific course
 */
export function hasValidTraining(employeeName: string, courseName: string): boolean {
    const employee = getTrainedEmployees().find(
        e => e.name.toLowerCase() === employeeName.toLowerCase()
    );

    if (!employee) return false;

    return employee.trainings.some(
        t => t.courseName.toLowerCase() === courseName.toLowerCase() && t.isValid
    );
}

/**
 * Get employee's training status for a list of required courses
 */
export function getEmployeeTrainingStatus(employeeName: string, requiredCourses: string[]): {
    valid: boolean;
    missing: string[];
    expired: string[];
    valid_courses: string[];
} {
    const employee = getTrainedEmployees().find(
        e => e.name.toLowerCase() === employeeName.toLowerCase()
    );

    if (!employee) {
        return {
            valid: false,
            missing: requiredCourses,
            expired: [],
            valid_courses: [],
        };
    }

    const missing: string[] = [];
    const expired: string[] = [];
    const valid_courses: string[] = [];

    requiredCourses.forEach(course => {
        const training = employee.trainings.find(
            t => t.courseName.toLowerCase() === course.toLowerCase()
        );

        if (!training) {
            missing.push(course);
        } else if (!training.isValid) {
            expired.push(course);
        } else {
            valid_courses.push(course);
        }
    });

    return {
        valid: missing.length === 0 && expired.length === 0,
        missing,
        expired,
        valid_courses,
    };
}

/**
 * Get training statistics
 */
export function getTrainingStats(): {
    totalRecords: number;
    uniqueEmployees: number;
    byDepartment: Record<string, number>;
    byCourse: Record<string, number>;
    expiringIn30Days: number;
} {
    const employees = getTrainedEmployees();
    const byDepartment: Record<string, number> = {};
    const byCourse: Record<string, number> = {};
    let expiringIn30Days = 0;

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    employees.forEach(emp => {
        byDepartment[emp.department] = (byDepartment[emp.department] || 0) + 1;

        emp.trainings.forEach(t => {
            byCourse[t.courseName] = (byCourse[t.courseName] || 0) + 1;

            const expiry = new Date(t.expiryDate);
            if (expiry > now && expiry <= thirtyDaysFromNow) {
                expiringIn30Days++;
            }
        });
    });

    return {
        totalRecords: TRAINING_RECORDS.length,
        uniqueEmployees: employees.length,
        byDepartment,
        byCourse,
        expiringIn30Days,
    };
}

export default {
    TRAINING_RECORDS,
    TRAINING_COURSES,
    getTrainedEmployees,
    hasValidTraining,
    getEmployeeTrainingStatus,
    getTrainingStats,
};
