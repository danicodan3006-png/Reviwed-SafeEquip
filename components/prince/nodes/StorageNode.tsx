import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Package, TrendingUp } from 'lucide-react';

interface StorageNodeData {
    label: string;
    capacity?: number;
    unit?: string;
    current?: number;
    level?: number; // Percentage 0-100
}

function StorageNode({ data, selected }: NodeProps<StorageNodeData>) {
    const level = data.level || 0;
    const levelColor =
        level > 80 ? 'bg-green-500' : level > 50 ? 'bg-yellow-500' : level > 20 ? 'bg-orange-500' : 'bg-red-500';

    return (
        <div
            className={`bg-gradient-to-br from-green-600 to-green-700 rounded-lg shadow-lg border-2 transition-all ${selected ? 'border-green-300 shadow-xl scale-105' : 'border-green-800'
                }`}
            style={{ width: 220, minHeight: 120 }}
        >
            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                className="w-3 h-3 !bg-green-300 !border-2 !border-green-600"
            />

            {/* Content */}
            <div className="p-3">
                {/* Header */}
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-green-800 rounded flex items-center justify-center">
                        <Package className="w-5 h-5 text-green-200" />
                    </div>
                    <div className="flex-1">
                        <div className="text-white font-semibold text-sm">{data.label}</div>
                        <div className="text-green-200 text-xs">Storage</div>
                    </div>
                </div>

                {/* Level Bar */}
                <div className="mb-2">
                    <div className="flex justify-between text-xs text-green-200 mb-1">
                        <span>Fill Level</span>
                        <span className="font-semibold">{level}%</span>
                    </div>
                    <div className="w-full h-2 bg-green-900 rounded-full overflow-hidden">
                        <div
                            className={`h-full ${levelColor} transition-all duration-500`}
                            style={{ width: `${level}%` }}
                        ></div>
                    </div>
                </div>

                {/* Current Stock */}
                {data.current !== undefined && data.capacity && (
                    <div className="bg-green-800 bg-opacity-50 rounded px-2 py-1 mb-1">
                        <div className="text-xs text-green-200">Current Stock</div>
                        <div className="text-sm font-semibold text-white">
                            {data.current.toLocaleString()} / {data.capacity.toLocaleString()} {data.unit}
                        </div>
                    </div>
                )}

                {/* Trend Indicator */}
                <div className="flex items-center gap-1 text-xs text-green-200">
                    <TrendingUp className="w-3 h-3" />
                    <span>Inflow active</span>
                </div>
            </div>

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                className="w-3 h-3 !bg-green-300 !border-2 !border-green-600"
            />
        </div>
    );
}

export default memo(StorageNode);
