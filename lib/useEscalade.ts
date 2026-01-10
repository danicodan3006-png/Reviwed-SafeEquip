"use client";

// lib/useEscalade.ts
// Hook React pour Système d'Escalade 24h
// Gestion tickets, auto-escalade, notifications

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    EscaladeTicket,
    EscaladeSource,
    EscaladeLevel,
    EscaladeStats,
    ESCALADE_CONFIGS,
    createEscaladeTicket,
    shouldEscalate,
    escalateTicket,
    acknowledgeTicket,
    resolveTicket,
    getTimeUntilEscalation,
    formatTimeRemaining,
    calculateEscaladeStats,
    getLevelConfig,
    getSourceConfig,
} from './escaladeSystem';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const now = new Date();
const MOCK_TICKETS: EscaladeTicket[] = [
    {
        id: 'ESC-ZON-001',
        source: 'ZONE_GRISE',
        sourceId: 'ZG-001',
        title: 'Validation Zone Grise en attente',
        description: 'Emmanuel Kabila - HSE-IND - Score pratique 75%',
        priority: 'MEDIUM',
        status: 'ACTIVE',
        currentLevel: 'L1',
        escalationHistory: [
            {
                level: 'L1',
                assignee: 'SUP-001',
                assigneeRole: 'SUPERVISOR',
                escalatedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
                reason: 'Création initiale',
                notificationsSent: ['EMAIL', 'PUSH'],
            },
        ],
        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        nextEscalationAt: new Date(now.getTime() + 1 * 60 * 60 * 1000), // 1h restante
        currentAssignee: 'Manager Ilunga',
        currentAssigneeRole: 'SUPERVISOR',
        companyId: 'c1',
    },
    {
        id: 'ESC-INC-001',
        source: 'INCIDENT_HSE',
        sourceId: 'INC-042',
        title: 'Near Miss non clôturé',
        description: 'Incident près de Zone B - Investigation en attente',
        priority: 'HIGH',
        status: 'ACTIVE',
        currentLevel: 'L2',
        escalationHistory: [
            {
                level: 'L1',
                assignee: 'HSE-OFF-001',
                assigneeRole: 'HSE_OFFICER',
                escalatedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
                reason: 'Création initiale',
                notificationsSent: ['EMAIL', 'SMS', 'PUSH'],
            },
            {
                level: 'L2',
                assignee: 'HSE-MGR-001',
                assigneeRole: 'HSE_MANAGER',
                escalatedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
                reason: 'Auto-escalade après 4h sans réponse',
                notificationsSent: ['EMAIL', 'SMS', 'CALL'],
            },
        ],
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
        nextEscalationAt: new Date(now.getTime() + 3 * 60 * 60 * 1000),
        currentAssignee: 'Jean HSE Manager',
        currentAssigneeRole: 'HSE_MANAGER',
        companyId: 'c1',
    },
    {
        id: 'ESC-THF-001',
        source: 'ANTI_THEFT',
        sourceId: 'THEFT-012',
        title: 'Consommation carburant anormale',
        description: 'Déviation +45% sur Caterpillar CAT-992',
        priority: 'HIGH',
        status: 'ACKNOWLEDGED',
        currentLevel: 'L1',
        escalationHistory: [
            {
                level: 'L1',
                assignee: 'SEC-001',
                assigneeRole: 'SECURITY',
                escalatedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
                reason: 'Création initiale',
                notificationsSent: ['EMAIL', 'SMS'],
            },
        ],
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        nextEscalationAt: new Date(now.getTime() + 4 * 60 * 60 * 1000),
        acknowledgedAt: new Date(now.getTime() - 30 * 60 * 1000),
        acknowledgedBy: 'Pierre Security',
        currentAssignee: 'Pierre Security',
        currentAssigneeRole: 'SECURITY',
        companyId: 'c1',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useEscalade
// ═══════════════════════════════════════════════════════════════════════

interface UseEscaladeOptions {
    companyId?: string;
    autoCheckInterval?: number; // ms
}

export function useEscalade(options: UseEscaladeOptions = {}) {
    const { companyId = 'c1', autoCheckInterval = 60000 } = options;

    const [tickets, setTickets] = useState<EscaladeTicket[]>(MOCK_TICKETS);
    const [selectedSource, setSelectedSource] = useState<EscaladeSource | 'ALL'>('ALL');
    const [selectedLevel, setSelectedLevel] = useState<EscaladeLevel | 'ALL'>('ALL');

    // Auto-check pour escalade
    useEffect(() => {
        const interval = setInterval(() => {
            setTickets(prev => prev.map(ticket => {
                if (shouldEscalate(ticket)) {
                    const escalated = escalateTicket(ticket);
                    return escalated || ticket;
                }
                return ticket;
            }));
        }, autoCheckInterval);

        return () => clearInterval(interval);
    }, [autoCheckInterval]);

    // Filtrer par company
    const companyTickets = useMemo(() => {
        let filtered = tickets.filter(t => t.companyId === companyId);
        if (selectedSource !== 'ALL') {
            filtered = filtered.filter(t => t.source === selectedSource);
        }
        if (selectedLevel !== 'ALL') {
            filtered = filtered.filter(t => t.currentLevel === selectedLevel);
        }
        return filtered.sort((a, b) => {
            // Trier par urgence puis par date
            const urgA = getTimeUntilEscalation(a).urgency;
            const urgB = getTimeUntilEscalation(b).urgency;
            const urgOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
            const urgDiff = urgOrder[urgA] - urgOrder[urgB];
            if (urgDiff !== 0) return urgDiff;
            return a.nextEscalationAt.getTime() - b.nextEscalationAt.getTime();
        });
    }, [tickets, companyId, selectedSource, selectedLevel]);

    // Tickets actifs
    const activeTickets = useMemo(() => {
        return companyTickets.filter(t => t.status === 'ACTIVE');
    }, [companyTickets]);

    // Tickets urgents (< 1h avant escalade)
    const urgentTickets = useMemo(() => {
        return activeTickets.filter(t => {
            const time = getTimeUntilEscalation(t);
            return time.urgency === 'CRITICAL' || time.urgency === 'HIGH';
        });
    }, [activeTickets]);

    // Statistiques
    const stats = useMemo((): EscaladeStats => {
        return calculateEscaladeStats(companyTickets);
    }, [companyTickets]);

    /**
     * Crée un nouveau ticket
     */
    const createTicket = useCallback((
        source: EscaladeSource,
        sourceId: string,
        title: string,
        description: string,
        priority: EscaladeTicket['priority']
    ): EscaladeTicket => {
        const ticket = createEscaladeTicket(source, sourceId, title, description, priority, companyId);
        setTickets(prev => [ticket, ...prev]);
        return ticket;
    }, [companyId]);

    /**
     * Acquitte un ticket
     */
    const acknowledge = useCallback((ticketId: string, userId: string, userName: string) => {
        setTickets(prev => prev.map(t => {
            if (t.id === ticketId) {
                return acknowledgeTicket(t, userId, userName);
            }
            return t;
        }));
    }, []);

    /**
     * Résout un ticket
     */
    const resolve = useCallback((ticketId: string, userId: string, userName: string, resolution: string) => {
        setTickets(prev => prev.map(t => {
            if (t.id === ticketId) {
                return resolveTicket(t, userId, userName, resolution);
            }
            return t;
        }));
    }, []);

    /**
     * Force l'escalade d'un ticket
     */
    const forceEscalate = useCallback((ticketId: string) => {
        setTickets(prev => prev.map(t => {
            if (t.id === ticketId) {
                const escalated = escalateTicket(t);
                return escalated || t;
            }
            return t;
        }));
    }, []);

    /**
     * Obtient un ticket par ID
     */
    const getTicket = useCallback((ticketId: string) => {
        return tickets.find(t => t.id === ticketId) || null;
    }, [tickets]);

    return {
        // Data
        tickets: companyTickets,
        activeTickets,
        urgentTickets,
        stats,

        // Filters
        selectedSource,
        setSelectedSource,
        selectedLevel,
        setSelectedLevel,

        // Actions
        createTicket,
        acknowledge,
        resolve,
        forceEscalate,

        // Queries
        getTicket,
        getTimeUntilEscalation,
        formatTimeRemaining,

        // Config
        configs: ESCALADE_CONFIGS,
        getLevelConfig,
        getSourceConfig,
    };
}
