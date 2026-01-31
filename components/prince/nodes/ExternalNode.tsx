import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { TruckIcon, Shield, Clock } from 'lucide-react';

interface ExternalNodeData {
    label: string;
    vendor?: string;
    trustScore?: number; // 0-100
    lastSync?: string;
}

function ExternalNode({ data, selected }: NodeProps<ExternalNodeData>) {
    const trustScore = data.trustScore || 100;
    const trustColor =
        trustScore >= 90
            ? 'text-green-400'
            : trustScore >= 70
                ? 'text-yellow-400'
                : trustScore >= 50
                    ? 'text-orange-400'
                    : 'text-red-400';

    const trustBgColor =
        trustScore >= 90
            ? 'bg-green-500'
            : trustScore >= 70
                ? 'bg-yellow-500'
                : trustScore >= 50
                    ? 'bg-orange-500'
                    : 'bg-red-500';

    return (
        <div
            className={`bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg shadow-lg border-2 transition-all ${selected ? 'border-purple-300 shadow-xl scale-105' : 'border-purple-800'
                }`}
            style={{ width: 220, minHeight: 120 }}
        >
            {/* Input Handle */}
            <Handle
                type="target"
                position={Position.Left}
                className="w-3 h-3 !bg-purple-300 !border-2 !border-purple-600"
            />

            {/* Content */}
            <div className="p-3">
                {/* Header */}
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-purple-800 rounded flex items-center justify-center">
                        <TruckIcon className="w-5 h-5 text-purple-200" />
                    </div>
                    <div className="flex-1">
                        <div className="text-white font-semibold text-sm">{data.label}</div>
                        <div className="text-purple-200 text-xs">External Vendor</div>
                    </div>
                </div>

                {/* Vendor Name */}
                {data.vendor && (
                    <div className="bg-purple-800 bg-opacity-50 rounded px-2 py-1 mb-2">
                        <div className="text-xs text-purple-200">Provider</div>
                        <div className="text-sm font-semibold text-white">{data.vendor}</div>
                    </div>
                )}

                {/* Trust Score */}
                <div className="bg-purple-800 bg-opacity-50 rounded px-2 py-1 mb-2">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1 text-xs text-purple-200">
                            <Shield className="w-3 h-3" />
                            <span>Trust Score</span>
                        </div>
                        <span className={`text-sm font-bold ${trustColor}`}>{trustScore}/100</span>
                    </div>
                    <div className="w-full h-1.5 bg-purple-900 rounded-full overflow-hidden">
                        <div
                            className={`h-full ${trustBgColor} transition-all duration-500`}
                            style={{ width: `${trustScore}%` }}
                        ></div>
                    </div>
                </div>

                {/* Last Sync */}
                {data.lastSync && (
                    <div className="flex items-center gap-1 text-xs text-purple-200">
                        <Clock className="w-3 h-3" />
                        <span>Synced {new Date(data.lastSync).toLocaleTimeString()}</span>
                    </div>
                )}
            </div>

            {/* Output Handle */}
            <Handle
                type="source"
                position={Position.Right}
                className="w-3 h-3 !bg-purple-300 !border-2 !border-purple-600"
            />
        </div>
    );
}

export default memo(ExternalNode);
