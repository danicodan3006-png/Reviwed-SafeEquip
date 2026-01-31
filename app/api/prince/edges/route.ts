import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/prince/edges
 * List all process edges (connections)
 */
export async function GET(req: NextRequest) {
    try {
        const edges = await prisma.processEdge.findMany({
            include: {
                sourceNode: {
                    select: {
                        id: true,
                        label: true,
                        type: true,
                    },
                },
                targetNode: {
                    select: {
                        id: true,
                        label: true,
                        type: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        return NextResponse.json({
            success: true,
            edges,
            count: edges.length,
        });
    } catch (error) {
        console.error('Error fetching edges:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch edges' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/prince/edges
 * Create a new connection between nodes
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            sourceId,
            targetId,
            type,
            animated,
            conversion,
            expectedFlow,
            tolerance,
        } = body;

        // Validation
        if (!sourceId || !targetId) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields: sourceId, targetId' },
                { status: 400 }
            );
        }

        // Check if edge already exists
        const existing = await prisma.processEdge.findUnique({
            where: {
                sourceId_targetId: {
                    sourceId,
                    targetId,
                },
            },
        });

        if (existing) {
            return NextResponse.json(
                { success: false, error: 'Connection already exists between these nodes' },
                { status: 409 }
            );
        }

        // Create edge
        const edge = await prisma.processEdge.create({
            data: {
                sourceId,
                targetId,
                type: type || 'smoothstep',
                animated: animated || false,
                conversion: conversion || null,
                expectedFlow,
                tolerance: tolerance || 0.05,
            },
            include: {
                sourceNode: {
                    select: {
                        id: true,
                        label: true,
                    },
                },
                targetNode: {
                    select: {
                        id: true,
                        label: true,
                    },
                },
            },
        });

        console.log(`✅ Created ProcessEdge: ${edge.sourceNode.label} → ${edge.targetNode.label}`);

        return NextResponse.json({
            success: true,
            edge,
            message: 'Connection created successfully',
        });
    } catch (error) {
        console.error('Error creating edge:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create connection' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/prince/edges
 * Delete a connection
 */
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const edgeId = searchParams.get('id');

        if (!edgeId) {
            return NextResponse.json(
                { success: false, error: 'Edge ID required' },
                { status: 400 }
            );
        }

        await prisma.processEdge.delete({
            where: { id: edgeId },
        });

        console.log(`✅ Deleted ProcessEdge: ${edgeId}`);

        return NextResponse.json({
            success: true,
            message: 'Connection deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting edge:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete connection' },
            { status: 500 }
        );
    }
}
