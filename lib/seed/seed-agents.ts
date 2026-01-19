"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED AGENTS - 500 Dan Mining + 300 Contractor Employees
// ═══════════════════════════════════════════════════════════════

// Congolese names for realistic data
const FIRST_NAMES_MALE = [
    'Jean', 'Pierre', 'Paul', 'Joseph', 'Patrick', 'Emmanuel', 'David', 'Christian', 'Michel', 'André',
    'Samuel', 'Daniel', 'Jacques', 'François', 'Robert', 'Gabriel', 'Raphael', 'Thierry', 'Olivier', 'Serge',
    'Alain', 'Bruno', 'Claude', 'Denis', 'Eric', 'Fabrice', 'Georges', 'Henri', 'Ivan', 'Jules'
];

const FIRST_NAMES_FEMALE = [
    'Marie', 'Grace', 'Sarah', 'Rachel', 'Esther', 'Deborah', 'Ruth', 'Rebecca', 'Judith', 'Christine',
    'Bernadette', 'Claudine', 'Jeanne', 'Pascaline', 'Angélique', 'Béatrice', 'Solange', 'Cécile', 'Nadine', 'Viviane'
];

const LAST_NAMES = [
    'Kabila', 'Mwamba', 'Kalubi', 'Kasongo', 'Ilunga', 'Ngalula', 'Mukendi', 'Tshisekedi', 'Katanga', 'Lubumbashi',
    'Mulumba', 'Kayembe', 'Kabongo', 'Tshilombo', 'Mutombo', 'Ndaya', 'Lukusa', 'Nzuzi', 'Mbayo', 'Mbuyi',
    'Kabeya', 'Tshibangu', 'Kazadi', 'Mwape', 'Kalonji', 'Kapita', 'Nkulu', 'Banza', 'Mujinga', 'Kalala',
    'Ngoy', 'Mbombo', 'Kalunga', 'Mwana', 'Ngoie', 'Tshabu', 'Lumbu', 'Kilolo', 'Mwepu', 'Ngandu',
    'Kabwe', 'Mukeba', 'Tshilumba', 'Kapanga', 'Ntumba', 'Kadiata', 'Mwila', 'Kaseya', 'Muleka', 'Tshibola'
];

const TEAMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
const SHIFTS = ['JOUR', 'NUIT', 'MIXTE'];
const STATUSES = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'ON_LEAVE', 'INACTIVE'];

function randomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateMatricule(prefix: string, index: number): string {
    return `${prefix}-${String(index).padStart(4, '0')}`;
}

