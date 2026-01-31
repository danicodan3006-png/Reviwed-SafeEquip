import { NextRequest } from 'next/server';

/**
 * GET /api/prince/metrics/stream
 * Server-Sent Events (SSE) endpoint for real-time metrics
 * 
 * Streams live updates for:
 * - Equipment efficiency
 * - Storage fill levels
 * - Trust scores
 * - Flow rates
 */
export async function GET(req: NextRequest) {
    // Set up SSE headers
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        async start(controller) {
            console.log('🔴 SSE Stream started for Prince of Cockpit');

            // Send initial connection message
            const connectMsg = `data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`;
            controller.enqueue(encoder.encode(connectMsg));

            // Simulated live data generator
            const interval = setInterval(() => {
                // Generate random metrics updates
                const updates = {
                    type: 'metrics',
                    timestamp: new Date().toISOString(),
                    data: {
                        // Equipment efficiency (85-100% random walk)
                        equipment: {
                            id: '1',
                            efficiency: Math.floor(85 + Math.random() * 15),
                            status: Math.random() > 0.95 ? 'maintenance' : 'running',
                        },
                        // Storage fill level (60-90% fluctuating)
                        storage: {
                            id: '2',
                            level: Math.floor(60 + Math.random() * 30),
                            current: Math.floor(6000 + Math.random() * 3000),
                        },
                        // External vendor trust score (90-100 slight variations)
                        external: {
                            id: '3',
                            trustScore: Math.floor(90 + Math.random() * 10),
                            lastSync: new Date().toISOString(),
                        },
                        // Flow rate on edge (400-500 t/h)
                        flowRate: Math.floor(400 + Math.random() * 100),
                    },
                };

                const msg = `data: ${JSON.stringify(updates)}\n\n`;
                controller.enqueue(encoder.encode(msg));
            }, 2000); // Update every 2 seconds

            // Cleanup on disconnect
            req.signal.addEventListener('abort', () => {
                console.log('🔴 SSE Stream closed');
                clearInterval(interval);
                controller.close();
            });
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
