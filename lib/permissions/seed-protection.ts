/**
 * Seed Route Protection
 * 
 * Helpers to protect seed/development-only endpoints from production access.
 */

import { NextResponse } from 'next/server';

/**
 * Require development mode for seed endpoints
 * 
 * Returns error response if in production, null otherwise.
 * Use at the start of seed route handlers.
 * 
 * @returns NextResponse with 403 error if production, null if allowed
 * 
 * @example
 * ```typescript
 * export async function GET(req: NextRequest) {
 *     const devCheck = requireDevelopmentMode();
 *     if (devCheck) return devCheck;
 *     
 *     // Seed logic here...
 * }
 * ```
 */
export function requireDevelopmentMode(): NextResponse | null {
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
            {
                success: false,
                error: 'Seed endpoints are disabled in production',
                message: 'This endpoint is only available in development mode'
            },
            { status: 403 }
        );
    }

    return null; // Allow access
}

/**
 * Require specific environment variable to be set
 * 
 * Useful for admin-only operations that should only run when explicitly enabled.
 * 
 * @param envVar - Environment variable name to check
 * @param expectedValue - Optional expected value (defaults to 'true')
 * @returns NextResponse with 403 error if not set, null if allowed
 * 
 * @example
 * ```typescript
 * // In .env: ALLOW_ADMIN_OPERATIONS=true
 * export async function POST(req: NextRequest) {
 *     const envCheck = requireEnvFlag('ALLOW_ADMIN_OPERATIONS');
 *     if (envCheck) return envCheck;
 *     
 *     // Admin operation here...
 * }
 * ```
 */
export function requireEnvFlag(
    envVar: string,
    expectedValue: string = 'true'
): NextResponse | null {
    const value = process.env[envVar];

    if (value !== expectedValue) {
        return NextResponse.json(
            {
                success: false,
                error: `Operation not allowed`,
                message: `Environment variable ${envVar} must be set to ${expectedValue}`
            },
            { status: 403 }
        );
    }

    return null;
}

/**
 * Check if running in development mode
 * 
 * @returns true if in development, false otherwise
 */
export function isDevelopmentMode(): boolean {
    return process.env.NODE_ENV !== 'production';
}

/**
 * Log seed operation for auditing
 * 
 * @param operation - Name of the seed operation
 * @param details - Additional details about the operation
 */
export function logSeedOperation(operation: string, details?: any): void {
    const timestamp = new Date().toISOString();
    console.log(`[SEED] ${timestamp} - ${operation}`, details || '');
}
