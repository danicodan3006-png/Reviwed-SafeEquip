import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRoutePermission, hasRouteAccess, getUserPermissions, PUBLIC_ROUTES } from "@/lib/permissions/route-guards";

/**
 * Middleware - Route Protection & Permission Enforcement
 * 
 * Enforces authentication and permission-based access control.
 * Uses the route-guards system to validate user permissions.
 */
export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // ========== PUBLIC ROUTES ==========
    // Allow public routes without any checks
    if (PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
        console.log(`[middleware] ✅ Public route: ${pathname}`);
        return NextResponse.next();
    }

    // ========== AUTHENTICATION CHECK ==========
    // Check if user is authenticated (session in localStorage is client-side only)
    // For now, we rely on the client having a session
    // In a full implementation, you'd validate a JWT token from cookies

    // TEMPORARY: For testing with localStorage session
    // In production, implement proper JWT validation from httpOnly cookies
    const authCookie = req.cookies.get('safeequip_session');

    // If no auth and not public, redirect to login
    if (!authCookie && !pathname.startsWith('/test-login')) {
        console.log(`[middleware] ❌ No auth, redirecting to /test-login`);
        const callbackUrl = encodeURIComponent(pathname);
        return NextResponse.redirect(new URL(`/test-login?callbackUrl=${callbackUrl}`, req.url));
    }

    // ========== PERMISSION CHECK ==========
    // Get route permission requirements
    const routePermission = getRoutePermission(pathname);

    // If route has no permission requirement, allow access
    if (!routePermission) {
        console.log(`[middleware] ✅ No permission required for: ${pathname}`);
        return NextResponse.next();
    }

    // IMPORTANT: Permission validation requires user's permissions
    // Since we're using localStorage for session (client-side), we can't validate here
    // The real validation happens:
    // 1. Client-side: usePermissions hook for UI filtering
    // 2. Server-side: API routes validate permissions before data operations

    // For now, we allow the request to proceed
    // The page will load, but usePermissions will hide UI elements
    // API calls will be blocked if user lacks permission

    console.log(`[middleware] ⚠️ Route requires permission: ${JSON.stringify(routePermission.permission)}`);
    console.log(`[middleware] ℹ️ Permission validation delegated to client (usePermissions) and API routes`);

    // TODO: When implementing JWT tokens in httpOnly cookies:
    // 1. Decode JWT to get user's customRoleId
    // 2. Fetch user's permissions from database or cache
    // 3. Call hasRouteAccess(userPermissions, routePermission.permission, routePermission.requireAll)
    // 4. If false, return 403 or redirect to /unauthorized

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
         */
        '/((?!_next/static|_next/image|favicon.ico|public).*)',
    ],
};

