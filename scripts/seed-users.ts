import { PrismaClient, SystemRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Use direct URL for standalone script (bypasses Neon adapter)
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL || process.env.DATABASE_URL
        }
    }
});

async function main() {
    console.log('🌱 Starting seed: Test Users...');

    // Get first company (assuming at least one exists)
    const company = await prisma.company.findFirst();

    if (!company) {
        console.error('❌ No company found. Please create a company first.');
        return;
    }

    console.log(`✅ Using company: ${company.name} (${company.id})`);

    // Password for all test users (change in production!)
    const password = 'SafeEquip2026!';
    const hashedPassword = await bcrypt.hash(password, 12);

    // Test users data
    const testUsers: Array<{
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: SystemRole;
    }> = [
            {
                email: 'admin@safeequip.com',
                firstName: 'Super',
                lastName: 'Admin',
                phone: '+243 900 000 001',
                role: 'SUPER_ADMIN',
            },
            {
                email: 'manager@safeequip.com',
                firstName: 'John',
                lastName: 'Manager',
                phone: '+243 900 000 002',
                role: 'DEPARTMENT_MANAGER',
            },
            {
                email: 'hse@safeequip.com',
                firstName: 'Sarah',
                lastName: 'Safety',
                phone: '+243 900 000 003',
                role: 'HSE_OFFICER',
            },
            {
                email: 'endorser@safeequip.com',
                firstName: 'Mike',
                lastName: 'Technical',
                phone: '+243 900 000 004',
                role: 'TECHNICAL_ENDORSER',
            },
            {
                email: 'supervisor@safeequip.com',
                firstName: 'Pierre',
                lastName: 'Superviseur',
                phone: '+243 900 000 005',
                role: 'SUPERVISOR',
            },
            {
                email: 'trainer@safeequip.com',
                firstName: 'Marie',
                lastName: 'Formation',
                phone: '+243 900 000 006',
                role: 'TRAINER',
            },
            {
                email: 'coordinator@safeequip.com',
                firstName: 'Jean',
                lastName: 'Coordinateur',
                phone: '+243 900 000 007',
                role: 'COORDINATOR',
            },
            {
                email: 'controller@safeequip.com',
                firstName: 'Robert',
                lastName: 'Controleur',
                phone: '+243 900 000 008',
                role: 'AREA_CONTROLLER',
            },
            {
                email: 'hr@safeequip.com',
                firstName: 'Alice',
                lastName: 'RH',
                phone: '+243 900 000 009',
                role: 'HR_MANAGER',
            },
            {
                email: 'clerk@safeequip.com',
                firstName: 'David',
                lastName: 'Clerk',
                phone: '+243 900 000 010',
                role: 'DATA_CLERK',
            },
            {
                email: 'operator@safeequip.com',
                firstName: 'Joseph',
                lastName: 'Operateur',
                phone: '+243 900 000 011',
                role: 'OPERATOR',
            },
        ];

    // Try to get first agent (for linking some users)
    const agent = await prisma.agent.findFirst();
    const agentId = agent?.id || null;

    if (agentId) {
        console.log(`✅ Found agent: ${agent.firstName} ${agent.lastName} (${agentId})`);
    }

    // Create users
    for (const userData of testUsers) {
        try {
            // Check if user already exists
            const existingUser = await prisma.user.findUnique({
                where: { email: userData.email },
            });

            if (existingUser) {
                console.log(`⏭️  User ${userData.email} already exists, skipping...`);
                continue;
            }

            // Create user
            const user = await prisma.user.create({
                data: {
                    email: userData.email,
                    passwordHash: hashedPassword,
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    phone: userData.phone,
                    companyId: company.id,
                    agentId: ['SUPERVISOR', 'TRAINER', 'OPERATOR'].includes(userData.role) ? agentId : null,
                    isActive: true,
                    emailVerified: new Date(),
                },
            });

            // Assign role
            await prisma.userRole.create({
                data: {
                    userId: user.id,
                    role: userData.role,
                    isActive: true,
                    assignedBy: 'SEED_SCRIPT',
                },
            });

            console.log(`✅ Created user: ${userData.email} with role ${userData.role}`);
        } catch (error) {
            console.error(`❌ Error creating user ${userData.email}:`, error);
        }
    }

    console.log('\n🎉 Seed completed!');
    console.log('\n📋 Test Credentials:');
    console.log('   Email: Any of the emails above');
    console.log(`   Password: ${password}`);
    console.log('\n🔐 Login at: http://localhost:3000/auth/login');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
