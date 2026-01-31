import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Public routes (allow without auth)
    const publicRoutes = [
        '/auth/',
        '/api/auth',
        '/login',
        '/test-login',
        '/onboarding',
        '/setup',
    ];
    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

    // Allow public routes
    if (isPublicRoute) {
        return NextResponse.next();
    }

    // TEMPORARY: Disable middleware auth check for testing
    // In production, implement proper JWT token validation
    console.log(`[middleware] Allowing access to: ${pathname}`);
    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public directory)
         * - API routes (handled separately)
         */
        '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
    ],
};
