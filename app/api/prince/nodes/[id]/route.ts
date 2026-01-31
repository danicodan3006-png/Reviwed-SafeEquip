import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * PUT /api/prince/nodes/[id]
 * Update a process node (position, config, metrics)
 */
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const nodeId = params.id;

        // Update node
        const node = await prisma.processNode.update({
            where: { id: nodeId },
            data: {
                ...body,
                updatedAt: new Date(),
            },
            include: {
                vendor: true,
            },
        });

        console.log(`✅ Updated ProcessNode: ${node.label}`);

        return NextResponse.json({
            success: true,
            node,
            message: `Node "${node.label}" updated successfully`,
        });
    } catch (error) {
        console.error('Error updating node:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update node' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/prince/nodes/[id]
 * Delete a process node
 */
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const nodeId = params.id;

        // Delete node (cascades to edges)
        await prisma.processNode.delete({
            where: { id: nodeId },
        });

        console.log(`✅ Deleted ProcessNode: ${nodeId}`);

        return NextResponse.json({
            success: true,
            message: 'Node deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting node:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete node' },
            { status: 500 }
        );
    }
}
