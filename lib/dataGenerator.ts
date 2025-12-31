import { AttendanceRecord } from "@/lib/types";

export function generateMockData(count: number): AttendanceRecord[] {
    const departments = ['Mining', 'Maintenance', 'HSSEC', 'Supply Chain', 'Admin'];
    const machines = ['Land Cruiser', 'Volvo Loader', 'CAT Dozer', 'Yutong Bus', 'Grove Crane'];
    const equipmentTypes = ['LV', 'HV', 'BUS', 'LIFTING'];
    const trainers = ['Louis', 'Jordan', 'Patrick'];
    const permitStatuses: ('DELIVERED' | 'NYD')[] = ['DELIVERED', 'NYD'];
    const topics = ['Safe Operation', 'Defensive Driving', 'Lifting Procedures', 'Emergency Response'];

    const records: AttendanceRecord[] = [];

    const now = new Date();

    for (let i = 0; i < count; i++) {
        // Random date in last 90 days
        const daysAgo = Math.floor(Math.random() * 90);
        const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        // Result: 85% COMP, 15% NYC
        const isComp = Math.random() < 0.85;
        const result = isComp ? 'COMP' : 'NYC';
        const theoryScore = isComp ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 50) + 30; // 80-100 or 30-80
        const practicalScore = isComp ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 50) + 30;

        // Times
        const startHour = Math.floor(Math.random() * 6) + 7; // 7am to 12pm
        const duration = Math.floor(Math.random() * 6) + 2; // 2 to 8 hours
        const endHour = startHour + duration;

        const startTime = `${startHour.toString().padStart(2, '0')}:00`;
        const endTime = `${endHour.toString().padStart(2, '0')}:00`;

        const machine = machines[Math.floor(Math.random() * machines.length)];
        const eqType = equipmentTypes[Math.floor(Math.random() * equipmentTypes.length)];

        records.push({
            id: i + 1,
            date,
            nom: `User${i}`,
            postNom: `Post${i}`,
            prenom: `Pre${i}`,
            matricule: `VME-${1000 + i}`,
            genre: Math.random() > 0.8 ? 'F' : 'M',
            company: 'MMG',
            department: departments[Math.floor(Math.random() * departments.length)],
            trainingCourse: topics[Math.floor(Math.random() * topics.length)],
            trainingCategory: 'VOC',
            equipmentType: eqType,
            equipmentBrand: 'CAT', // Generic
            equipmentSpecs: machine,
            equipmentCategory: 'Heavy',
            startTime,
            endTime,
            totalHours: duration,
            theoryScore,
            practicalScore,
            result,
            trainer: trainers[Math.floor(Math.random() * trainers.length)],
            trainerDetails: 'Internal',
            trainerOrg: 'VME',
            permisStatus: permitStatuses[Math.floor(Math.random() * permitStatuses.length)]
        });
    }

    return records;
}
