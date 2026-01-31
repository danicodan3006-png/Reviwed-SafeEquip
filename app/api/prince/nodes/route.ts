import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/prince/nodes
 * List all process nodes
 */
export async function GET(req: NextRequest) {
    try {
        const nodes = await prisma.processNode.findMany({
            where: {
                isActive: true,
            },
            include: {
                vendor: {
                    select: {
                        name: true,
                        code: true,
                        trustScore: true,
                    },
                },
                inputEdges: {
                    include: {
                        sourceNode: {
                            select: {
                                id: true,
                                label: true,
                            },
                        },
                    },
                },
                outputEdges: {
                    include: {
                        targetNode: {
                            select: {
                                id: true,
                                label: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        return NextResponse.json({
            success: true,
            nodes,
            count: nodes.length,
        });
    } catch (error) {
        console.error('Error fetching nodes:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch nodes' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/prince/nodes
 * Create a new process node
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            label,
            type,
            positionX,
            positionY,
            width,
            height,
            config,
            capacity,
            unit,
            costPerUnit,
            energyCost,
            co2PerUnit,
            vendorId,
        } = body;

        // Validation
        if (!label || !type || positionX === undefined || positionY === undefined) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields: label, type, positionX, positionY' },
                { status: 400 }
            );
        }

        // Create node
        const node = await prisma.processNode.create({
            data: {
                label,
                type,
                positionX,
                positionY,
                width: width || 200,
                height: height || 100,
                config: config || {},
                capacity,
                unit,
                costPerUnit,
                energyCost,
                co2PerUnit,
                vendorId,
            },
            include: {
                vendor: true,
            },
        });

        console.log(`✅ Created ProcessNode: ${node.label} (${node.type})`);

        return NextResponse.json({
            success: true,
            node,
            message: `Node "${node.label}" created successfully`,
        });
    } catch (error) {
        console.error('Error creating node:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create node' },
            { status: 500 }
        );
    }
}
