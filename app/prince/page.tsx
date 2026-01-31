"use client";

import { useCallback, useState } from 'react';
import {
    ReactFlow,
    Controls,
    Background,
    BackgroundVariant,
    useNodesState,
    useEdgesState,
    addEdge,
    Connection,
    Node,
    Edge,
    Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Factory, Package, TruckIcon, Plus, Save, Play } from 'lucide-react';

// Custom node types
import EquipmentNode from '@/components/prince/nodes/EquipmentNode';
import StorageNode from '@/components/prince/nodes/StorageNode';
import ExternalNode from '@/components/prince/nodes/ExternalNode';

const nodeTypes = {
    equipment: EquipmentNode,
    storage: StorageNode,
    external: ExternalNode,
};

// Initial demo nodes
const initialNodes: Node[] = [
    {
        id: '1',
        type: 'equipment',
        position: { x: 250, y: 100 },
        data: {
            label: 'Broyeur Principal',
            capacity: 500,
            unit: 'tMS/h',
            status: 'running',
            efficiency: 92,
        },
    },
    {
        id: '2',
        type: 'storage',
        position: { x: 600, y: 100 },
        data: {
            label: 'Stock Minerai',
            capacity: 10000,
            unit: 'tMS',
            current: 7500,
            level: 75,
        },
    },
    {
        id: '3',
        type: 'external',
        position: { x: 250, y: 300 },
        data: {
            label: 'Lab Externe',
            vendor: 'SGS Mining',
            trustScore: 95,
            lastSync: new Date().toISOString(),
        },
    },
];

const initialEdges: Edge[] = [
    {
        id: 'e1-2',
        source: '1',
        target: '2',
        type: 'smoothstep',
        animated: true,
        label: '450 t/h',
        style: { stroke: '#10b981', strokeWidth: 2 },
    },
];

export default function PrinceCockpitPage() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [nodeId, setNodeId] = useState(4);

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    );

    // Add new node
    const addNode = (type: 'equipment' | 'storage' | 'external') => {
        const newNode: Node = {
            id: `${nodeId}`,
            type,
            position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
            data: {
                label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
                ...(type === 'equipment' && { capacity: 100, unit: 'tMS/h', status: 'idle' }),
                ...(type === 'storage' && { capacity: 1000, unit: 'tMS', current: 0, level: 0 }),
                ...(type === 'external' && { vendor: 'New Vendor', trustScore: 100 }),
            },
        };

        setNodes((nds) => [...nds, newNode]);
        setNodeId((id) => id + 1);
    };

    return (
        <div className="h-screen flex flex-col bg-gray-900">
            {/* Header */}
            <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                                <Factory className="w-6 h-6 text-white" />
                            </div>
                            Prince of Cockpit
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">Industrial Process Digital Twin</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 flex items-center gap-2">
                            <Save className="w-4 h-4" />
                            Save Layout
                        </button>
                        <button className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 flex items-center gap-2">
                            <Play className="w-4 h-4" />
                            Start Simulation
                        </button>
                    </div>
                </div>
            </div>

            {/* ReactFlow Canvas */}
            <div className="flex-1 relative">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    nodeTypes={nodeTypes}
                    fitView
                    className="bg-gray-900"
                >
                    <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#374151" />
                    <Controls className="bg-gray-800 border-gray-700" />

                    {/* Toolbar Panel */}
                    <Panel position="top-left" className="bg-gray-800 border border-gray-700 rounded-lg p-3 m-4">
                        <div className="text-xs font-semibold text-gray-400 mb-2">ADD NODE</div>
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={() => addNode('equipment')}
                                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm"
                            >
                                <Factory className="w-4 h-4" />
                                Equipment
                            </button>
                            <button
                                onClick={() => addNode('storage')}
                                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm"
                            >
                                <Package className="w-4 h-4" />
                                Storage
                            </button>
                            <button
                                onClick={() => addNode('external')}
                                className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 text-sm"
                            >
                                <TruckIcon className="w-4 h-4" />
                                External
                            </button>
                        </div>
                    </Panel>

                    {/* Stats Panel */}
                    <Panel position="top-right" className="bg-gray-800 border border-gray-700 rounded-lg p-3 m-4">
                        <div className="text-xs font-semibold text-gray-400 mb-2">GRAPH STATS</div>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-400">Nodes:</span>
                                <span className="text-white font-semibold">{nodes.length}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-400">Edges:</span>
                                <span className="text-white font-semibold">{edges.length}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-400">Status:</span>
                                <span className="text-green-400 font-semibold">● Live</span>
                            </div>
                        </div>
                    </Panel>
                </ReactFlow>
            </div>
        </div>
    );
}
