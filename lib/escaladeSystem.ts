// lib/escaladeSystem.ts
// Système d'Escalade Automatique 24h
// Auto-escalade si pas de réponse dans les délais

import { differenceInHours, differenceInMinutes, format, addHours } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type EscaladeSource =
    | 'ZONE_GRISE'         // Validation superviseur
    | 'INCIDENT_HSE'       // Incident sécurité
    | 'ANTI_THEFT'         // Anomalie consommable
    | 'ENVIRO_GUARD'       // Alerte environnementale
    | 'PERMIT_EXPIRED'     // Permis expiré
    | 'BUDGET_DRIFT'       // Dérive budgétaire
    | 'MASTER_CAUTION';    // Score < 60%

export type EscaladeLevel = 'L1' | 'L2' | 'L3' | 'DIRECTION' | 'EXEC';

export type EscaladeStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'EXPIRED' | 'CANCELLED';

export interface EscaladeConfig {
    source: EscaladeSource;
    levels: {
        level: EscaladeLevel;
        targetRole: string;
        delayHours: number;
        notificationChannels: ('EMAIL' | 'SMS' | 'PUSH' | 'CALL')[];
    }[];
    maxEscalationLevel: EscaladeLevel;
    autoResolveHours?: number;
}

export interface EscaladeTicket {
    id: string;
    source: EscaladeSource;
    sourceId: string;        // ID de l'élément source (incident, zone grise, etc.)
    title: string;
    description: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

    // État
    status: EscaladeStatus;
    currentLevel: EscaladeLevel;

    // Chaîne d'escalade
    escalationHistory: EscaladeEvent[];

    // Timing
    createdAt: Date;
    nextEscalationAt: Date;
    acknowledgedAt?: Date;
    acknowledgedBy?: string;
    resolvedAt?: Date;
    resolvedBy?: string;
    resolution?: string;

    // Cible actuelle
    currentAssignee: string;
    currentAssigneeRole: string;

    companyId: string;
}

export interface EscaladeEvent {
    level: EscaladeLevel;
    assignee: string;
    assigneeRole: string;
    escalatedAt: Date;
    reason: string;
    notificationsSent: string[];
}

