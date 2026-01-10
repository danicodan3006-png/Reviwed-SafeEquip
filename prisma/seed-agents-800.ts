import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ═══════════════════════════════════════════════════════════════
// NOMS INTERNATIONAUX DIVERSIFIÉS
// ═══════════════════════════════════════════════════════════════

const FIRST_NAMES_MALE = [
    // Congolais/Africains
    'Patrice', 'Moïse', 'Jean-Pierre', 'Faustin', 'Théophile', 'Boniface', 'Désiré', 'Gédéon',
    'Floribert', 'Josué', 'Emmanuel', 'Richard', 'Patrick', 'Joël', 'David', 'Serge',
    'Alain', 'Christian', 'François', 'Jacques', 'Pierre', 'Paul', 'Joseph', 'Samuel',
    'Kabongo', 'Tshisekedi', 'Kalala', 'Mukendi', 'Ilunga', 'Kasongo', 'Mbuyi', 'Ngandu',
    // Français
    'Jean', 'Michel', 'Philippe', 'Laurent', 'Bernard', 'Daniel', 'Nicolas', 'Éric',
    'Thierry', 'Maxime', 'Antoine', 'Luc', 'Marc', 'Olivier', 'Yves', 'Henri',
    // Anglais/Américains
    'James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Thomas',
    'Charles', 'Steven', 'Kevin', 'Brian', 'George', 'Edward', 'Ronald', 'Timothy',
    // Arabes
    'Mohammed', 'Ahmed', 'Ali', 'Omar', 'Hassan', 'Hussein', 'Youssef', 'Khalid',
    'Ibrahim', 'Rachid', 'Karim', 'Nabil', 'Samir', 'Tarek', 'Farid', 'Jamal',
    // Indiens
    'Rajesh', 'Suresh', 'Vikram', 'Arun', 'Sanjay', 'Deepak', 'Amit', 'Pradeep',
    'Rahul', 'Vijay', 'Manoj', 'Ravi', 'Ashok', 'Sunil', 'Kumar', 'Ajay',
    // Chinois
    'Wei', 'Ming', 'Jun', 'Feng', 'Lei', 'Cheng', 'Yang', 'Jian',
    'Hui', 'Hao', 'Tao', 'Xin', 'Long', 'Dong', 'Hong', 'Lin'
];

const FIRST_NAMES_FEMALE = [
    // Congolaises/Africaines
    'Marie', 'Jeanne', 'Esperance', 'Béatrice', 'Solange', 'Cécile', 'Thérèse', 'Brigitte',
    'Nadine', 'Sylvie', 'Claire', 'Odette', 'Louise', 'Anne', 'Josephine', 'Pauline',
    'Mbuyi', 'Nsimba', 'Muadi', 'Kapinga', 'Mutombo', 'Ilunga', 'Kaseka', 'Kabongo',
    // Françaises
    'Sophie', 'Catherine', 'Isabelle', 'Nathalie', 'Valérie', 'Sandrine', 'Céline', 'Émilie',
    'Julie', 'Aurélie', 'Camille', 'Charlotte', 'Marine', 'Laure', 'Stéphanie', 'Virginie',
    // Anglaises/Américaines
    'Sarah', 'Jessica', 'Jennifer', 'Ashley', 'Michelle', 'Amanda', 'Melissa', 'Lauren',
    'Emily', 'Elizabeth', 'Rebecca', 'Nicole', 'Samantha', 'Christina', 'Rachel', 'Heather',
    // Arabes
    'Fatima', 'Aisha', 'Khadija', 'Maryam', 'Laila', 'Nadia', 'Salma', 'Amira',
    'Yasmin', 'Hala', 'Sara', 'Lina', 'Rania', 'Dina', 'Nour', 'Jana',
    // Indiennes
    'Priya', 'Sunita', 'Anita', 'Neha', 'Pooja', 'Meena', 'Sita', 'Geeta',
    'Lakshmi', 'Radha', 'Kavita', 'Deepa', 'Shanti', 'Usha', 'Rani', 'Maya',
    // Chinoises
    'Mei', 'Ying', 'Xiu', 'Lan', 'Fang', 'Jing', 'Li', 'Hua',
    'Xia', 'Wen', 'Yan', 'Yun', 'Qing', 'Hong', 'Juan', 'Ping'
];

const LAST_NAMES = [
    // Congolais/Africains
    'Kabila', 'Tshisekedi', 'Mobutu', 'Lumumba', 'Mulele', 'Kasa-Vubu', 'Nzuzi', 'Mbeka',
    'Kanyinda', 'Mukendi', 'Kalombo', 'Tshitadi', 'Nkulu', 'Lunda', 'Kabamba', 'Ilunga',
    'Kasongo', 'Mbuyi', 'Numbi', 'Kikwit', 'Lubumbashi', 'Kananga', 'Matadi', 'Kindu',
    'Ngoma', 'Mpata', 'Banza', 'Zola', 'Bakale', 'Ndombasi', 'Lukusa', 'Mbombo',
    // Français
    'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand',
    'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David',
    // Anglais
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson',
    'Anderson', 'Taylor', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson',
    // Arabes
    'El-Amin', 'Al-Hassan', 'Ben Ali', 'Al-Farouq', 'El-Sayed', 'Abdallah', 'Khalil', 'Mansour',
    'Salem', 'Haddad', 'Khoury', 'Nassar', 'Issa', 'Saleh', 'Osman', 'Fayed',
    // Indiens
    'Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Joshi', 'Rao', 'Reddy',
    'Verma', 'Kapoor', 'Mehta', 'Shah', 'Nair', 'Das', 'Bose', 'Chatterjee',
    // Chinois
    'Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhou',
    'Wu', 'Xu', 'Sun', 'Ma', 'Zhu', 'Hu', 'Lin', 'Guo'
];

