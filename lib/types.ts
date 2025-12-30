export interface AttendanceRecord {
    id: number;
    date: string;
    nom: string;
    postNom: string;
    prenom: string;
    matricule: string;
    genre: 'M' | 'F';
    company: string;
    department: string;
    trainingCourse: string;
    trainingCategory: string;
    equipmentType: string;
    equipmentBrand: string;
    equipmentSpecs: string;
    equipmentCategory: string;
    startTime: string;
    endTime: string;
    totalHours: number;
    theoryScore: number;
    practicalScore: number;
    result: 'COMP' | 'NYC';
    trainer: string;
    trainerDetails: string; // Internal/External
    trainerOrg: string;
    permisStatus: 'DELIVERED' | 'NYD';
}
