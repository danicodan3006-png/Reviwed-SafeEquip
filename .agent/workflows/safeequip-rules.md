---
description: Règles métier SafeEquip - Consulter AVANT chaque modification
---

# 🎯 RÈGLES SAFEEQUIP - DOCTRINE OBLIGATOIRE

## 1. PHILOSOPHIE "COCKPIT"

### Principes Fondamentaux
- **Voir & Agir :** Chaque tableau de bord doit permettre une action immédiate (Valider, Bloquer, Alerter) sans changer de page.
- **Data-Driven :** Aucune donnée n'est orpheline. Chaque action a un impact financier ($) ou opérationnel (KPI).
- **Multi-Tenant Strict :** Les données de MMG (Client) et des Contractants (EPS, NB Mining) sont cloisonnées mais consolidées pour le Super Admin.

### Checklist Validation
- [ ] L'écran permet-il une action immédiate ?
- [ ] L'action a-t-elle un impact $ ou KPI visible ?
- [ ] Le cloisonnement multi-tenant est-il respecté ?

---

## 1B. 🏛️ PORTAIL HR - SOURCE UNIQUE DE VÉRITÉ (DOCTRINE INCONTOURNABLE)

> **RÈGLE D'OR :** Le Portail HR (Ressources Humaines) est le CŒUR de TOUTES les informations RH.
> AUCUNE page ne doit contenir de données fictives/hardcodées si l'information existe dans le Portail.

### Architecture Source Unique

| Onglet | Données Maîtres | Consommateurs |
|--------|-----------------|---------------|
| **ORGANISATION** | Société mère + Sous-traitants, liaison Contractor→Department | AssetForce, Training, HSE |
| **ORGANIGRAMME** | Chaîne de rapport N+1/N-1, alertes & notifications | Escalade 24h, Approbations |
| **CAPITAL HUMAIN** | Agents (matricule, fonction, team, status) | Pointage Digital, Handovers, Incidents |
| **CATALOGUE** | Modules formation, durée, coût, validité | Planning, Compétences, Permis |
| **RESOURCES** | Formateurs internes/externes, certifications | Sessions, Attestations |
| **POLICY ENGINE** | Règles auto-génération permis | Compétences, QR Codes |
| **PLAN DE VOL** | Budget formation, prévisions | Drift Alerts, Télescope |

### Règles Lookup Obligatoires

```typescript
// ❌ INTERDIT - Données fictives/hardcodées
const agents = ['Jean Dupont', 'Marie Kabila', 'Agent Alpha'];

// ✅ OBLIGATOIRE - Lookup depuis Portail HR
const agents = await getAgentsByTeam(teamId);
const agent = await lookupAgentByMatricule(matricule);
```

### Checklist Conformité Lookup
- [ ] Aucune liste d'agents fictive dans le code ?
- [ ] Tous les noms viennent de `lookupAgentByMatricule()` ou `getAgents()` ?
- [ ] Les formateurs utilisent `getTrainers()` ?
- [ ] Les modules utilisent `getTrainingModules()` ?
- [ ] L'organigramme utilise les relations `team.section.department` ?

### Cascade de Synchronisation

```
PORTAIL HR (Maître)
    │
    ├── AssetForce/TERRAIN → Pointage par getAgentsByTeam()
    ├── Training/Planning → Agents par getAgents(companyId)
    ├── HSE/Incidents → Reporter par lookupAgentByMatricule()
    └── Watchtower → Agrégation getHRStats()
```

---

## 2. MODULE ASSETFORCE (Matériel & Production)

### A. Configuration & Pilotage (Le Levier)

#### Objectifs Dynamiques (Targets)
- L'Admin peut modifier les "Cibles Journalières" sans toucher aux données historiques.
```
FORMULE PRESSION:
Score du Jour = (Réalisé / Nouvelle_Cible) × 100

EFFET: Si Cible ↑ → Score ↓ → Force équipe à augmenter l'effort
```

---

### B. Gestion des Consommables & Fraude (Anti-Theft)

#### Règle "Record & Alert" (Ne JAMAIS bloquer)
Si valeur saisie > Seuil Tolérance (+20% standard) :

| Étape | Action |
|-------|--------|
| 1. ENREGISTRER | Valeur sauvée telle quelle (Preuve) |
| 2. FLAGGER | Tag "SUSPICIOUS_HIGH" appliqué |
| 3. ALERTER | Notification immédiate → Sécurité + Manager |

> **Raison Métier :** Permettre analyse post-mortem et intervention immédiate sur soupçon de vol.

---

### C. Handover Synergique

#### Template Dynamique (Adaptatif par Équipe)
| Équipe | Champs Affichés |
|--------|-----------------|
| Extraction | Tonnage, Production |
| Maintenance | Disponibilité, MTBF |

