import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Factory, Zap, Activity, AlertCircle } from 'lucide-react';

interface EquipmentNodeData {
    label: string;
    capacity?: number;
    unit?: string;
    status?: 'running' | 'idle' | 'maintenance' | 'broken';
    efficiency?: number;
}

const statusConfig = {
    running: { color: 'bg-green-500', icon: Activity, text: 'Running' },
    idle: { color: 'bg-yellow-500', icon: Zap, text: 'Idle' },
    maintenance: { color: 'bg-orange-500', icon: AlertCircle, text: 'Maintenance' },
    broken: { color: 'bg-red-500', icon: AlertCircle, text: 'Broken' },
};

function EquipmentNode({ data, selected }: NodeProps<EquipmentNodeData>) {
    const status = data.status || 'idle';
    const config = statusConfig[status];
    const StatusIcon = config.icon;

    return (
        <div
            className={`bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-lg border-2 transition-all ${selected ? 'border-blue-300 shadow-xl scale-105' : 'border-blue-800'
                }`}
            style={{ width: 220, minHeight: 120 }}
        >
            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                className="w-3 h-3 !bg-blue-300 !border-2 !border-blue-600"
            />

            {/* Content */}
            <div className="p-3">
                {/* Header */}
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-blue-800 rounded flex items-center justify-center">
                        <Factory className="w-5 h-5 text-blue-200" />
                    </div>
                    <div className="flex-1">
                        <div className="text-white font-semibold text-sm">{data.label}</div>
                        <div className="text-blue-200 text-xs">Equipment</div>
                    </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2 h-2 rounded-full ${config.color} animate-pulse`}></div>
                    <span className="text-xs text-blue-100">{config.text}</span>
                </div>

                {/* Metrics */}
                {data.capacity && (
                    <div className="bg-blue-800 bg-opacity-50 rounded px-2 py-1 mb-1">
                        <div className="text-xs text-blue-200">Capacity</div>
                        <div className="text-sm font-semibold text-white">
                            {data.capacity} {data.unit}
                        </div>
                    </div>
                )}

                {data.efficiency !== undefined && (
                    <div className="bg-blue-800 bg-opacity-50 rounded px-2 py-1">
                        <div className="text-xs text-blue-200">Efficiency</div>
                        <div className="text-sm font-semibold text-white flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            {data.efficiency}%
                        </div>
                    </div>
                )}
            </div>

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                className="w-3 h-3 !bg-blue-300 !border-2 !border-blue-600"
            />
        </div>
    );
}

export default memo(EquipmentNode);
