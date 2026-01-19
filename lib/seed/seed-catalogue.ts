"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED TRAINING CATALOGUE - Mining & Metals Processing Industry
// TOTAL: 174 Modules (Onboarding:10, HSE:10, VME:70, Tech:60, IT:12, Dev:12)
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────
// ONBOARDING (10 courses) - Integration & Company Culture
// ─────────────────────────────────────────────────────────────
const ONBOARDING_MODULES = [
    { code: 'ONB-001', title: 'Intégration Dan Mining Corporation', durationHours: 8, validityMonths: 0 },
    { code: 'ONB-002', title: 'Culture Sécurité & Valeurs d\'Entreprise', durationHours: 4, validityMonths: 0 },
    { code: 'ONB-003', title: 'Règlement Intérieur & Code de Conduite', durationHours: 2, validityMonths: 0 },
    { code: 'ONB-004', title: 'Organisation & Structure Hiérarchique', durationHours: 2, validityMonths: 0 },
    { code: 'ONB-005', title: 'Visite du Site Industriel', durationHours: 4, validityMonths: 0 },
    { code: 'ONB-006', title: 'Système de Gestion Documentaire', durationHours: 2, validityMonths: 0 },
    { code: 'ONB-007', title: 'Procédures Administratives RH', durationHours: 2, validityMonths: 0 },
    { code: 'ONB-008', title: 'Sensibilisation Environnementale', durationHours: 4, validityMonths: 0 },
    { code: 'ONB-009', title: 'Introduction aux Processus Métier', durationHours: 4, validityMonths: 0 },
    { code: 'ONB-010', title: 'Évaluation & Validation de l\'Intégration', durationHours: 2, validityMonths: 0 },
];

// ─────────────────────────────────────────────────────────────
// HSE (10 courses) - Health, Safety & Environment
// ─────────────────────────────────────────────────────────────
const HSE_MODULES = [
    { code: 'HSE-001', title: 'Induction Sécurité Minière', durationHours: 8, validityMonths: 12 },
    { code: 'HSE-002', title: 'Travail en Hauteur (WAH)', durationHours: 8, validityMonths: 12 },
    { code: 'HSE-003', title: 'Espaces Confinés (Confined Space)', durationHours: 8, validityMonths: 12 },
    { code: 'HSE-004', title: 'Consignation/Déconsignation (LOTO)', durationHours: 8, validityMonths: 12 },
    { code: 'HSE-005', title: 'Permis de Travail (PTW)', durationHours: 4, validityMonths: 12 },
    { code: 'HSE-006', title: 'Premiers Secours & RCP', durationHours: 16, validityMonths: 24 },
    { code: 'HSE-007', title: 'Lutte Anti-Incendie', durationHours: 8, validityMonths: 12 },
    { code: 'HSE-008', title: 'Gestion des Produits Chimiques', durationHours: 4, validityMonths: 12 },
    { code: 'HSE-009', title: 'EPI - Équipements de Protection', durationHours: 4, validityMonths: 12 },
    { code: 'HSE-010', title: 'Analyse des Risques (JSA/HAZOP)', durationHours: 8, validityMonths: 24 },
];

