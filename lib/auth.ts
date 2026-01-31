import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { User, SystemRole, AccessLevel } from "@prisma/client";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            email: string;
            name: string;
            // Legacy system
            roles: SystemRole[];
            // NEW: Custom role system
            customRole?: {
                id: string;
                title: string;
                accessLevel: AccessLevel;
            };
            companyId: string;
            agentId: string | null;
        };
    }

    interface User {
        // Legacy
        roles: SystemRole[];
        // NEW
        customRole?: {
            id: string;
            title: string;
            accessLevel: AccessLevel;
        };
        companyId: string;
        agentId: string | null;
    }
}

declare module "@auth/core/jwt" {
    interface JWT {
        roles: SystemRole[];
        customRole?: {
            id: string;
            title: string;
            accessLevel: AccessLevel;
        };
        companyId: string;
        agentId: string | null;
    }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 }, // 30 days
    pages: {
        signIn: "/auth/login",
        error: "/auth/error",
    },
    providers: [
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email et mot de passe requis");
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email as string },
                    include: {
                        roles: true, // Legacy system
                        customRole: true, // NEW system
                        agent: true,
                        company: true,
                    },
                });

                if (!user) {
                    throw new Error("Email ou mot de passe invalide");
                }

                if (!user.isActive) {
                    throw new Error("Compte désactivé - Contactez votre administrateur");
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password as string,
                    user.passwordHash
                );

                if (!isPasswordValid) {
                    throw new Error("Email ou mot de passe invalide");
                }

                // Update last login
                await prisma.user.update({
                    where: { id: user.id },
                    data: { lastLogin: new Date() },
                });

                // Determine which system to use
                let roles: SystemRole[] = [];
                let customRole = undefined;

                if (user.customRole) {
                    // NEW SYSTEM: User has CustomRole
                    customRole = {
                        id: user.customRole.id,
                        title: user.customRole.title,
                        accessLevel: user.customRole.accessLevel,
                    };
                } else if (user.roles && user.roles.length > 0) {
                    // LEGACY SYSTEM: User has UserRole
                    roles = user.roles.filter(r => r.isActive).map(r => r.role);
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: `${user.firstName} ${user.lastName}`,
                    roles,
                    customRole,
                    companyId: user.companyId,
                    agentId: user.agentId,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.roles = user.roles || [];
                token.customRole = user.customRole;
                token.companyId = user.companyId;
                token.agentId = user.agentId;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.roles = (token.roles as SystemRole[]) || [];
                session.user.customRole = token.customRole as any;
                session.user.companyId = token.companyId as string;
                session.user.agentId = token.agentId as string | null;
            }
            return session;
        },
    },
    events: {
        async signIn({ user }) {
            console.log(`✅ User ${user.email} signed in successfully`);
        },
        async signOut({ token }) {
            console.log(`👋 User ${token?.email} signed out`);
        },
    },
});

