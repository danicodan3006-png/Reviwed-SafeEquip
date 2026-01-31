/**
 * Create Test Users with Different Access Levels
 * 
 * Creates 3 test users for Dan Mining Corporation:
 * 1. Superviseur Senior (LEVEL_4A)
 * 2. Technicien Senior (LEVEL_5B)
 * 3. Opérateur Qualifié (LEVEL_6A)
 */

import { AccessLevel } from '@prisma/client';
import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';

interface TestUser {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    accessLevel: AccessLevel;
    roleTitle: string;
}

const TEST_USERS: TestUser[] = [
    {
        email: 'superviseur@danmining.cd',
        firstName: 'Jean-Pierre',
        lastName: 'MUKENDI',
        password: 'Test2026!',
        accessLevel: 'LEVEL_4A',
        roleTitle: 'Superviseur Senior',
    },
    {
        email: 'technicien@danmining.cd',
        firstName: 'Marie',
        lastName: 'KABONGO',
        password: 'Test2026!',
        accessLevel: 'LEVEL_5B',
        roleTitle: 'Technicien Senior',
    },
    {
        email: 'operateur@danmining.cd',
        firstName: 'Patrick',
        lastName: 'TSHILOMBO',
        password: 'Test2026!',
        accessLevel: 'LEVEL_6A',
        roleTitle: 'Opérateur Qualifié',
    },
];

async function createTestUsers() {
    console.log('🚀 Creating test users for Dan Mining Corporation...\n');

    try {
        // 1. Find Dan Mining Corporation
        const company = await prisma.company.findFirst({
            where: {
                name: 'Dan Mining Corporation',
            },
        });

        if (!company) {
            console.error('❌ Dan Mining Corporation not found!');
            process.exit(1);
        }

        console.log(`✅ Found company: ${company.name} (${company.id})\n`);

        // 2. Create each test user
        for (const testUser of TEST_USERS) {
            console.log(`👤 Creating: ${testUser.firstName} ${testUser.lastName} (${testUser.roleTitle})...`);

            // Check if user already exists
            const existingUser = await prisma.user.findUnique({
                where: { email: testUser.email },
            });

            if (existingUser) {
                console.log(`   ⏭️  User already exists, skipping...`);
                continue;
            }

            // Find or create the role for this access level
            let role = await prisma.customRole.findFirst({
                where: {
                    companyId: company.id,
                    accessLevel: testUser.accessLevel,
                },
            });

            if (!role) {
                console.log(`   ⚠️  Role "${testUser.roleTitle}" not found for ${testUser.accessLevel}!`);
                console.log(`   Run seed-authorization first to create default roles.`);
                continue;
            }

            // Hash password
            const passwordHash = await bcrypt.hash(testUser.password, 10);

            // Create user
            const user = await prisma.user.create({
                data: {
                    email: testUser.email,
                    firstName: testUser.firstName,
                    lastName: testUser.lastName,
                    passwordHash,
                    companyId: company.id,
                    customRoleId: role.id,
                    isActive: true,
                    emailVerified: new Date(),
                },
            });

            console.log(`   ✅ Created user: ${user.email}`);
            console.log(`   📧 Email: ${testUser.email}`);
            console.log(`   🔑 Password: ${testUser.password}`);
            console.log(`   🎯 Role: ${role.title} (${role.accessLevel})`);
            console.log(`   👥 Company: ${company.name}\n`);
        }

        console.log('✅ Test users creation completed!\n');

        // 3. Summary
        console.log('📊 Summary:');
        const totalUsers = await prisma.user.count({
            where: { companyId: company.id },
        });
        console.log(`   Total users for ${company.name}: ${totalUsers}`);

        const usersByRole = await prisma.user.groupBy({
            by: ['customRoleId'],
            where: { companyId: company.id },
            _count: true,
        });

        console.log(`   Users by role: ${usersByRole.length} different roles assigned\n`);

    } catch (error) {
        console.error('❌ Error creating test users:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

// Run the script
createTestUsers()
    .then(() => {
        console.log('🎉 Script completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Script failed:', error);
        process.exit(1);
    });