// ─────────────────────────────────────────────────────────────
// VME (70 courses) - Véhicules, Machines & Équipements
// ─────────────────────────────────────────────────────────────
const VME_MODULES = [
    // Light Vehicles (10)
    { code: 'VME-L01', title: 'Conduite Véhicule Léger Site Minier', durationHours: 8, validityMonths: 24 },
    { code: 'VME-L02', title: 'Pickup 4x4 - Conduite Tout-Terrain', durationHours: 8, validityMonths: 24 },
    { code: 'VME-L03', title: 'Conduite Défensive', durationHours: 4, validityMonths: 12 },
    { code: 'VME-L04', title: 'Transit/Minibus Passagers', durationHours: 8, validityMonths: 24 },
    { code: 'VME-L05', title: 'Ambulance & Véhicule d\'Urgence', durationHours: 16, validityMonths: 24 },
    { code: 'VME-L06', title: 'Véhicule Citerne - Eau', durationHours: 8, validityMonths: 24 },
    { code: 'VME-L07', title: 'Véhicule Citerne - Carburant', durationHours: 16, validityMonths: 12 },
    { code: 'VME-L08', title: 'Véhicule Supervision', durationHours: 4, validityMonths: 24 },
    { code: 'VME-L09', title: 'UTV/Quad Site Minier', durationHours: 4, validityMonths: 24 },
    { code: 'VME-L10', title: 'Remorque Légère', durationHours: 4, validityMonths: 24 },

    // Heavy Trucks (15)
    { code: 'VME-T01', title: 'Camion Benne Articulé (ADT)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T02', title: 'Camion Benne Rigide (RDT)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T03', title: 'Tombeau Caterpillar 777', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T04', title: 'Tombeau Caterpillar 785', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T05', title: 'Tombeau Komatsu HD785', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T06', title: 'Camion Citerne Carburant 20T', durationHours: 24, validityMonths: 12 },
    { code: 'VME-T07', title: 'Camion Citerne Eau 30T', durationHours: 16, validityMonths: 24 },
    { code: 'VME-T08', title: 'Camion Plateau (Flat Bed)', durationHours: 16, validityMonths: 24 },
    { code: 'VME-T09', title: 'Semi-Remorque & Tracteur', durationHours: 24, validityMonths: 24 },
    { code: 'VME-T10', title: 'Camion Grue (Crane Truck)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-T11', title: 'Camion Multipurpose', durationHours: 16, validityMonths: 24 },
    { code: 'VME-T12', title: 'Lowboy - Transport Équipement Lourd', durationHours: 24, validityMonths: 24 },
    { code: 'VME-T13', title: 'Camion à Bras (Hooklift)', durationHours: 16, validityMonths: 24 },
    { code: 'VME-T14', title: 'Camion Pompe à Béton', durationHours: 24, validityMonths: 24 },
    { code: 'VME-T15', title: 'Camion Malaxeur (Mixer)', durationHours: 24, validityMonths: 24 },

    // Excavators & Loaders (15)
    { code: 'VME-E01', title: 'Pelle Hydraulique CAT 390', durationHours: 80, validityMonths: 24 },
    { code: 'VME-E02', title: 'Pelle Hydraulique Hitachi EX1200', durationHours: 80, validityMonths: 24 },
    { code: 'VME-E03', title: 'Pelle Hydraulique Komatsu PC2000', durationHours: 80, validityMonths: 24 },
    { code: 'VME-E04', title: 'Mini-Pelle (Mini Excavator)', durationHours: 24, validityMonths: 24 },
    { code: 'VME-E05', title: 'Chargeuse sur Pneus CAT 980', durationHours: 40, validityMonths: 24 },
    { code: 'VME-E06', title: 'Chargeuse sur Pneus CAT 992', durationHours: 40, validityMonths: 24 },
    { code: 'VME-E07', title: 'Chargeuse Komatsu WA900', durationHours: 40, validityMonths: 24 },
    { code: 'VME-E08', title: 'Chargeuse Compacte (Skid Steer)', durationHours: 16, validityMonths: 24 },
    { code: 'VME-E09', title: 'Backhoe Loader (Tractopelle)', durationHours: 24, validityMonths: 24 },
    { code: 'VME-E10', title: 'Dragline Excavator', durationHours: 120, validityMonths: 36 },
    { code: 'VME-E11', title: 'Rope Shovel (Pelle à Câbles)', durationHours: 120, validityMonths: 36 },
    { code: 'VME-E12', title: 'Long Reach Excavator', durationHours: 40, validityMonths: 24 },
    { code: 'VME-E13', title: 'Amphibious Excavator', durationHours: 40, validityMonths: 24 },
    { code: 'VME-E14', title: 'Telescopic Handler', durationHours: 24, validityMonths: 24 },
    { code: 'VME-E15', title: 'Wheel Loader Underground', durationHours: 40, validityMonths: 24 },

    // Dozers & Graders (10)
    { code: 'VME-D01', title: 'Bulldozer CAT D9', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D02', title: 'Bulldozer CAT D10', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D03', title: 'Bulldozer Komatsu D375', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D04', title: 'Motor Grader CAT 16M', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D05', title: 'Motor Grader Komatsu GD825', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D06', title: 'Wheel Dozer', durationHours: 24, validityMonths: 24 },
    { code: 'VME-D07', title: 'Crawler Dozer (Chenille)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D08', title: 'Scraper (Décapeuse)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-D09', title: 'Compacteur Vibrant', durationHours: 16, validityMonths: 24 },
    { code: 'VME-D10', title: 'Compacteur à Pneus', durationHours: 16, validityMonths: 24 },

    // Cranes & Lifting (10)
    { code: 'VME-C01', title: 'Grue Mobile Tout-Terrain', durationHours: 80, validityMonths: 24 },
    { code: 'VME-C02', title: 'Grue sur Chenilles', durationHours: 80, validityMonths: 24 },
    { code: 'VME-C03', title: 'Grue à Tour', durationHours: 80, validityMonths: 24 },
    { code: 'VME-C04', title: 'Grue Articulée (Boom Truck)', durationHours: 40, validityMonths: 24 },
    { code: 'VME-C05', title: 'Chariot Élévateur Frontal', durationHours: 16, validityMonths: 12 },
    { code: 'VME-C06', title: 'Chariot Élévateur Latéral', durationHours: 16, validityMonths: 12 },
    { code: 'VME-C07', title: 'Reach Stacker Container', durationHours: 40, validityMonths: 24 },
    { code: 'VME-C08', title: 'Nacelle Élévatrice (Aerial Platform)', durationHours: 16, validityMonths: 12 },
    { code: 'VME-C09', title: 'Palan & Pont Roulant', durationHours: 16, validityMonths: 12 },
    { code: 'VME-C10', title: 'Élingage & Signalisation Levage', durationHours: 8, validityMonths: 12 },

    // Drilling & Blasting (10)
    { code: 'VME-B01', title: 'Foreuse de Production (Blasthole)', durationHours: 80, validityMonths: 24 },
    { code: 'VME-B02', title: 'Foreuse Exploratoire', durationHours: 40, validityMonths: 24 },
    { code: 'VME-B03', title: 'Foreuse Hydraulique ROC', durationHours: 40, validityMonths: 24 },
    { code: 'VME-B04', title: 'Wagon Drill', durationHours: 40, validityMonths: 24 },
    { code: 'VME-B05', title: 'Jumbo de Forage Souterrain', durationHours: 80, validityMonths: 24 },
    { code: 'VME-B06', title: 'Chargement Explosifs ANFO', durationHours: 40, validityMonths: 12 },
    { code: 'VME-B07', title: 'Manipulation Détonateurs', durationHours: 24, validityMonths: 12 },
    { code: 'VME-B08', title: 'Sauterelle (Unité Mobile Mélange)', durationHours: 40, validityMonths: 12 },
    { code: 'VME-B09', title: 'Sécurité Tir de Mines', durationHours: 16, validityMonths: 12 },
    { code: 'VME-B10', title: 'Surveillance Post-Tir', durationHours: 8, validityMonths: 12 },
];

// ─────────────────────────────────────────────────────────────
// TECHNIQUE (60 courses) - Process & Technical Skills
// ─────────────────────────────────────────────────────────────
const TECHNIQUE_MODULES = [
    // Process Cobalt/RGA (20)
    { code: 'TEC-P01', title: 'Introduction Traitement Minerai Cobalt', durationHours: 16, validityMonths: 0 },
    { code: 'TEC-P02', title: 'Concassage & Broyage', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P03', title: 'Classification & Criblage', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-P04', title: 'Flottation - Principes & Opérations', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P05', title: 'Lixiviation Acide', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P06', title: 'Extraction par Solvant (SX)', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P07', title: 'Électrolyse & Electrowinning', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P08', title: 'Précipitation & Cristallisation', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P09', title: 'Filtration Industrielle', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P10', title: 'Séchage & Calcination', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P11', title: 'Gestion des Résidus Miniers', durationHours: 16, validityMonths: 24 },
    { code: 'TEC-P12', title: 'Traitement des Eaux de Process', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P13', title: 'Contrôle Qualité Produit Fini', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-P14', title: 'Optimisation Rendement Métallurgique', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-P15', title: 'Gestion Réactifs Chimiques', durationHours: 16, validityMonths: 24 },
    { code: 'TEC-P16', title: 'Opération Four Rotatif', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P17', title: 'Pyrométallurgie Avancée', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P18', title: 'Hydrométallurgie Avancée', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-P19', title: 'Échantillonnage & Préparation', durationHours: 16, validityMonths: 24 },
    { code: 'TEC-P20', title: 'Instrumentation Process', durationHours: 24, validityMonths: 36 },

    // Maintenance (20)
    { code: 'TEC-M01', title: 'Maintenance Préventive Systématique', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M02', title: 'Maintenance Conditionnelle', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M03', title: 'Analyse Vibratoire', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M04', title: 'Thermographie Industrielle', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M05', title: 'Alignement Laser', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-M06', title: 'Lubrification Industrielle', durationHours: 16, validityMonths: 24 },
    { code: 'TEC-M07', title: 'Hydraulique Industrielle', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M08', title: 'Pneumatique Industrielle', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M09', title: 'Mécanique Pompes Centrifuges', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M10', title: 'Mécanique Pompes Volumétriques', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M11', title: 'Roulements & Paliers', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-M12', title: 'Transmission par Courroies', durationHours: 8, validityMonths: 36 },
    { code: 'TEC-M13', title: 'Réducteurs & Engrenages', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-M14', title: 'Soudage MIG/MAG', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M15', title: 'Soudage TIG', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M16', title: 'Soudage à l\'Arc (SMAW)', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M17', title: 'Oxycoupage & Découpe Plasma', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-M18', title: 'Usinage Conventionnel', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-M19', title: 'Métrologie Industrielle', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-M20', title: 'GMAO - Gest. Maintenance Assistée', durationHours: 16, validityMonths: 0 },

    // Electrical & Instrumentation (20)
    { code: 'TEC-E01', title: 'Électricité Industrielle Niveau 1', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-E02', title: 'Électricité Industrielle Niveau 2', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-E03', title: 'Moteurs Électriques & Variateurs', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E04', title: 'Automates Programmables (PLC)', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-E05', title: 'Instrumentation - Capteurs', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E06', title: 'Régulation Industrielle', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E07', title: 'DCS - Système de Contrôle Distribué', durationHours: 40, validityMonths: 36 },
    { code: 'TEC-E08', title: 'SCADA & Supervision', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E09', title: 'Câblage & Raccordement', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E10', title: 'Haute Tension (HV)', durationHours: 40, validityMonths: 24 },
    { code: 'TEC-E11', title: 'Basse Tension (LV)', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E12', title: 'Transformateurs & Disjoncteurs', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E13', title: 'Groupes Électrogènes', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E14', title: 'Éclairage Industriel', durationHours: 8, validityMonths: 36 },
    { code: 'TEC-E15', title: 'Protection Électrique', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E16', title: 'Vannes & Actionneurs', durationHours: 16, validityMonths: 36 },
    { code: 'TEC-E17', title: 'Analyseurs en Ligne', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E18', title: 'Calibration Instruments', durationHours: 16, validityMonths: 24 },
    { code: 'TEC-E19', title: 'Réseaux Industriels (Profibus/Modbus)', durationHours: 24, validityMonths: 36 },
    { code: 'TEC-E20', title: 'Dépannage Électrique Méthodique', durationHours: 24, validityMonths: 36 },
];

// ─────────────────────────────────────────────────────────────
// INFORMATIQUE & ADMIN (12 courses)
// ─────────────────────────────────────────────────────────────
const COMPUTER_MODULES = [
    { code: 'INF-001', title: 'Microsoft Word - Bureautique', durationHours: 8, validityMonths: 0 },
    { code: 'INF-002', title: 'Microsoft Excel - Fondamentaux', durationHours: 16, validityMonths: 0 },
    { code: 'INF-003', title: 'Microsoft Excel - Avancé (Tableaux Croisés)', durationHours: 16, validityMonths: 0 },
    { code: 'INF-004', title: 'Microsoft PowerPoint', durationHours: 8, validityMonths: 0 },
    { code: 'INF-005', title: 'Outlook & Gestion Email', durationHours: 4, validityMonths: 0 },
    { code: 'INF-006', title: 'SAP - Module Utilisateur', durationHours: 24, validityMonths: 0 },
    { code: 'INF-007', title: 'ERP - Gestion des Stocks', durationHours: 16, validityMonths: 0 },
    { code: 'INF-008', title: 'Power BI - Visualisation Données', durationHours: 24, validityMonths: 0 },
    { code: 'INF-009', title: 'Cybersécurité Sensibilisation', durationHours: 4, validityMonths: 12 },
    { code: 'INF-010', title: 'Teams & Collaboration', durationHours: 4, validityMonths: 0 },
    { code: 'INF-011', title: 'Gestion Documentaire SharePoint', durationHours: 8, validityMonths: 0 },
    { code: 'INF-012', title: 'SafeEquip - Formation Utilisateur', durationHours: 8, validityMonths: 0 },
];

// ─────────────────────────────────────────────────────────────
// DEVELOPMENT (12 courses) - Leadership & Soft Skills
// ─────────────────────────────────────────────────────────────
const DEVELOPMENT_MODULES = [
    { code: 'DEV-001', title: 'Leadership & Management d\'Équipe', durationHours: 16, validityMonths: 0 },
    { code: 'DEV-002', title: 'Communication Efficace', durationHours: 8, validityMonths: 0 },
    { code: 'DEV-003', title: 'Gestion du Temps & Priorités', durationHours: 8, validityMonths: 0 },
    { code: 'DEV-004', title: 'Résolution de Problèmes (8D/PDCA)', durationHours: 16, validityMonths: 0 },
    { code: 'DEV-005', title: 'Conduite de Réunion', durationHours: 4, validityMonths: 0 },
    { code: 'DEV-006', title: 'Coaching & Mentorat', durationHours: 16, validityMonths: 0 },
    { code: 'DEV-007', title: 'Gestion des Conflits', durationHours: 8, validityMonths: 0 },
    { code: 'DEV-008', title: 'Culture Amélioration Continue', durationHours: 16, validityMonths: 0 },
    { code: 'DEV-009', title: 'Présentation & Prise de Parole', durationHours: 8, validityMonths: 0 },
    { code: 'DEV-010', title: 'Gestion de Projet (Basics)', durationHours: 24, validityMonths: 0 },
    { code: 'DEV-011', title: 'Négociation & Influence', durationHours: 8, validityMonths: 0 },
    { code: 'DEV-012', title: 'Développement Personnel', durationHours: 8, validityMonths: 0 },
];

// ═══════════════════════════════════════════════════════════════
// MAIN SEED FUNCTION
// ═══════════════════════════════════════════════════════════════

export async function seedTrainingCatalogue() {
    try {
        // Get all companies
        const companies = await prisma.company.findMany();
        const internalCompany = companies.find(c => c.type === 'INTERNAL') || companies[0];

        if (!internalCompany) {
            return { success: false, error: 'No internal company found. Run seed-entities first.' };
        }

        const allModules = [
            ...ONBOARDING_MODULES.map(m => ({ ...m, category: 'ONBOARDING' })),
            ...HSE_MODULES.map(m => ({ ...m, category: 'HSE' })),
            ...VME_MODULES.map(m => ({ ...m, category: 'VME' })),
            ...TECHNIQUE_MODULES.map(m => ({ ...m, category: 'TECHNICAL' })),
            ...COMPUTER_MODULES.map(m => ({ ...m, category: 'COMPUTER' })),
            ...DEVELOPMENT_MODULES.map(m => ({ ...m, category: 'DEVELOPMENT' })),
        ];

        let created = 0;
        let skipped = 0;

        console.log(`\n📚 Seeding Training Catalogue: ${allModules.length} modules...`);

        for (const module of allModules) {
            const existing = await prisma.trainingModule.findFirst({
                where: { code: module.code }
            });

            if (existing) {
                skipped++;
                continue;
            }

            await prisma.trainingModule.create({
                data: {
                    code: module.code,
                    title: module.title,
                    category: module.category,
                    durationHours: module.durationHours,
                    validityMonths: module.validityMonths,
                    maxCapacity: module.category === 'VME' ? 4 :
                        module.category === 'HSE' ? 15 :
                            module.category === 'ONBOARDING' ? 30 : 12,
                    description: `Formation ${module.title}`,
                }
            });
            created++;
        }

        console.log(`  ✅ Created ${created} modules, skipped ${skipped} existing`);

        return {
            success: true,
            message: `Created ${created} training modules (${skipped} skipped)`,
            created,
            skipped,
            total: allModules.length,
            breakdown: {
                ONBOARDING: ONBOARDING_MODULES.length,
                HSE: HSE_MODULES.length,
                VME: VME_MODULES.length,
                TECHNICAL: TECHNIQUE_MODULES.length,
                COMPUTER: COMPUTER_MODULES.length,
                DEVELOPMENT: DEVELOPMENT_MODULES.length
            }
        };
    } catch (error) {
        console.error('❌ Seed catalogue error:', error);
        return { success: false, error: String(error) };
    }
}
