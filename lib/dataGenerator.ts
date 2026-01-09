// FICHIER : lib/dataGenerator.ts

import { TRAINING_CATEGORIES, EQUIPMENT_TYPES } from './masterData';

// On reprend la structure EXACTE du Modal pour éviter les bugs
export interface AttendanceRecord {
    id: number;
    date: string;
    name: string;
    company: string;
    department?: string;
    employeeId?: string;
    gender?: string;

    trainingCourse: string;
    trainingCategory: string;
    equipmentType: string;
    equipmentSpecs: string;
    startTime: string;
    endTime: string;

    participants: number;
    theoryScore: number;
    practicalScore: number;
    result: string;
    permitStatus: 'VALID' | 'EXPIRED' | 'PENDING';

    trainerName: string;
    trainerType?: string;
    trainerOrg?: string;
}

export const generateMockData = (count: number): AttendanceRecord[] => {
    const firstNames = ["Dan", "Jean", "Sarah", "Paul", "Eric", "Alice", "David", "Marie", "Grace", "Moise"];
    const lastNames = ["Kahilu", "Kabeya", "Mbiya", "Lunda", "Ngoy", "Mutombo", "Ilunga", "Mukendi", "Tshibangu"];
    const companies = ["MMG", "Kamoa", "Ivanhoe", "Epiroc", "Sandvik", "Glencore"];
    const departments = ["Mining", "Safety", "Logistics", "HR", "Maintenance"];
    const trainings = ["Induction", "Travail en Hauteur", "Premiers Secours", "Lutte Incendie", "Espaces Confinés", "Conduite Défensive"];
    const trainers = ["Patrick Mukendi", "Marie Tshibangu", "David Kalonji"];

    return Array.from({ length: count }, (_, i) => {
        // Aléatoire
        const randomFirst = firstNames[Math.floor(Math.random() * firstNames.length)];
        const randomLast = lastNames[Math.floor(Math.random() * lastNames.length)];
        const randomCompany = companies[Math.floor(Math.random() * companies.length)];
        const randomTraining = trainings[Math.floor(Math.random() * trainings.length)];
        const randomCategory = TRAINING_CATEGORIES[Math.floor(Math.random() * TRAINING_CATEGORIES.length)];
        const randomEquip = EQUIPMENT_TYPES[Math.floor(Math.random() * EQUIPMENT_TYPES.length)];
        const randomTrainer = trainers[Math.floor(Math.random() * trainers.length)];

        // Notes
        const theory = Math.floor(Math.random() * (100 - 60) + 60);
        const practice = Math.floor(Math.random() * (100 - 60) + 60);

        // Logique Résultat (Théorie >= 80 ET Pratique >= 90)
        const isPass = theory >= 80 && practice >= 90;

        return {
            id: 1000 + i,
            date: new Date().toISOString().split('T')[0],
            name: `${randomFirst} ${randomLast}`,
            company: randomCompany,
            department: departments[Math.floor(Math.random() * departments.length)],
            employeeId: `MAT-${202600 + i}`,
            gender: Math.random() > 0.8 ? 'F' : 'M',

            trainingCourse: randomTraining,
            trainingCategory: randomCategory,
            equipmentType: randomEquip,
            equipmentSpecs: randomEquip.includes('LV') ? 'Land Cruiser' : (randomEquip.includes('HV') ? 'Volvo ADT' : 'N/A'),
            startTime: '08:00',
            endTime: '16:00',

            participants: 1,
            theoryScore: theory,
            practicalScore: practice,
            result: isPass ? 'COMP' : 'NYC',
            permitStatus: isPass ? 'VALID' : 'PENDING',

            trainerName: randomTrainer,
            trainerType: 'INTERNE',
            trainerOrg: 'MMG'
        };
    });
};
