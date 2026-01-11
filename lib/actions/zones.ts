"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// SITE MAP ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getSiteMaps(companyId?: string) {
    const where: any = { isActive: true };
    if (companyId) where.companyId = companyId;

    return await prisma.siteMap.findMany({
        where,
        include: { zones: true },
        orderBy: { createdAt: 'desc' }
    });
}

export async function getSiteMapById(id: string) {
    return await prisma.siteMap.findUnique({
        where: { id },
        include: { zones: true, company: true }
    });
}

export async function createSiteMap(data: {
    name: string;
    imageUrl: string;
    companyId: string;
    width?: number;
    height?: number;
}) {
    return await prisma.siteMap.create({ data });
}

export async function updateSiteMap(id: string, data: {
    name?: string;
    imageUrl?: string;
    width?: number;
    height?: number;
    isActive?: boolean;
}) {
    return await prisma.siteMap.update({
        where: { id },
        data
    });
}

// ═══════════════════════════════════════════════════════════════
// ZONE ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getZones(siteMapId?: string) {
    const where: any = { isActive: true };
    if (siteMapId) where.siteMapId = siteMapId;

    return await prisma.zone.findMany({
        where,
        orderBy: { code: 'asc' }
    });
}

export async function getZoneById(id: string) {
    return await prisma.zone.findUnique({
        where: { id },
        include: { siteMap: true }
    });
}

export async function createZone(data: {
    code: string;
    name: string;
    description?: string;
    posX: number;
    posY: number;
    color?: string;
    riskLevel?: string;
    siteMapId: string;
}) {
    return await prisma.zone.create({ data });
}

export async function updateZone(id: string, data: {
    code?: string;
    name?: string;
    description?: string;
    posX?: number;
    posY?: number;
    color?: string;
    riskLevel?: string;
    incidentCount?: number;
    activeAlerts?: number;
    lastIncidentAt?: Date;
    isActive?: boolean;
}) {
    return await prisma.zone.update({
        where: { id },
        data
    });
}

export async function deleteZone(id: string) {
    return await prisma.zone.update({
        where: { id },
        data: { isActive: false }
    });
}

// ═══════════════════════════════════════════════════════════════
// ZONE STATS & RISK CALCULATION
// ═══════════════════════════════════════════════════════════════

export async function getZoneStats(siteMapId: string) {
    const zones = await prisma.zone.findMany({
        where: { siteMapId, isActive: true }
    });

    return {
        total: zones.length,
        byRisk: {
            LOW: zones.filter(z => z.riskLevel === 'LOW').length,
            MEDIUM: zones.filter(z => z.riskLevel === 'MEDIUM').length,
            HIGH: zones.filter(z => z.riskLevel === 'HIGH').length,
            CRITICAL: zones.filter(z => z.riskLevel === 'CRITICAL').length,
        },
        totalIncidents: zones.reduce((sum, z) => sum + z.incidentCount, 0),
        totalAlerts: zones.reduce((sum, z) => sum + z.activeAlerts, 0),
    };
}

export async function incrementZoneIncident(zoneId: string) {
    const zone = await prisma.zone.findUnique({ where: { id: zoneId } });
    if (!zone) return null;

    // Calculate new risk level based on incident count
    const newCount = zone.incidentCount + 1;
    let newRiskLevel = 'LOW';
    if (newCount >= 10) newRiskLevel = 'CRITICAL';
    else if (newCount >= 5) newRiskLevel = 'HIGH';
    else if (newCount >= 2) newRiskLevel = 'MEDIUM';

    return await prisma.zone.update({
        where: { id: zoneId },
        data: {
            incidentCount: { increment: 1 },
            riskLevel: newRiskLevel,
            lastIncidentAt: new Date()
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// SEED INITIAL DATA
// ═══════════════════════════════════════════════════════════════

export async function seedPatrimoineData(companyId: string) {
    // Check if data already exists
    const existing = await prisma.siteMap.count({ where: { companyId } });
    if (existing > 0) return { message: 'Data already seeded', count: existing };

    // Create default site map
    const siteMap = await prisma.siteMap.create({
        data: {
            name: 'Plan Site Principal',
            imageUrl: '/images/site-map-placeholder.jpg', // Placeholder, client will replace
            companyId,
            width: 1920,
            height: 1080
        }
    });

    // Create sample zones
    const zones = [
        { code: 'Z01', name: 'Zone Concassage', posX: 25, posY: 30, riskLevel: 'HIGH', incidentCount: 7 },
        { code: 'Z02', name: 'Atelier Mécanique', posX: 45, posY: 50, riskLevel: 'MEDIUM', incidentCount: 3 },
        { code: 'Z03', name: 'Zone Stockage', posX: 70, posY: 25, riskLevel: 'LOW', incidentCount: 1 },
        { code: 'Z04', name: 'Administration', posX: 15, posY: 70, riskLevel: 'LOW', incidentCount: 0 },
        { code: 'Z05', name: 'Parking Véhicules', posX: 80, posY: 65, riskLevel: 'LOW', incidentCount: 1 },
        { code: 'Z06', name: 'Zone Dynamitage', posX: 55, posY: 15, riskLevel: 'CRITICAL', incidentCount: 12 },
    ];

    for (const zone of zones) {
        await prisma.zone.create({
            data: {
                ...zone,
                siteMapId: siteMap.id,
                color: zone.riskLevel === 'CRITICAL' ? '#EF4444' :
                    zone.riskLevel === 'HIGH' ? '#F97316' :
                        zone.riskLevel === 'MEDIUM' ? '#EAB308' : '#22C55E'
            }
        });
    }

    return { message: 'Patrimoine data seeded', siteMapId: siteMap.id, zones: zones.length };
}