#### Lien Géographique Obligatoire
- Chaque rapport DOIT être lié à un "Secteur" (Zone A, Fosse Nord)
- Permet traçage des failles de production par zone

---

### D. Calcul de Performance Équipe
```
Score = (Tonnage / Cible × 40%) + (Efficiency × 30%) - (Violations Safety × 20%)
```
- **Discipline :** Violation EPI ou Retard → Déduction immédiate du bonus d'équipe
- **Ticker Financier :** Chaque handover impacte le bandeau défilant

### Checklist Validation AssetForce
- [ ] Les cibles dynamiques sont-elles modifiables sans affecter l'historique ?
- [ ] Le système Record & Alert fonctionne-t-il (jamais de blocage) ?
- [ ] Le template de handover s'adapte-t-il à l'équipe ?
- [ ] Le lien géographique (Secteur) est-il obligatoire ?
- [ ] Le ticker financier est-il impacté par chaque handover ?

---

## 3. MODULE TRAINING & COMPETENCE (Le Cœur)

### Le "Policy Engine" (Moteur d'Automatisation)
Le système ne permet PAS l'attribution arbitraire de compétences. Règles strictes :

#### Liaison Formation-Permis
- Une formation (ex: HSE-IND) donne droit à un badge spécifique.

#### Triggers d'Activation
```
IF Score_Theorie >= 70% AND Score_Pratique >= 80%
THEN Status = "COMPETENT" AND Permit = "GENERATED"
```

#### Expiration & Recyclage (Alertes)
| Délai    | Niveau  | Action                                    |
|----------|---------|-------------------------------------------|
| J-90     | 🟡 Jaune | Planification requise                    |
| J-30     | 🟠 Orange| Critique                                  |
| J+1      | 🔴 Rouge | Accès Site Bloqué + Notification Chef    |

### Plan de Vol & Budget (Strategic Planning)
- **Dérive (Drift Alert) :** Comparaison temps réel `Budget Alloué` vs `Coût sessions planifiées`
- **Télescope :** Simulation impact financier recrutement (Coût Onboarding + Heures formation)

### Checklist Validation
- [ ] Le permis est-il généré automatiquement selon la formule ?
- [ ] Les alertes d'expiration sont-elles configurées (J-90/J-30/J+1) ?
- [ ] Le drift budget est-il calculé ?

---

## 4. MODULE HSE (SAFETY & ENVIRONMENT)

### A. Safety & Blocage

#### Blocking Rules
| Condition                          | Action                                    |
|------------------------------------|-------------------------------------------|
| Permis Critique expiré             | QR Code INVALIDE                          |
| Taux Conformité Zone < 60%         | Alerte "Master Caution"                   |
| Action non résolue > 24h           | Escalade Superviseur                      |

#### Validation Workflow (Zone Grise)
| Score       | Action                                      |
|-------------|---------------------------------------------|
| < 70%       | ❌ Échec Automatique                        |
| 70% - 80%   | ⚠️ Validation Superviseur Requise          |
| >= 80%      | ✅ Succès Automatique                       |

---

### B. Environment (Enviro-Guard) - NOUVEAU MODULE

#### 🌊 Gestion des Eaux (Acid Mine Drainage)
```
TRIGGER: IF pH_Rejet < 6.0 OR pH_Rejet > 9.0
ACTION: Alerte Critique "CONFIRMED POLLUTION RISK"
        + Notification Directeur HSE
        + Entrée Ticker Financier (Risque Amende)
```

#### 💨 Gestion Poussière (Dust Control)
```
TRIGGER: IF Niveau_Poussière > Seuil_Alert
ACTION: Génération Tâche "Arrosage Requis" → AssetForce
```

#### ⛽ Hydrocarbures (Spills)
```
CALCUL COÛT:
Total = (Litres_Déversés × $50_Nettoyage) + (Volume_Sol_Contaminé × $200_Traitement)

ACTION: Déduction du budget opérationnel du département responsable
        (Maintenance / Mining)
```

### Checklist Validation HSE
- [ ] Les permis expirés invalident-ils le QR Code ?
- [ ] L'alerte Master Caution se déclenche-t-elle sous 60% conformité ?
- [ ] Le workflow de validation N+1 est-il implémenté pour Zone Grise ?
- [ ] Les triggers Enviro-Guard (pH, poussière, spills) sont-ils configurés ?
- [ ] Les coûts environnementaux impactent-ils le budget département ?

---

## 🔒 UTILISATION

Avant CHAQUE modification proposée par l'utilisateur, vérifier :
1. Quel module est concerné ?
2. Quelles règles s'appliquent ?
3. L'implémentation respecte-t-elle la doctrine ?

Si une proposition viole une règle → Le signaler AVANT d'implémenter.