// ═══════════════════════════════════════════════════════════════════════
// ESCALATION CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const ESCALADE_CONFIGS: EscaladeConfig[] = [
    {
        source: 'ZONE_GRISE',
        levels: [
            { level: 'L1', targetRole: 'SUPERVISOR', delayHours: 4, notificationChannels: ['EMAIL', 'PUSH'] },
            { level: 'L2', targetRole: 'HSE_MANAGER', delayHours: 8, notificationChannels: ['EMAIL', 'SMS', 'PUSH'] },
            { level: 'L3', targetRole: 'TRAINING_MANAGER', delayHours: 16, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'DIRECTION', targetRole: 'OPS_DIRECTOR', delayHours: 24, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
        ],
        maxEscalationLevel: 'DIRECTION',
    },
    {
        source: 'INCIDENT_HSE',
        levels: [
            { level: 'L1', targetRole: 'HSE_OFFICER', delayHours: 1, notificationChannels: ['EMAIL', 'SMS', 'PUSH'] },
            { level: 'L2', targetRole: 'HSE_MANAGER', delayHours: 4, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'L3', targetRole: 'OPS_DIRECTOR', delayHours: 8, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'EXEC', targetRole: 'GENERAL_MANAGER', delayHours: 12, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
        ],
        maxEscalationLevel: 'EXEC',
    },
    {
        source: 'ANTI_THEFT',
        levels: [
            { level: 'L1', targetRole: 'SECURITY', delayHours: 2, notificationChannels: ['EMAIL', 'SMS'] },
            { level: 'L2', targetRole: 'SECURITY_MANAGER', delayHours: 6, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'L3', targetRole: 'FINANCE_MANAGER', delayHours: 12, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'DIRECTION', targetRole: 'OPS_DIRECTOR', delayHours: 24, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
        ],
        maxEscalationLevel: 'DIRECTION',
    },
    {
        source: 'ENVIRO_GUARD',
        levels: [
            { level: 'L1', targetRole: 'ENV_OFFICER', delayHours: 2, notificationChannels: ['EMAIL', 'SMS', 'PUSH'] },
            { level: 'L2', targetRole: 'ENV_MANAGER', delayHours: 6, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'L3', targetRole: 'OPS_DIRECTOR', delayHours: 12, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'EXEC', targetRole: 'GENERAL_MANAGER', delayHours: 18, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
        ],
        maxEscalationLevel: 'EXEC',
    },
    {
        source: 'MASTER_CAUTION',
        levels: [
            { level: 'L1', targetRole: 'DEPT_MANAGER', delayHours: 2, notificationChannels: ['EMAIL', 'SMS', 'PUSH'] },
            { level: 'L2', targetRole: 'OPS_DIRECTOR', delayHours: 4, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
            { level: 'EXEC', targetRole: 'GENERAL_MANAGER', delayHours: 8, notificationChannels: ['EMAIL', 'SMS', 'CALL'] },
        ],
        maxEscalationLevel: 'EXEC',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// TICKET MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée un nouveau ticket d'escalade
 */
export function createEscaladeTicket(
    source: EscaladeSource,
    sourceId: string,
    title: string,
    description: string,
    priority: EscaladeTicket['priority'],
    companyId: string
): EscaladeTicket {
    const config = ESCALADE_CONFIGS.find(c => c.source === source);
    if (!config) throw new Error(`Configuration non trouvée pour ${source}`);

    const firstLevel = config.levels[0];
    const now = new Date();

    const ticket: EscaladeTicket = {
        id: `ESC-${source.substring(0, 3)}-${Date.now()}`,
        source,
        sourceId,
        title,
        description,
        priority,
        status: 'ACTIVE',
        currentLevel: firstLevel.level,
        escalationHistory: [
            {
                level: firstLevel.level,
                assignee: '', // TODO: Lookup actual assignee
                assigneeRole: firstLevel.targetRole,
                escalatedAt: now,
                reason: 'Création initiale',
                notificationsSent: firstLevel.notificationChannels,
            },
        ],
        createdAt: now,
        nextEscalationAt: addHours(now, firstLevel.delayHours),
        currentAssignee: '',
        currentAssigneeRole: firstLevel.targetRole,
        companyId,
    };

    return ticket;
}

/**
 * Vérifie si un ticket doit être escaladé
 */
export function shouldEscalate(ticket: EscaladeTicket): boolean {
    if (ticket.status !== 'ACTIVE') return false;

    const now = new Date();
    return now >= ticket.nextEscalationAt;
}

/**
 * Escalade un ticket au niveau suivant
 */
export function escalateTicket(ticket: EscaladeTicket): EscaladeTicket | null {
    const config = ESCALADE_CONFIGS.find(c => c.source === ticket.source);
    if (!config) return null;

    const currentLevelIndex = config.levels.findIndex(l => l.level === ticket.currentLevel);
    const nextLevelConfig = config.levels[currentLevelIndex + 1];

    // Plus de niveau = max atteint
    if (!nextLevelConfig) {
        return {
            ...ticket,
            status: 'EXPIRED',
            nextEscalationAt: new Date(), // Passé
        };
    }

    const now = new Date();
    const newEvent: EscaladeEvent = {
        level: nextLevelConfig.level,
        assignee: '',
        assigneeRole: nextLevelConfig.targetRole,
        escalatedAt: now,
        reason: `Auto-escalade après ${differenceInHours(now, ticket.createdAt)}h sans réponse`,
        notificationsSent: nextLevelConfig.notificationChannels,
    };

    return {
        ...ticket,
        currentLevel: nextLevelConfig.level,
        currentAssigneeRole: nextLevelConfig.targetRole,
        nextEscalationAt: addHours(now, nextLevelConfig.delayHours),
        escalationHistory: [...ticket.escalationHistory, newEvent],
    };
}

/**
 * Acquitte un ticket (stoppe l'auto-escalade)
 */
export function acknowledgeTicket(
    ticket: EscaladeTicket,
    userId: string,
    userName: string
): EscaladeTicket {
    return {
        ...ticket,
        status: 'ACKNOWLEDGED',
        acknowledgedAt: new Date(),
        acknowledgedBy: userName,
        currentAssignee: userName,
    };
}

/**
 * Résout un ticket
 */
export function resolveTicket(
    ticket: EscaladeTicket,
    userId: string,
    userName: string,
    resolution: string
): EscaladeTicket {
    return {
        ...ticket,
        status: 'RESOLVED',
        resolvedAt: new Date(),
        resolvedBy: userName,
        resolution,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TIME HELPERS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule le temps restant avant prochaine escalade
 */
export function getTimeUntilEscalation(ticket: EscaladeTicket): {
    hours: number;
    minutes: number;
    isOverdue: boolean;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} {
    const now = new Date();
    const diff = ticket.nextEscalationAt.getTime() - now.getTime();
    const isOverdue = diff <= 0;

    const totalMinutes = Math.abs(Math.floor(diff / (1000 * 60)));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    let urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (isOverdue) urgency = 'CRITICAL';
    else if (hours < 1) urgency = 'HIGH';
    else if (hours < 4) urgency = 'MEDIUM';

    return { hours, minutes, isOverdue, urgency };
}

/**
 * Formate le temps restant
 */
export function formatTimeRemaining(ticket: EscaladeTicket): string {
    const { hours, minutes, isOverdue } = getTimeUntilEscalation(ticket);

    if (isOverdue) {
        return `Escalade en retard de ${hours}h${minutes}min`;
    }

    if (hours === 0) {
        return `${minutes}min avant escalade`;
    }

    return `${hours}h${minutes}min avant escalade`;
}

// ═══════════════════════════════════════════════════════════════════════
// STATISTICS
// ═══════════════════════════════════════════════════════════════════════

export interface EscaladeStats {
    total: number;
    active: number;
    acknowledged: number;
    resolved: number;
    expired: number;
    avgResolutionHours: number;
    escalationsByLevel: Record<EscaladeLevel, number>;
    bySource: Record<EscaladeSource, number>;
}

export function calculateEscaladeStats(tickets: EscaladeTicket[]): EscaladeStats {
    const total = tickets.length;
    const active = tickets.filter(t => t.status === 'ACTIVE').length;
    const acknowledged = tickets.filter(t => t.status === 'ACKNOWLEDGED').length;
    const resolved = tickets.filter(t => t.status === 'RESOLVED').length;
    const expired = tickets.filter(t => t.status === 'EXPIRED').length;

    // Temps moyen de résolution
    const resolvedTickets = tickets.filter(t => t.resolvedAt);
    const avgResolutionHours = resolvedTickets.length > 0
        ? resolvedTickets.reduce((sum, t) =>
            sum + differenceInHours(t.resolvedAt!, t.createdAt), 0) / resolvedTickets.length
        : 0;

    // Par niveau
    const escalationsByLevel: Record<EscaladeLevel, number> = { L1: 0, L2: 0, L3: 0, DIRECTION: 0, EXEC: 0 };
    for (const ticket of tickets) {
        escalationsByLevel[ticket.currentLevel] = (escalationsByLevel[ticket.currentLevel] || 0) + 1;
    }

    // Par source
    const bySource: Record<EscaladeSource, number> = {} as Record<EscaladeSource, number>;
    for (const ticket of tickets) {
        bySource[ticket.source] = (bySource[ticket.source] || 0) + 1;
    }

    return { total, active, acknowledged, resolved, expired, avgResolutionHours, escalationsByLevel, bySource };
}

// ═══════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getLevelConfig(level: EscaladeLevel): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (level) {
        case 'L1':
            return { label: 'Niveau 1', color: 'text-blue-400', bgColor: 'bg-blue-500/20', icon: '1️⃣' };
        case 'L2':
            return { label: 'Niveau 2', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '2️⃣' };
        case 'L3':
            return { label: 'Niveau 3', color: 'text-orange-400', bgColor: 'bg-orange-500/20', icon: '3️⃣' };
        case 'DIRECTION':
            return { label: 'Direction', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '🔴' };
        case 'EXEC':
            return { label: 'Executive', color: 'text-purple-400', bgColor: 'bg-purple-500/20', icon: '👔' };
    }
}

export function getSourceConfig(source: EscaladeSource): {
    label: string;
    icon: string;
} {
    switch (source) {
        case 'ZONE_GRISE': return { label: 'Zone Grise', icon: '🎓' };
        case 'INCIDENT_HSE': return { label: 'Incident HSE', icon: '🦺' };
        case 'ANTI_THEFT': return { label: 'Anti-Theft', icon: '🔒' };
        case 'ENVIRO_GUARD': return { label: 'Enviro-Guard', icon: '🌿' };
        case 'PERMIT_EXPIRED': return { label: 'Permis Expiré', icon: '📋' };
        case 'BUDGET_DRIFT': return { label: 'Dérive Budget', icon: '💰' };
        case 'MASTER_CAUTION': return { label: 'Master Caution', icon: '🚨' };
    }
}
