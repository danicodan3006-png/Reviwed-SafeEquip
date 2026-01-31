/**
 * SCRIPT: Créer un admin user pour Dan Mining
 * Usage: ts-node scripts/create-admin-dan.ts
 */

import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';

async function createAdminDan() {
    console.log('🔐 Creating admin user for Dan Mining...\n');

    try {
        // 1. Find Dan Mining company
        const company = await prisma.company.findFirst({
            where: {
                name: {
                    contains: 'Dan Mining',
                    mode: 'insensitive',
                },
            },
        });

        if (!company) {
            console.error('❌ Company "Dan Mining" not found!');
            process.exit(1);
        }

        console.log(`✅ Found company: ${company.name} (${company.id})`);

        // 2. Find or create LEVEL_1A role
        let adminRole = await prisma.customRole.findFirst({
            where: {
                companyId: company.id,
                accessLevel: 'LEVEL_1A',
            },
        });

        if (!adminRole) {
            console.log('📋 Creating LEVEL_1A role...');
            adminRole = await prisma.customRole.create({
                data: {
                    companyId: company.id,
                    title: 'Directeur Général',
                    description: 'Direction générale - Accès complet',
                    accessLevel: 'LEVEL_1A',
                    isDefault: true,
                },
            });
            console.log(`✅ Role created: ${adminRole.title}`);
        } else {
            console.log(`✅ Found role: ${adminRole.title} (${adminRole.accessLevel})`);
        }

        // 3. Create admin user
        const email = 'dan@danmining.cd';
        const password = 'SafeEquip2026!';
        const passwordHash = await bcrypt.hash(password, 10);

        // Check if already exists
        const existing = await prisma.user.findUnique({
            where: { email },
        });

        if (existing) {
            console.log('\n⚠️  User already exists, updating...');
            const user = await prisma.user.update({
                where: { email },
                data: {
                    passwordHash,
                    customRoleId: adminRole.id,
                    isActive: true,
                },
                include: {
                    customRole: true,
                    company: true,
                },
            });

            console.log('\n✅ User updated successfully!\n');
            console.log('═════════════════════════════════════════');
            console.log('📧 EMAIL:    ', user.email);
            console.log('🔑 PASSWORD: ', password);
            console.log('🏢 COMPANY:  ', user.company.name);
            console.log('👤 ROLE:     ', user.customRole?.title);
            console.log('🎯 LEVEL:    ', user.customRole?.accessLevel);
            console.log('═════════════════════════════════════════\n');
        } else {
            const user = await prisma.user.create({
                data: {
                    email,
                    passwordHash,
                    firstName: 'Dan',
                    lastName: 'KAHILU',
                    companyId: company.id,
                    customRoleId: adminRole.id,
                    isActive: true,
                    emailVerified: new Date(),
                },
                include: {
                    customRole: true,
                    company: true,
                },
            });

            console.log('\n✅ Admin user created successfully!\n');
            console.log('═════════════════════════════════════════');
            console.log('📧 EMAIL:    ', user.email);
            console.log('🔑 PASSWORD: ', password);
            console.log('🏢 COMPANY:  ', user.company.name);
            console.log('👤 ROLE:     ', user.customRole?.title);
            console.log('🎯 LEVEL:    ', user.customRole?.accessLevel);
            console.log('═════════════════════════════════════════\n');
        }

        console.log('✅ Done! You can now login with these credentials.\n');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

createAdminDan();
