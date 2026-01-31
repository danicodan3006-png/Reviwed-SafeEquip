"use client";

import { useCallback, useState, useEffect } from 'react';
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
import { Factory, Package, TruckIcon, Plus, Save, Play, Loader2 } from 'lucide-react';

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
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Load nodes and edges from API on mount
    useEffect(() => {
        loadGraphData();
    }, []);

    // Connect to SSE for live metrics
    useEffect(() => {
        const eventSource = new EventSource('/api/prince/metrics/stream');

        eventSource.onmessage = (event) => {
            const message = JSON.parse(event.data);

            if (message.type === 'connected') {
                console.log('✅ SSE connected:', message.timestamp);
            } else if (message.type === 'metrics') {
                // Update node data with live metrics
                setNodes((nds) =>
                    nds.map((node) => {
                        if (message.data.equipment && node.id === message.data.equipment.id && node.type === 'equipment') {
                            return {
                                ...node,
                                data: {
                                    ...node.data,
                                    efficiency: message.data.equipment.efficiency,
                                    status: message.data.equipment.status,
                                },
                            };
                        }
                        if (message.data.storage && node.id === message.data.storage.id && node.type === 'storage') {
                            return {
                                ...node,
                                data: {
                                    ...node.data,
                                    level: message.data.storage.level,
                                    current: message.data.storage.current,
                                },
                            };
                        }
                        if (message.data.external && node.id === message.data.external.id && node.type === 'external') {
                            return {
                                ...node,
                                data: {
                                    ...node.data,
                                    trustScore: message.data.external.trustScore,
                                    lastSync: message.data.external.lastSync,
                                },
                            };
                        }
                        return node;
                    })
                );

                // Update edge labels with flow rate
                setEdges((eds) =>
                    eds.map((edge) => {
                        if (message.data.flowRate && edge.id === 'e1-2') {
                            return {
                                ...edge,
                                label: `${message.data.flowRate} t/h`,
                            };
                        }
                        return edge;
                    })
                );
            }
        };

        eventSource.onerror = (error) => {
            console.error('❌ SSE error:', error);
            eventSource.close();
        };

        // Cleanup on unmount
        return () => {
            eventSource.close();
            console.log('🔴 SSE connection closed');
        };
    }, [setNodes, setEdges]);


    const loadGraphData = async () => {
        setLoading(true);
        try {
            // Load nodes
            const nodesRes = await fetch('/api/prince/nodes');
            const nodesData = await nodesRes.json();

            // Load edges
            const edgesRes = await fetch('/api/prince/edges');
            const edgesData = await edgesRes.json();

            if (nodesData.success && nodesData.nodes.length > 0) {
                // Convert DB nodes to ReactFlow format
                const flowNodes: Node[] = nodesData.nodes.map((node: any) => ({
                    id: node.id,
                    type: node.type.toLowerCase(),
                    position: { x: node.positionX, y: node.positionY },
                    data: {
                        ...node.config,
                        label: node.label,
                        capacity: node.capacity,
                        unit: node.unit,
                        ...(node.vendor && {
                            vendor: node.vendor.name,
                            trustScore: node.vendor.trustScore,
                        }),
                    },
                }));

                // Convert DB edges to ReactFlow format
                const flowEdges: Edge[] = edgesData.edges.map((edge: any) => ({
                    id: edge.id,
                    source: edge.sourceId,
                    target: edge.targetId,
                    type: edge.type,
                    animated: edge.animated,
                    label: edge.expectedFlow ? `${edge.expectedFlow} t/h` : undefined,
                    style: { stroke: '#10b981', strokeWidth: 2 },
                }));

                setNodes(flowNodes);
                setEdges(flowEdges);

                const maxId = Math.max(...flowNodes.map((n: Node) => parseInt(n.id) || 0), 0);
                setNodeId(maxId + 1);

                console.log('✅ Loaded graph from database:', flowNodes.length, 'nodes,', flowEdges.length, 'edges');
            } else {
                console.log('ℹ️ No graph data in database, using demo data');
            }
        } catch (error) {
            console.error('Error loading graph:', error);
        } finally {
            setLoading(false);
        }
    };

    const onConnect = useCallback(
        async (params: Connection) => {
            setEdges((eds) => addEdge(params, eds));

            // Save edge to database
            try {
                const res = await fetch('/api/prince/edges', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sourceId: params.source,
                        targetId: params.target,
                        type: 'smoothstep',
                        animated: true,
                    }),
                });
                const data = await res.json();
                if (data.success) {
                    console.log('✅ Connection saved to database');
                }
            } catch (error) {
                console.error('Error saving connection:', error);
            }
        },
        [setEdges]
    );

    // Add new node
    const addNode = async (type: 'equipment' | 'storage' | 'external') => {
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

        // Save to database
        try {
            const res = await fetch('/api/prince/nodes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    label: newNode.data.label,
                    type: type.toUpperCase(),
                    positionX: newNode.position.x,
                    positionY: newNode.position.y,
                    config: newNode.data,
                    capacity: newNode.data.capacity,
                    unit: newNode.data.unit,
                }),
            });
            const data = await res.json();
            if (data.success) {
                console.log('✅ Node saved to database:', data.node.id);
                // Update node ID with database ID
                setNodes((nds) =>
                    nds.map((n) => (n.id === newNode.id ? { ...n, id: data.node.id } : n))
                );
            }
        } catch (error) {
            console.error('Error saving node:', error);
        }
    };

    // Save layout (update positions)
    const saveLayout = async () => {
        setSaving(true);
        try {
            const updates = nodes.map((node) =>
                fetch(`/api/prince/nodes/${node.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        positionX: node.position.x,
                        positionY: node.position.y,
                    }),
                })
            );

            await Promise.all(updates);
            console.log('✅ Layout saved successfully');
            alert('Layout saved! ✅');
        } catch (error) {
            console.error('Error saving layout:', error);
            alert('Error saving layout ❌');
        } finally {
            setSaving(false);
        }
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
                            {loading && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">Industrial Process Digital Twin</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={saveLayout}
                            disabled={saving}
                            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 flex items-center gap-2 disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {saving ? 'Saving...' : 'Save Layout'}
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
