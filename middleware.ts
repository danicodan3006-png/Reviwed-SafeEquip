import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req) => {
    const { pathname } = req.nextUrl;
    const user = req.auth?.user;

    // Public routes (allow without auth)
    const publicRoutes = ['/auth/login', '/auth/forgot-password', '/auth/reset-password', '/auth/error'];
    if (publicRoutes.some(route => pathname.startsWith(route))) {
        // Redirect to dashboard if already authenticated
        if (user && pathname.startsWith('/auth/login')) {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }
        return NextResponse.next();
    }

    // Require authentication for all other routes
    if (!user) {
        const callbackUrl = encodeURIComponent(pathname);
        return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${callbackUrl}`, req.url));
    }

    // SUPER_ADMIN only routes
    if (pathname.startsWith('/watchtower')) {
        if (!user.roles?.includes('SUPER_ADMIN')) {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }
    }

    // Auto-redirect /dashboard to role-specific dashboard
    if (pathname === '/dashboard') {
        const primaryRole = getPrimaryRoleDashboard(user.roles || []);
        return NextResponse.redirect(new URL(`/dashboard/${primaryRole}`, req.url));
    }

    return NextResponse.next();
});

function getPrimaryRoleDashboard(roles: string[]): string {
    // Role hierarchy priority for dashboard routing
    const rolePriority: Record<string, string> = {
        SUPER_ADMIN: 'admin',
        DEPARTMENT_MANAGER: 'manager',
        HSE_OFFICER: 'hse',
        TECHNICAL_ENDORSER: 'endorser',
        COORDINATOR: 'coordinator',
        SUPERVISOR: 'supervisor',
        TRAINER: 'trainer',
        AREA_CONTROLLER: 'controller',
        HR_MANAGER: 'hr',
        DATA_CLERK: 'clerk',
        OPERATOR: 'operator',
    };

    // Return first matching role dashboard
    for (const role of roles) {
        if (rolePriority[role]) {
            return rolePriority[role];
        }
    }

    return 'operator'; // Default fallback
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public directory)
         */
        '/((?!_next/static|_next/image|favicon.ico|public).*)',
    ],
};
