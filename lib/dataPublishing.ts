// safeequip/lib/dataPublishing.ts

export interface HandoverData {
    teamId: string;
    shift: string;
    tonnage: number;
    fuelUsed: number;
    incidents: string;
}

export interface TickerEvent {
    id: string;
    type: 'gain' | 'loss';
    category: 'Capacity' | 'Efficiency' | 'Discipline' | 'Compliance';
    amount: number;
    description: string;
    time: string;
    teamId: string;
}

/**
 * Publie les données de passation vers la base de données
 * et recalcule les scores de performance ASSETFORCE.
 */
export async function publishHandover(data: HandoverData) {
    console.log("🚀 Publication ASSETFORCE en cours pour l'équipe:", data.teamId);

    // Simulation du calcul de performance (Logique Diamant)
    // Théorique : 800 Tonnes / 1000 Litres de fuel
    const capacityScore = Math.min(100, (data.tonnage / 800) * 100);
    const efficiencyScore = Math.min(100, (1000 / data.fuelUsed) * 100);

    // Calcul de l'impact financier immédiat
    // Hypothèse : 1 tonne = 50$, 1L fuel = 1.5$
    const financialImpact = (data.tonnage * 50) - (data.fuelUsed * 1.5);

    try {
        // Ici, nous ferons l'appel API vers PostgreSQL via Prisma ou Fetch
        // Pour l'instant, nous préparons l'objet de réponse pour le Ticker
        const result = {
            status: 'success',
            newScore: Math.round((capacityScore + efficiencyScore) / 2),
            impact$: Math.round(financialImpact),
            timestamp: new Date().toISOString()
        };

        // Générer les événements pour le Ticker Financier
        const tickerEvents = generateTickerEvents(data, result);

        // Sauvegarder dans localStorage pour sync avec ASSETFORCE
        const existingEvents = JSON.parse(localStorage.getItem('assetforce_ticker') || '[]');
        localStorage.setItem('assetforce_ticker', JSON.stringify([...tickerEvents, ...existingEvents].slice(0, 50)));

        // Dispatch event pour mise à jour temps réel
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('ticker-update', { detail: { events: tickerEvents, result } }));
        }

        return result;
    } catch (error) {
        console.error("❌ Échec de la publication Olympe:", error);
        throw error;
    }
}

/**
 * Génère les événements Ticker à partir des données de passation
 */
function generateTickerEvents(data: HandoverData, result: any): TickerEvent[] {
    const events: TickerEvent[] = [];
    const now = new Date();
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    // Impact Capacity (Production)
    const tonnageVariance = data.tonnage - 800; // vs target
    events.push({
        id: `T-${Date.now()}-cap`,
        type: tonnageVariance >= 0 ? 'gain' : 'loss',
        category: 'Capacity',
        amount: Math.round(tonnageVariance * 50), // $50/tonne
        description: `${data.teamId} - Production ${tonnageVariance >= 0 ? '+' : ''}${tonnageVariance}T`,
        time: timeStr,
        teamId: data.teamId
    });

    // Impact Efficiency (Fuel)
    const fuelVariance = 1000 - data.fuelUsed; // vs budget
    events.push({
        id: `T-${Date.now()}-eff`,
        type: fuelVariance >= 0 ? 'gain' : 'loss',
        category: 'Efficiency',
        amount: Math.round(fuelVariance * 1.5), // $1.5/litre
        description: `${data.teamId} - Carburant ${fuelVariance >= 0 ? 'économisé' : 'excédent'} ${Math.abs(fuelVariance)}L`,
        time: timeStr,
        teamId: data.teamId
    });

    // Impact Discipline (si incidents)
    if (data.incidents && data.incidents.length > 10) {
        events.push({
            id: `T-${Date.now()}-dis`,
            type: 'loss',
            category: 'Discipline',
            amount: -500, // Pénalité forfaitaire
            description: `${data.teamId} - Incident signalé`,
            time: timeStr,
            teamId: data.teamId
        });
    }

    return events;
}

/**
 * Récupère les événements Ticker stockés
 */
export function getTickerEvents(): TickerEvent[] {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('assetforce_ticker') || '[]');
}

/**
 * Récupère tous les handovers stockés
 */
export function getStoredHandovers() {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('assetforce_handovers') || '[]');
}

/**
 * Calcule le score global d'une équipe basé sur ses handovers
 */
export function calculateTeamScore(teamId: string): number {
    const handovers = getStoredHandovers().filter((h: any) => h.teamId === teamId);
    if (handovers.length === 0) return 0;

    const avgScore = handovers.reduce((sum: number, h: any) => sum + (h.scores?.overall || 0), 0) / handovers.length;
    return Math.round(avgScore);
}