const FUNCTIONS = [
    'Opérateur Machine', 'Conducteur Engin', 'Mécanicien', 'Électricien', 'Soudeur',
    'Chef d\'Équipe', 'Superviseur', 'Technicien HSE', 'Géologue Junior', 'Ingénieur Mines',
    'Opérateur Foreuse', 'Dynamiteur', 'Agent de Sécurité', 'Chauffeur Camion',
    'Technicien Électromécanique', 'Opérateur Concasseur', 'Agent Maintenance',
    'Cariste', 'Manutentionnaire', 'Laborantin', 'Topographe', 'Échantillonneur'
];

const DEPARTMENTS = [
    'Extraction', 'Maintenance', 'Traitement', 'Logistique', 'HSE',
    'Géologie', 'Administration', 'Garage', 'Laboratoire', 'Environnement'
];

function randomFrom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateMatricule(companyCode: string, index: number): string {
    const year = new Date().getFullYear();
    const seq = String(index).padStart(4, '0');
    return `${companyCode}-${year}-${seq}`;
}

async function main() {
    console.log('🚀 Démarrage seed 800 agents...');

    // Récupérer companies et teams séparément
    const companies = await prisma.company.findMany();
    const teams = await prisma.team.findMany();

    if (companies.length === 0) {
        console.log('❌ Aucune company trouvée. Créez d\'abord des companies.');
        return;
    }

    console.log(`📦 ${companies.length} companies trouvées`);
    console.log(`👥 ${teams.length} teams trouvées`);

    // Supprimer agents existants
    const existingCount = await prisma.agent.count();
    if (existingCount > 0) {
        console.log(`🗑️ Suppression de ${existingCount} agents existants...`);
        await prisma.agent.deleteMany({});
    }

    // Générer 800 agents
    const agents: any[] = [];
    let agentIndex = 1;

    for (let i = 0; i < 800; i++) {
        const gender = Math.random() > 0.25 ? 'M' : 'F';
        const firstName = gender === 'M'
            ? randomFrom(FIRST_NAMES_MALE)
            : randomFrom(FIRST_NAMES_FEMALE);
        const lastName = randomFrom(LAST_NAMES);

        const company = randomFrom(companies);
        const companyCode = company.name.substring(0, 3).toUpperCase();

        // Assigner une team (80% des agents ont une team)
        const teamId = teams.length > 0 && Math.random() > 0.2
            ? randomFrom(teams).id
            : null;

        // Date d'embauche entre 2015 et 2024
        const hireYear = 2015 + Math.floor(Math.random() * 10);
        const hireMonth = Math.floor(Math.random() * 12);
        const hireDay = 1 + Math.floor(Math.random() * 28);
        const hireDate = new Date(hireYear, hireMonth, hireDay);

        // Nettoyer email des caractères spéciaux
        const cleanEmail = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@mining.com`
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9.@]/g, '');

        agents.push({
            matricule: generateMatricule(companyCode, agentIndex),
            firstName,
            lastName,
            function: randomFrom(FUNCTIONS),
            department: randomFrom(DEPARTMENTS),
            gender,
            status: Math.random() > 0.05 ? 'ACTIVE' : 'INACTIVE',
            hireDate,
            email: cleanEmail,
            phone: `+243 ${Math.floor(800000000 + Math.random() * 99999999)}`,
            companyId: company.id,
            teamId
        });

        agentIndex++;
    }

    console.log(`💾 Insertion de ${agents.length} agents...`);

    // Insertion par batch de 100
    const batchSize = 100;
    for (let i = 0; i < agents.length; i += batchSize) {
        const batch = agents.slice(i, i + batchSize);
        await prisma.agent.createMany({ data: batch });
        console.log(`   ✓ Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(agents.length / batchSize)}`);
    }

    // Mettre à jour le compteur members des teams
    console.log('📊 Mise à jour compteurs teams...');
    for (const team of teams) {
        const count = await prisma.agent.count({ where: { teamId: team.id } });
        await prisma.team.update({
            where: { id: team.id },
            data: { members: count }
        });
    }

    // Stats finales
    const finalCount = await prisma.agent.count();
    const activeCount = await prisma.agent.count({ where: { status: 'ACTIVE' } });
    const withTeamCount = await prisma.agent.count({ where: { teamId: { not: null } } });

    console.log('');
    console.log('✅ Seed terminé avec succès!');
    console.log(`   📊 ${finalCount} agents créés`);
    console.log(`   ✓ ${activeCount} actifs`);
    console.log(`   👥 ${withTeamCount} assignés à une team`);
}

main()
    .catch((e) => {
        console.error('❌ Erreur:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        pool.end();
    });
