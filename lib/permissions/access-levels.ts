/**
 * ACCESS LEVELS - Hiérarchie et Helpers
 * Système de niveaux d'accès pour autorisation multi-tenant
 */

import { AccessLevel } from '@prisma/client';

/**
 * Hiérarchie des niveaux d'accès (12 → 1, du plus haut au plus bas)
 */
export const ACCESS_LEVEL_HIERARCHY: Record<AccessLevel, number> = {
    LEVEL_1A: 12, // CEO / Directeur Général
    LEVEL_1B: 11, // Directeur de Site
    LEVEL_2A: 10, // Directeur Département
    LEVEL_2B: 9,  // Responsable Service
    LEVEL_3A: 8,  // Chef de Section
    LEVEL_3B: 7,  // Coordinateur
    LEVEL_4A: 6,  // Superviseur Senior
    LEVEL_4B: 5,  // Superviseur Junior
    LEVEL_5A: 4,  // Spécialiste/Endorser
    LEVEL_5B: 3,  // Technicien Senior
    LEVEL_6A: 2,  // Opérateur Qualifié
    LEVEL_6B: 1,  // Assistant/Stagiaire
};

/**
 * Labels français pour affichage UI
 */
export const ACCESS_LEVEL_LABELS: Record<AccessLevel, string> = {
    LEVEL_1A: 'Exécutif Stratégique',
    LEVEL_1B: 'Direction de Site',
    LEVEL_2A: 'Direction Département',
    LEVEL_2B: 'Responsable Service',
    LEVEL_3A: 'Chef de Section',
    LEVEL_3B: 'Coordinateur',
    LEVEL_4A: 'Superviseur Senior',
    LEVEL_4B: 'Superviseur Junior',
    LEVEL_5A: 'Spécialiste Technique',
    LEVEL_5B: 'Technicien Senior',
    LEVEL_6A: 'Opérateur Qualifié',
    LEVEL_6B: 'Assistant/Stagiaire',
};

/**
 * Descriptions détaillées par niveau
 */
export const ACCESS_LEVEL_DESCRIPTIONS: Record<AccessLevel, string> = {
    LEVEL_1A: 'Direction générale, accès complet à toutes les fonctionnalités',
    LEVEL_1B: 'Direction opérationnelle de site, gestion stratégique',
    LEVEL_2A: 'Gestion de département, validation budgétaire et RH',
    LEVEL_2B: 'Responsable de service, coordination multi-équipes',
    LEVEL_3A: 'Chef de section, planification et organisation',
    LEVEL_3B: 'Coordinateur opérationnel, liaison terrain-management',
    LEVEL_4A: 'Supervision terrain senior, validation handovers et incidents',
    LEVEL_4B: 'Supervision terrain, gestion quotidienne d\'équipe',
    LEVEL_5A: 'Spécialiste technique, endorsement et formations',
    LEVEL_5B: 'Technicien senior, support technique qualifié',
    LEVEL_6A: 'Opérateur qualifié, exécution des tâches opérationnelles',
    LEVEL_6B: 'Opérateur junior / stagiaire, exécution sous supervision',
};

/**
 * Catégories de niveaux pour regroupement UI
 */
export const ACCESS_LEVEL_CATEGORIES = {
    EXECUTIVE: ['LEVEL_1A', 'LEVEL_1B'] as AccessLevel[],
    MANAGEMENT: ['LEVEL_2A', 'LEVEL_2B'] as AccessLevel[],
    COORDINATION: ['LEVEL_3A', 'LEVEL_3B'] as AccessLevel[],
    SUPERVISION: ['LEVEL_4A', 'LEVEL_4B'] as AccessLevel[],
    TECHNICAL: ['LEVEL_5A', 'LEVEL_5B'] as AccessLevel[],
    OPERATIONAL: ['LEVEL_6A', 'LEVEL_6B'] as AccessLevel[],
};

/**
 * Obtenir le score hiérarchique d'un niveau (1-12)
 */
export function getAccessLevelNumber(level: AccessLevel): number {
    return ACCESS_LEVEL_HIERARCHY[level];
}

/**
 * Comparer deux niveaux d'accès
 * @returns Nombre positif si level1 > level2, négatif si level1 < level2, 0 si égaux
 */
export function compareAccessLevels(
    level1: AccessLevel,
    level2: AccessLevel
): number {
    return getAccessLevelNumber(level1) - getAccessLevelNumber(level2);
}

/**
 * Vérifier si un niveau peut approuver un autre niveau
 * @param approver Niveau de l'approbateur
 * @param target Niveau cible à approuver
 * @returns true si approver peut approuver target
 */
export function canApprove(
    approver: AccessLevel,
    target: AccessLevel
): boolean {
    return getAccessLevelNumber(approver) > getAccessLevelNumber(target);
}

/**
 * Vérifier si un niveau est au moins égal à un niveau minimum requis
 */
export function meetsMinimumLevel(
    userLevel: AccessLevel,
    minLevel: AccessLevel
): boolean {
    return getAccessLevelNumber(userLevel) >= getAccessLevelNumber(minLevel);
}

/**
 * Obtenir tous les niveaux inférieurs ou égaux à un niveau donné
 */
export function getLevelsAtOrBelow(level: AccessLevel): AccessLevel[] {
    const levelNumber = getAccessLevelNumber(level);
    return (Object.keys(ACCESS_LEVEL_HIERARCHY) as AccessLevel[]).filter(
        (l) => getAccessLevelNumber(l) <= levelNumber
    );
}

/**
 * Obtenir la catégorie d'un niveau
 */
export function getAccessLevelCategory(
    level: AccessLevel
): string | undefined {
    for (const [category, levels] of Object.entries(ACCESS_LEVEL_CATEGORIES)) {
        if (levels.includes(level)) {
            return category;
        }
    }
    return undefined;
}

/**
 * Trier niveaux par hiérarchie (descendant par défaut)
 */
export function sortLevelsByHierarchy(
    levels: AccessLevel[],
    ascending = false
): AccessLevel[] {
    return levels.sort((a, b) => {
        const diff = getAccessLevelNumber(b) - getAccessLevelNumber(a);
        return ascending ? -diff : diff;
    });
}