function generateEmail(firstName: string, lastName: string, domain: string): string {
    return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function generatePhone(): string {
    const prefix = ['+243 81', '+243 82', '+243 83', '+243 84', '+243 85', '+243 99'];
    return `${randomElement(prefix)} ${Math.floor(100 + Math.random() * 900)} ${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function seedAgentsData() {
    try {
        // Get Dan Mining company (INTERNAL)
        let danMining = await prisma.company.findFirst({
            where: { name: { contains: 'Dan Mining' } }
        });

        if (!danMining) {
            danMining = await prisma.company.create({
                data: {
                    name: 'Dan Mining Corporation',
                    type: 'INTERNAL',
                    domain: 'danmining.com',
                    contactPerson: 'CEO Dan Mining',
                    email: 'admin@danmining.com'
                }
            });
            console.log('✅ Created Dan Mining Corporation');
        }

        // Get all departments
        const departments = await prisma.department.findMany();
        if (departments.length === 0) {
            return { success: false, error: 'No departments found. Please seed entities first.' };
        }

        // Get all contractor companies
        const contractors = await prisma.company.findMany({
            where: { type: 'CONTRACTOR' },
            include: { parentDepartment: true }
        });

        let agentsCreated = 0;
        let agentIndex = 1;

        // ═══════════════════════════════════════════════════════════════
        // 1. Create 500 Dan Mining Agents (50 per department)
        // ═══════════════════════════════════════════════════════════════
        console.log('\n📊 Creating 500 Dan Mining agents...');

        for (const dept of departments) {
            const agentsPerDept = 50;
            const agentsPerTeam = Math.floor(agentsPerDept / TEAMS.length);

            for (let i = 0; i < agentsPerDept; i++) {
                const teamIndex = Math.floor(i / agentsPerTeam) % TEAMS.length;
                const team = TEAMS[teamIndex];
                const shift = SHIFTS[i % SHIFTS.length];
                const gender = Math.random() > 0.3 ? 'M' : 'F'; // 70% male, 30% female
                const firstName = gender === 'M' ? randomElement(FIRST_NAMES_MALE) : randomElement(FIRST_NAMES_FEMALE);
                const lastName = randomElement(LAST_NAMES);
                const matricule = generateMatricule('DM', agentIndex);

                const existing = await prisma.agent.findFirst({
                    where: { matricule }
                });

                if (!existing) {
                    await prisma.agent.create({
                        data: {
                            matricule,
                            firstName,
                            lastName,
                            gender,
                            email: generateEmail(firstName, lastName, 'danmining.com'),
                            phone: generatePhone(),
                            status: randomElement(STATUSES),
                            function: `Opérateur ${dept.name}`,
                            department: dept.name, // department is a String field
                            company: { connect: { id: danMining.id } },
                            hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28))
                        }
                    });
                    agentsCreated++;
                }
                agentIndex++;
            }
            console.log(`  ✅ ${dept.name}: 50 agents`);
        }

        // ═══════════════════════════════════════════════════════════════
        // 2. Create 300 Contractor Agents (30 per contractor)
        // ═══════════════════════════════════════════════════════════════
        console.log('\n📊 Creating 300 Contractor agents...');

        let contractorAgentIndex = 1;
        for (const contractor of contractors) {
            const agentsPerContractor = 30;
            const agentsPerTeam = Math.floor(agentsPerContractor / TEAMS.length);
            const deptName = contractor.parentDepartment?.name || 'OPERATIONS';

            for (let i = 0; i < agentsPerContractor; i++) {
                const teamIndex = Math.floor(i / agentsPerTeam) % TEAMS.length;
                const team = TEAMS[teamIndex];
                const shift = SHIFTS[i % SHIFTS.length];
                const gender = Math.random() > 0.3 ? 'M' : 'F';
                const firstName = gender === 'M' ? randomElement(FIRST_NAMES_MALE) : randomElement(FIRST_NAMES_FEMALE);
                const lastName = randomElement(LAST_NAMES);
                const prefix = contractor.name.split(' ')[0].toUpperCase().substring(0, 3);
                const matricule = generateMatricule(prefix, contractorAgentIndex);

                const existing = await prisma.agent.findFirst({
                    where: { matricule }
                });

                if (!existing) {
                    const domain = contractor.domain || `${contractor.name.toLowerCase().replace(/\s+/g, '')}.com`;
                    await prisma.agent.create({
                        data: {
                            matricule,
                            firstName,
                            lastName,
                            gender,
                            email: generateEmail(firstName, lastName, domain),
                            phone: generatePhone(),
                            status: randomElement(STATUSES),
                            function: `Technicien ${contractor.name}`,
                            department: deptName,
                            company: { connect: { id: contractor.id } },
                            hireDate: new Date(2021 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28))
                        }
                    });
                    agentsCreated++;
                }
                contractorAgentIndex++;
            }
            console.log(`  ✅ ${contractor.name}: 30 agents`);
        }

        return {
            success: true,
            message: `Seeded ${agentsCreated} agents (500 Dan Mining + ${contractors.length * 30} Contractors)`,
            agentsCreated,
            danMiningAgents: 500,
            contractorAgents: contractors.length * 30
        };
    } catch (error) {
        console.error('❌ Seed agents error:', error);
        return { success: false, error: String(error) };
    }
}
