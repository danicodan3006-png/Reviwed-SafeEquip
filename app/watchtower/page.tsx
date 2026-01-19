"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Eye, Building2, Users, DollarSign, Mail, ArrowRight,
    Shield, TrendingUp, Activity, AlertTriangle, Plus, Copy, Check,
    UserPlus, X, Lock, Unlock, Trash2, Crown, ChevronDown, ChevronUp, Link2, Send, Sparkles,
    Calendar, Bell, CreditCard, Receipt, AlertCircle, CheckCircle, Loader2
} from 'lucide-react';
import { getCompanies, getHRStats } from '@/lib/actions/hr';
import { getProspects } from '@/lib/actions/onboarding';

// Super Admin Email
const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';

// Pricing Constants (Annual Payments)
const PRICING = {
    ADMIN_CLIENT: { monthly: 70, annual: 840 },      // $70/mois × 12 = $840/an
    MANAGER: { monthly: 50, annual: 600 },           // $50/mois × 12 = $600/an
    HSE_TRAINER: { monthly: 20, annual: 240 },       // $20/mois × 12 = $240/an
    DATA_CLERK: { monthly: 10, annual: 120 },        // $10/mois × 12 = $120/an (NOUVEAU)
    TRAINING_FEE_PER_PERSON: 250,                    // Frais de formation initiale
    INSTALLATION_WARRANTY: 10000,                     // Garantie d'installation
    AGENT_RATE_MONTHLY: 0.20,                        // $0.20/agent/mois
    AGENT_RATE_ANNUAL: 2.40                          // $0.20 × 12 = $2.40/agent/an
};

// Données chargées depuis la DB - pas de fallback mock
const INITIAL_CLIENTS: any[] = [];

// Mock Email API (simule Resend/SMTP)
const sendVIPInvitationEmail = async (params: {
    to: string;
    companyName: string;
    inviteLink: string;
}) => {
    console.log('📧 Email VIP envoyé:', params);
    const invitations = JSON.parse(localStorage.getItem('safeequip_vip_invitations') || '[]');
    invitations.push({
        ...params,
        sentAt: new Date().toISOString(),
        status: 'sent'
    });
    localStorage.setItem('safeequip_vip_invitations', JSON.stringify(invitations));
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, messageId: `msg_${Date.now()}` };
};

// Calculate ACV (Annual Contract Value) for a client
// Includes: Admin + Manager + HSE/Trainer + DataClerk licenses + Training fees + Agent fees
const calculateACV = (client: any) => {
    const { usersByRole, initialTrainingPersons, agentsUsed } = client;

    // License fees (annual)
    const adminLicenses = (usersByRole?.admin || 0) * PRICING.ADMIN_CLIENT.annual;           // $840/an
    const managerLicenses = (usersByRole?.manager || 0) * PRICING.MANAGER.annual;            // $600/an
    const hseTrainerLicenses = (usersByRole?.hseTrainer || 0) * PRICING.HSE_TRAINER.annual;  // $240/an
    const dataClerkLicenses = (usersByRole?.dataClerk || 0) * PRICING.DATA_CLERK.annual;     // $120/an (10$/mois)

    // Training fees (one-time but counted in ACV)
    const trainingFees = (initialTrainingPersons || 0) * PRICING.TRAINING_FEE_PER_PERSON;    // $250/pers

    // Agent fees (annual: $0.20/mois × 12 = $2.40/an per agent)
    const agentFees = (agentsUsed || 0) * PRICING.AGENT_RATE_ANNUAL;                         // $2.40/agent/an

    const totalLicenses = adminLicenses + managerLicenses + hseTrainerLicenses + dataClerkLicenses;
    const total = totalLicenses + trainingFees + agentFees;

    return {
        adminLicenses,
        managerLicenses,
        hseTrainerLicenses,
        dataClerkLicenses,
        trainingFees,
        agentFees,
        totalLicenses,
        total
    };
};

// Check if renewal is coming up (within 30 days of anniversary)
const getRenewalStatus = (joinedDate: string) => {
    const joined = new Date(joinedDate);
    const today = new Date();
    const currentYear = today.getFullYear();

    // Next anniversary date
    let anniversary = new Date(joined);
    anniversary.setFullYear(currentYear);

    // If anniversary passed this year, use next year
    if (anniversary < today) {
        anniversary.setFullYear(currentYear + 1);
    }

    const daysUntilRenewal = Math.ceil((anniversary.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    return {
        anniversaryDate: anniversary.toISOString().split('T')[0],
        daysUntilRenewal,
        isUpcoming: daysUntilRenewal <= 30 && daysUntilRenewal > 0,
        isPast: daysUntilRenewal <= 0
    };
};

export default function WatchtowerPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [clients, setClients] = useState(INITIAL_CLIENTS);
    const [prospectsData, setProspectsData] = useState<any[]>([]);
    const [showFinancialDetails, setShowFinancialDetails] = useState<string | null>(null);

    // Modals
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showAdminsModal, setShowAdminsModal] = useState(false);
    const [showVIPModal, setShowVIPModal] = useState(false);
    const [selectedClient, setSelectedClient] = useState<any>(null);

    // Invite form
    const [newClient, setNewClient] = useState({
        name: '',
        contact: '',
        plan: 'Starter',
        allowedDomains: ''
    });
    const [generatedLink, setGeneratedLink] = useState('');
    const [linkCopied, setLinkCopied] = useState(false);

    // VIP Invitation
    const [vipEmail, setVipEmail] = useState('');
    const [vipSending, setVipSending] = useState(false);
    const [vipSent, setVipSent] = useState(false);
    const [vipGeneratedLink, setVipGeneratedLink] = useState('');

    // Admin management
    const [newAdminEmail, setNewAdminEmail] = useState('');

    // Vérifier l'accès Super Admin et charger données
    useEffect(() => {
        const loadData = async () => {
            // Check session
            const session = localStorage.getItem('safeequip_session');
            if (session) {
                const userData = JSON.parse(session);
                setUser(userData);
                setIsAuthorized(userData.email === SUPER_ADMIN_EMAIL);
            }

            // Load companies and prospects from DB
            try {
                const [companiesData, prospectsResult] = await Promise.all([
                    getCompanies(),
                    getProspects()
                ]);

                const hrStats = await getHRStats();

                // Store prospects data for financial sync
                if (prospectsResult.success && prospectsResult.prospects) {
                    setProspectsData(prospectsResult.prospects);
                    console.log('📊 Watchtower - Prospects chargés:', prospectsResult.prospects.length);
                }

                // Transform DB companies to Watchtower format
                // Now sync with prospect data if available
                const transformedClients = companiesData.map((company: any, idx: number) => {
                    // Find matching prospect for this company (if any)
                    const matchingProspect = prospectsResult.prospects?.find(
                        (p: any) => p.companyName === company.name || p.createdCompanyId === company.id
                    );

                    // Use prospect financial data if available, otherwise estimate
                    const hasProspectData = !!matchingProspect;

                    return {
                        id: company.id,
                        name: company.name,
                        contact: matchingProspect?.email || company.email || `contact@${company.name.toLowerCase().replace(/\s/g, '')}.com`,
                        plan: company._count?.agents > 200 ? 'Enterprise' : company._count?.agents > 50 ? 'Business' : 'Starter',
                        agentsUsed: matchingProspect?.agents || company._count?.agents || 0,
                        agentQuota: company._count?.agents > 200 ? 1000 : company._count?.agents > 50 ? 500 : 100,
                        monthlyRevenue: matchingProspect?.estimatedMonthly || (company._count?.agents > 200 ? 2500 : company._count?.agents > 50 ? 299 : 99),
                        status: 'active',
                        joinedDate: company.createdAt ? new Date(company.createdAt).toISOString().split('T')[0] : '2024-01-01',
                        allowedDomains: company.domain ? [company.domain] : [`${company.name.toLowerCase().replace(/\s/g, '')}.com`],
                        admins: [],
                        usersByRole: {
                            admin: matchingProspect?.admins || Math.ceil((company._count?.agents || 0) / 100),
                            manager: matchingProspect?.managers || Math.ceil((company._count?.agents || 0) / 50),
                            hseTrainer: matchingProspect?.instructors || Math.ceil((company._count?.agents || 0) / 30),
                            dataClerk: matchingProspect?.dataclercs || Math.ceil((company._count?.agents || 0) / 80)
                        },
                        warrantyStatus: idx === 0 ? 'collected' : 'pending',
                        warrantyAmount: matchingProspect?.deploymentFee || 10000,
                        initialTrainingPersons: Math.ceil((matchingProspect?.agents || company._count?.agents || 0) / 10),
                        // Store prospect financial data for reference
                        prospectFinancials: hasProspectData ? {
                            estimatedAnnual: matchingProspect.estimatedAnnual,
                            trainingFees: matchingProspect.trainingFees,
                            totalFirstYear: matchingProspect.totalFirstYear,
                            reference: matchingProspect.reference
                        } : null
                    };
                });

                if (transformedClients.length > 0) {
                    setClients(transformedClients);
                    console.log('📊 Watchtower - Companies chargées depuis DB:', transformedClients);
                } else {
                    console.log('⚠️ Watchtower - Aucune company trouvée, companiesData:', companiesData);
                }
            } catch (error) {
                console.error('Error loading companies:', error);
            }

            setIsLoading(false);
        };
        loadData();
    }, []);

    // Fonction pour switcher vers un client
    const infiltrateClient = (clientId: string) => {
        localStorage.setItem('safeequip_admin_override_company', clientId);
        window.location.href = '/dashboard';
    };

    // Générer un lien d'invitation unique
    const generateInviteLink = () => {
        if (!newClient.name || !newClient.contact) return;

        const token = btoa(JSON.stringify({
            companyName: newClient.name,
            contact: newClient.contact,
            plan: newClient.plan,
            domains: newClient.allowedDomains.split(',').map(d => d.trim()),
            createdAt: Date.now()
        }));

        const link = `${window.location.origin}/register?invite=${token}`;
        setGeneratedLink(link);

        const newId = `c${Date.now()}`;
        const newClientData = {
            id: newId,
            name: newClient.name,
            contact: newClient.contact,
            plan: newClient.plan,
            agentsUsed: 0,
            agentQuota: newClient.plan === 'Enterprise' ? 500 : newClient.plan === 'Business' ? 200 : 50,
            monthlyRevenue: newClient.plan === 'Enterprise' ? 2500 : newClient.plan === 'Business' ? 299 : 99,
            status: 'pending' as any,
            joinedDate: new Date().toISOString().split('T')[0],
            allowedDomains: newClient.allowedDomains.split(',').map(d => d.trim()),
            admins: [],
            usersByRole: { admin: 1, manager: 0, hseTrainer: 0, dataClerk: 0 },
            warrantyStatus: 'pending' as 'pending' | 'collected',
            warrantyAmount: 10000,
            initialTrainingPersons: 0
        };

        setClients([...clients, newClientData]);

        const whitelists = JSON.parse(localStorage.getItem('safeequip_domain_whitelists') || '{}');
        whitelists[newId] = newClientData.allowedDomains;
        localStorage.setItem('safeequip_domain_whitelists', JSON.stringify(whitelists));
    };

    // Générer un lien VIP Admin pour un client existant
    const generateVIPAdminLink = (client: any) => {
        const token = btoa(JSON.stringify({
            type: 'VIP_ADMIN',
            companyId: client.id,
            companyName: client.name,
            plan: client.plan,
            domains: client.allowedDomains,
            role: 'CLIENT_ADMIN',
            createdAt: Date.now(),
            expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
        }));

        return `${window.location.origin}/register?vip=${token}`;
    };

    // Envoyer invitation VIP
    const sendVIPInvitation = async () => {
        if (!selectedClient || !vipEmail) return;

        setVipSending(true);

        const link = generateVIPAdminLink(selectedClient);
        setVipGeneratedLink(link);

        try {
            await sendVIPInvitationEmail({
                to: vipEmail,
                companyName: selectedClient.name,
                inviteLink: link
            });

            setVipSent(true);
        } catch (error) {
            console.error('Erreur envoi email:', error);
        } finally {
            setVipSending(false);
        }
    };

    // Copier le lien
    const copyLink = (link: string) => {
        navigator.clipboard.writeText(link);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
    };

    // Ajouter un admin client
    const addClientAdmin = () => {
        if (!selectedClient || !newAdminEmail) return;

        const updatedClients = clients.map(c => {
            if (c.id === selectedClient.id) {
                return {
                    ...c,
                    admins: [...c.admins, {
                        id: `a${Date.now()}`,
                        name: newAdminEmail.split('@')[0],
                        email: newAdminEmail,
                        role: 'CLIENT_ADMIN'
                    }]
                };
            }
            return c;
        });

        setClients(updatedClients);
        setSelectedClient(updatedClients.find(c => c.id === selectedClient.id));
        setNewAdminEmail('');

        const clientAdmins = JSON.parse(localStorage.getItem('safeequip_client_admins') || '{}');
        clientAdmins[newAdminEmail] = selectedClient.id;
        localStorage.setItem('safeequip_client_admins', JSON.stringify(clientAdmins));
    };

    // Supprimer un admin
    const removeAdmin = (adminId: string) => {
        if (!selectedClient) return;

        const adminToRemove = selectedClient.admins.find((a: any) => a.id === adminId);

        const updatedClients = clients.map(c => {
            if (c.id === selectedClient.id) {
                return {
                    ...c,
                    admins: c.admins.filter((a: any) => a.id !== adminId)
                };
            }
            return c;
        });

        setClients(updatedClients);
        setSelectedClient(updatedClients.find(c => c.id === selectedClient.id));

        if (adminToRemove) {
            const clientAdmins = JSON.parse(localStorage.getItem('safeequip_client_admins') || '{}');
            delete clientAdmins[adminToRemove.email];
            localStorage.setItem('safeequip_client_admins', JSON.stringify(clientAdmins));
        }
    };

    // Toggle warranty status
    const toggleWarrantyStatus = (clientId: string) => {
        setClients(clients.map(c =>
            c.id === clientId
                ? { ...c, warrantyStatus: c.warrantyStatus === 'collected' ? 'pending' : 'collected' }
                : c
        ));
    };

    // State for delete confirmation
    const [deleteConfirmClient, setDeleteConfirmClient] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    // Delete Company - for testing purposes
    const deleteCompany = async (clientId: string) => {
        if (!clientId) return;
        setDeleting(true);

        try {
            const response = await fetch('/api/admin/delete-company', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ companyId: clientId }),
            });

            const result = await response.json();

            if (result.success) {
                // Remove from local state
                setClients(clients.filter(c => c.id !== clientId));
                setDeleteConfirmClient(null);
                console.log('✅ Entreprise supprimée:', clientId);
            } else {
                console.error('❌ Erreur suppression:', result.error);
                alert('Erreur: ' + (result.error || 'Impossible de supprimer'));
            }
        } catch (error) {
            console.error('❌ Erreur suppression:', error);
            alert('Erreur de connexion au serveur');
        } finally {
            setDeleting(false);
        }
    };

    // Calculer les KPIs
    const totalClients = clients.length;
    const totalAgents = clients.reduce((sum, c) => sum + c.agentsUsed, 0);
    const pendingWarranties = clients.filter(c => c.warrantyStatus === 'pending').length;
    const upcomingRenewals = clients.filter(c => getRenewalStatus(c.joinedDate).isUpcoming).length;

    // Prospects KPIs (synchronized with Prospects page)
    const pendingProspects = prospectsData.filter((p: any) =>
        ['PENDING_APPROVAL', 'QUOTATION_APPROVED', 'INVOICE_SENT', 'PAYMENT_SUBMITTED'].includes(p.status)
    );
    const activeProspects = prospectsData.filter((p: any) =>
        p.status === 'ACTIVE' || p.status === 'PAYMENT_CONFIRMED'
    );
    const prospectsPipelineValue = pendingProspects.reduce((sum: number, p: any) => sum + (p.totalFirstYear || 0), 0);

    // ═══════════════════════════════════════════════════════════════
    // COMPTABILITÉ RÉELLE - Basée sur les données des prospects
    // ═══════════════════════════════════════════════════════════════

    // 1. TOTAL ENCAISSÉ = Ce que les clients ont vraiment payé (totalFirstYear)
    const totalCollected = activeProspects.reduce((sum: number, p: any) => sum + (p.totalFirstYear || 0), 0);

    // 2. LICENCES ANNUELLES = Calculé depuis les licences réelles des prospects
    const totalLicensesFromProspects = activeProspects.reduce((sum: number, p: any) => {
        const admins = (p.admins || 0) * PRICING.ADMIN_CLIENT.annual;      // $840/admin
        const managers = (p.managers || 0) * PRICING.MANAGER.annual;       // $600/manager
        const instructors = (p.instructors || 0) * PRICING.HSE_TRAINER.annual; // $240/instructor
        const dataclerks = (p.dataclercs || 0) * PRICING.DATA_CLERK.annual;    // $120/dataclerk
        return sum + admins + managers + instructors + dataclerks;
    }, 0);

    // 3. FRAIS DE FORMATION = $250/personne (one-time mais encaissé)
    const totalTrainingFees = activeProspects.reduce((sum: number, p: any) => sum + (p.trainingFees || 0), 0);

    // 4. AGENTS ANNUEL = $2.40/agent/an
    const totalAgentFeesAnnual = totalAgents * PRICING.AGENT_RATE_ANNUAL;

    // 5. GARANTIES ENCAISSÉES
    const totalGuaranteesCollected = activeProspects.reduce((sum: number, p: any) => sum + (p.deploymentFee || 0), 0);

    // 6. COÛT ANNUEL RÉCURRENT = Licences + Agents (sans formation et garantie qui sont one-time)
    const annualRecurringCost = totalLicensesFromProspects + totalAgentFeesAnnual;

    // 7. SURPLUS/CRÉDIT = Total Encaissé - (Coût Annuel + Formation + Garantie)
    // Ce surplus peut couvrir les futurs renouvellements ou augmentations
    const totalOneTimeFees = totalTrainingFees + totalGuaranteesCollected;
    const surplusCredit = totalCollected - (annualRecurringCost + totalOneTimeFees);

    // Legacy variables (pour compatibilité avec le reste du code)
    const totalACV = totalLicensesFromProspects;
    const totalMRR = Math.round(totalLicensesFromProspects / 12);
    const prospectsActiveRevenue = totalCollected;
    const warrantyCollected = totalGuaranteesCollected;
    const warrantyPending = pendingWarranties * PRICING.INSTALLATION_WARRANTY;

    // Loading
    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-pulse text-slate-400 font-bold">Vérification...</div>
            </div>
        );
    }

    // Accès refusé
    if (!isAuthorized) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
                <div className="bg-white rounded-[32px] p-12 shadow-xl text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-2xl flex items-center justify-center">
                        <AlertTriangle className="text-red-500" size={40} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-800 mb-4">Accès Restreint</h1>
                    <p className="text-slate-500 mb-6">Cette page est réservée aux Super Administrateurs.</p>
                    <Link
                        href="/dashboard"
                        className="inline-block px-8 py-4 bg-slate-800 text-white rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-slate-700 transition"
                    >
                        Retour au Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            {/* HEADER */}
            <header className="mb-6 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-2xl shadow-lg">
                        <Eye className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Watchtower</h1>
                        <p className="text-sm text-slate-400 font-bold">Vue exhaustive • Super Admin Only</p>
                    </div>
                </div>
                <button
                    onClick={() => {
                        setNewClient({ name: '', contact: '', plan: 'Starter', allowedDomains: '' });
                        setGeneratedLink('');
                        setShowInviteModal(true);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                >
                    <Plus size={18} /> Inviter un Client
                </button>
            </header>

            {/* NAVIGATION TABS */}
            <nav className="mb-8 flex items-center gap-2 bg-white rounded-2xl p-2 shadow-sm border border-slate-100">
                <Link
                    href="/watchtower"
                    className="px-5 py-3 bg-amber-500 text-white rounded-xl font-bold text-sm"
                >
                    📊 Dashboard
                </Link>
                <Link
                    href="/watchtower/prospects"
                    className="px-5 py-3 text-slate-600 hover:bg-slate-100 rounded-xl font-bold text-sm transition"
                >
                    👥 Prospects Onboarding
                </Link>
                <Link
                    href="/watchtower/templates"
                    className="px-5 py-3 text-slate-600 hover:bg-slate-100 rounded-xl font-bold text-sm transition"
                >
                    ✉️ Templates Email
                </Link>
                <Link
                    href="/watchtower/config"
                    className="px-5 py-3 text-slate-600 hover:bg-slate-100 rounded-xl font-bold text-sm transition"
                >
                    ⚙️ Configuration
                </Link>
            </nav>

            {/* RENEWAL ALERTS */}
            {upcomingRenewals > 0 && (
                <section className="mb-6">
                    <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shrink-0">
                            <Bell className="text-white" size={20} />
                        </div>
                        <div className="flex-1">
                            <p className="font-black text-orange-800 text-sm">Alerte Renouvellement</p>
                            <p className="text-xs text-orange-600">{upcomingRenewals} client(s) avec renouvellement dans les 30 prochains jours</p>
                        </div>
                        <span className="text-[10px] font-black uppercase px-3 py-1 bg-orange-500 text-white rounded-full">
                            Action requise
                        </span>
                    </div>
                </section>
            )}

            {/* PROSPECTS PIPELINE SUMMARY - Synchronized with Prospects page */}
            {prospectsData.length > 0 && (
                <section className="mb-6">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                                    <Users className="text-white" size={20} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Pipeline Prospects</p>
                                    <p className="text-xs text-slate-500">Données synchronisées en temps réel</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-center">
                                    <p className="text-2xl font-black text-indigo-600">{pendingProspects.length}</p>
                                    <p className="text-[10px] text-slate-500 uppercase">En attente</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-black text-purple-600">${prospectsPipelineValue.toLocaleString()}</p>
                                    <p className="text-[10px] text-slate-500 uppercase">Pipeline Value</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-black text-green-600">${prospectsActiveRevenue.toLocaleString()}</p>
                                    <p className="text-[10px] text-slate-500 uppercase">Revenus Actifs</p>
                                </div>
                                <Link
                                    href="/watchtower/prospects"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition flex items-center gap-2"
                                >
                                    Voir Détails <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* FINANCIAL DASHBOARD - Comptabilité Réelle */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* REVENUS ENCAISSÉS */}
                <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-green-50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center">
                                <Receipt className="text-white" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">Revenus Encaissés</p>
                                <p className="text-xs text-slate-500">Paiements clients reçus</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Licences ACV</span>
                            <span className="text-lg font-black text-green-600">${totalLicensesFromProspects.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Frais Formation</span>
                            <span className="text-lg font-black text-purple-600">${totalTrainingFees.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Agents Annuel</span>
                            <span className="text-lg font-black text-blue-600">${totalAgentFeesAnnual.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-600">Garanties</span>
                            <span className="text-lg font-black text-amber-600">${totalGuaranteesCollected.toLocaleString()}</span>
                        </div>
                        <hr className="border-slate-200" />
                        <div className="flex justify-between items-center bg-green-50 -mx-6 px-6 py-3">
                            <span className="text-sm font-black text-slate-800">TOTAL ENCAISSÉ</span>
                            <span className="text-2xl font-black text-green-700">${totalCollected.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* COÛTS RÉCURRENTS vs ONE-TIME */}
                <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-blue-50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                                <Calendar className="text-white" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Analyse Récurrence</p>
                                <p className="text-xs text-slate-500">Annuel vs One-Time</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        {/* Récurrent */}
                        <div className="bg-blue-50 rounded-xl p-4">
                            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Coût Annuel Récurrent</p>
                            <p className="text-2xl font-black text-blue-700">${annualRecurringCost.toLocaleString()}</p>
                            <p className="text-[10px] text-slate-500 mt-1">Licences + Agents (renouvelé chaque année)</p>
                        </div>
                        {/* One-Time */}
                        <div className="bg-purple-50 rounded-xl p-4">
                            <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-2">Frais Uniques (One-Time)</p>
                            <p className="text-2xl font-black text-purple-700">${totalOneTimeFees.toLocaleString()}</p>
                            <p className="text-[10px] text-slate-500 mt-1">Formation + Garantie (payé une seule fois)</p>
                        </div>
                        {/* Agents détail */}
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-600">Agents actifs:</span>
                            <span className="font-bold text-slate-800">{totalAgents.toLocaleString()} × $2.40/an</span>
                        </div>
                    </div>
                </div>

                {/* SURPLUS / CRÉDIT */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[32px] shadow-xl text-white overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <DollarSign className="text-white" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Bilan Financier</p>
                                <p className="text-xs text-white/50">Vue consolidée</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/10 rounded-xl p-4 text-center">
                                <p className="text-3xl font-black">{totalClients}</p>
                                <p className="text-[10px] font-bold text-white/60 uppercase">Clients</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-4 text-center">
                                <p className="text-3xl font-black">{totalAgents.toLocaleString()}</p>
                                <p className="text-[10px] font-bold text-white/60 uppercase">Agents</p>
                            </div>
                        </div>
                        <hr className="border-white/10" />
                        {/* Surplus/Crédit */}
                        <div className={`rounded-xl p-4 ${surplusCredit >= 0 ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/70 mb-1">
                                {surplusCredit >= 0 ? 'Surplus / Crédit Futur' : 'Déficit'}
                            </p>
                            <p className={`text-3xl font-black ${surplusCredit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                ${Math.abs(surplusCredit).toLocaleString()}
                            </p>
                            <p className="text-[10px] text-white/50 mt-1">
                                {surplusCredit >= 0
                                    ? 'Disponible pour renouvellement ou upgrade'
                                    : 'Montant à recouvrer'}
                            </p>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-white/70">Garanties en attente</span>
                                <span className="font-bold text-yellow-400">${warrantyPending.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-white/70">Renouvellements {"<"}30j</span>
                                <span className="font-bold text-orange-400">{upcomingRenewals}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CLIENT MANAGEMENT TABLE WITH FINANCIAL DATA */}
            <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-slate-800">Gestion Financière Clients</h2>
                        <p className="text-sm text-slate-400 mt-1">Vue d'ensemble avec calcul ACV, provision trimestrielle et suivi garanties</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span> Encaissé
                            <span className="w-3 h-3 bg-yellow-500 rounded-full ml-2"></span> En attente
                        </div>
                        <Shield className="text-amber-500" size={18} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Société</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Licences</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ACV</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Provision Q</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Garantie</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Renouv.</th>
                                <th className="text-right px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client, idx) => {
                                const acv = calculateACV(client);
                                const renewal = getRenewalStatus(client.joinedDate);
                                const usagePercent = Math.round((client.agentsUsed / client.agentQuota) * 100);

                                return (
                                    <React.Fragment key={client.id}>
                                        <tr className={`border-b border-slate-50 hover:bg-slate-50/50 transition ${idx === clients.length - 1 ? 'border-none' : ''}`}>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm ${client.status === 'pending' ? 'bg-slate-400' : 'bg-gradient-to-br from-blue-500 to-indigo-600'}`}>
                                                        {client.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-800 flex items-center gap-2">
                                                            {client.name}
                                                            {client.status === 'pending' && (
                                                                <span className="text-[9px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-black uppercase">En attente</span>
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 font-bold">
                                                            {client.plan} • {client.agentsUsed}/{client.agentQuota} agents ({usagePercent}%)
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded">ADM</span>
                                                        <span className="text-xs font-bold text-slate-600">{client.usersByRole?.admin || 0} × $840</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">MGR</span>
                                                        <span className="text-xs font-bold text-slate-600">{client.usersByRole?.manager || 0} × $600</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded">HSE</span>
                                                        <span className="text-xs font-bold text-slate-600">{client.usersByRole?.hseTrainer || 0} × $240</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded">DATA</span>
                                                        <span className="text-xs font-bold text-slate-600">{client.usersByRole?.dataClerk || 0} × $120</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div>
                                                    <p className="text-xl font-black text-slate-800">${acv.total.toLocaleString()}</p>
                                                    <button
                                                        onClick={() => setShowFinancialDetails(showFinancialDetails === client.id ? null : client.id)}
                                                        className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                                    >
                                                        Détails {showFinancialDetails === client.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="bg-blue-50 rounded-xl p-3">
                                                    <p className="text-lg font-black text-blue-700">${(client.agentsUsed * PRICING.AGENT_RATE_MONTHLY * 3).toFixed(2)}</p>
                                                    <p className="text-[10px] text-slate-500">{client.agentsUsed} × $0.20 × 3</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <button
                                                    onClick={() => toggleWarrantyStatus(client.id)}
                                                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wide transition ${client.warrantyStatus === 'collected'
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                        }`}
                                                >
                                                    {client.warrantyStatus === 'collected' ? (
                                                        <><CheckCircle size={14} /> Encaissée</>
                                                    ) : (
                                                        <><AlertCircle size={14} /> En attente</>
                                                    )}
                                                </button>
                                                <p className="text-[10px] text-slate-400 mt-1 font-bold">${PRICING.INSTALLATION_WARRANTY.toLocaleString()}</p>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase ${renewal.isUpcoming
                                                    ? 'bg-orange-100 text-orange-700'
                                                    : 'bg-slate-100 text-slate-600'
                                                    }`}>
                                                    <Calendar size={14} />
                                                    {renewal.daysUntilRenewal} jours
                                                </div>
                                                <p className="text-[10px] text-slate-400 mt-1">{renewal.anniversaryDate}</p>
                                                {renewal.isUpcoming && (
                                                    <p className="text-[10px] font-black text-orange-600 mt-1">⚠ Préparer facturation</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedClient(client);
                                                            setVipEmail(client.contact);
                                                            setVipSent(false);
                                                            setVipGeneratedLink('');
                                                            setShowVIPModal(true);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:shadow-lg transition"
                                                        title="Envoyer Invitation VIP Admin"
                                                    >
                                                        <Sparkles size={12} /> VIP
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedClient(client);
                                                            setShowAdminsModal(true);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-200 transition"
                                                    >
                                                        <Crown size={12} /> {client.admins.length}
                                                    </button>
                                                    <button
                                                        onClick={() => infiltrateClient(client.id)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-700 transition"
                                                        title="Voir l'entreprise"
                                                    >
                                                        <Eye size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirmClient(client)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-100 text-red-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-200 transition"
                                                        title="Supprimer l'entreprise"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {/* Financial Details Row */}
                                        {showFinancialDetails === client.id && (
                                            <tr className="bg-slate-50">
                                                <td colSpan={7} className="px-6 py-4">
                                                    <div className="grid grid-cols-7 gap-3">
                                                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Admin Client</p>
                                                            <p className="text-lg font-black text-amber-600">${acv.adminLicenses.toLocaleString()}</p>
                                                            <p className="text-[10px] text-slate-400">{client.usersByRole?.admin || 0} × $840/an</p>
                                                        </div>
                                                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Managers</p>
                                                            <p className="text-lg font-black text-blue-600">${acv.managerLicenses.toLocaleString()}</p>
                                                            <p className="text-[10px] text-slate-400">{client.usersByRole?.manager || 0} × $600/an</p>
                                                        </div>
                                                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">HSE / Trainer</p>
                                                            <p className="text-lg font-black text-green-600">${acv.hseTrainerLicenses.toLocaleString()}</p>
                                                            <p className="text-[10px] text-slate-400">{client.usersByRole?.hseTrainer || 0} × $240/an</p>
                                                        </div>
                                                        <div className="bg-white rounded-xl p-4 border border-purple-200">
                                                            <p className="text-[10px] font-black text-purple-500 uppercase mb-1">DataClerk</p>
                                                            <p className="text-lg font-black text-purple-600">${acv.dataClerkLicenses.toLocaleString()}</p>
                                                            <p className="text-[10px] text-slate-400">{client.usersByRole?.dataClerk || 0} × $120/an</p>
                                                        </div>
                                                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Formation Init.</p>
                                                            <p className="text-lg font-black text-indigo-600">${acv.trainingFees.toLocaleString()}</p>
                                                            <p className="text-[10px] text-slate-400">{client.initialTrainingPersons || 0} × $250</p>
                                                        </div>
                                                        <div className="bg-white rounded-xl p-4 border border-cyan-200">
                                                            <p className="text-[10px] font-black text-cyan-500 uppercase mb-1">Agents (Annuel)</p>
                                                            <p className="text-lg font-black text-cyan-600">${acv.agentFees.toFixed(2)}</p>
                                                            <p className="text-[10px] text-slate-400">{client.agentsUsed} × $2.40/an</p>
                                                        </div>
                                                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 text-white">
                                                            <p className="text-[10px] font-black uppercase mb-1 text-white/70">Total ACV</p>
                                                            <p className="text-xl font-black">${acv.total.toLocaleString()}</p>
                                                            <p className="text-[10px] text-white/60">Valeur contrat annuel</p>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* PAYMENT TRANSACTIONS SECTION */}
            <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden mb-8">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-slate-800">Suivi des Paiements</h2>
                        <p className="text-sm text-slate-400 mt-1">Transactions Stripe & PayPal en temps réel</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span> Réussi
                            <span className="w-3 h-3 bg-yellow-500 rounded-full ml-2"></span> En attente
                            <span className="w-3 h-3 bg-red-500 rounded-full ml-2"></span> Échec
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction ID</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Méthode</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Montant</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const transactions = typeof window !== 'undefined'
                                    ? JSON.parse(localStorage.getItem('safeequip_transactions') || '[]')
                                    : [];

                                if (transactions.length === 0) {
                                    return (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                                <CreditCard className="mx-auto mb-3 text-slate-300" size={32} />
                                                <p className="font-bold">Aucune transaction</p>
                                                <p className="text-xs">Les paiements apparaîtront ici</p>
                                            </td>
                                        </tr>
                                    );
                                }

                                return transactions.slice(-10).reverse().map((txn: any) => (
                                    <tr key={txn.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                                        <td className="px-6 py-4">
                                            <code className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                                {txn.id.slice(0, 16)}...
                                            </code>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {new Date(txn.timestamp).toLocaleDateString('fr-FR', {
                                                day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase ${txn.method === 'stripe'
                                                ? 'bg-indigo-100 text-indigo-700'
                                                : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                {txn.method === 'stripe' ? (
                                                    <>
                                                        <CreditCard size={12} />
                                                        Stripe {txn.details?.cardLast4 && `****${txn.details.cardLast4}`}
                                                    </>
                                                ) : (
                                                    'PayPal'
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-lg font-black text-slate-800">
                                                ${txn.amount?.toLocaleString() || '0'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase ${txn.status === 'success'
                                                ? 'bg-green-100 text-green-700'
                                                : txn.status === 'pending'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-red-100 text-red-700'
                                                }`}>
                                                {txn.status === 'success' && <><CheckCircle size={14} /> Réussi via {txn.method === 'stripe' ? 'Stripe' : 'PayPal'}</>}
                                                {txn.status === 'pending' && <><AlertCircle size={14} /> En attente {txn.method === 'stripe' ? 'Stripe' : 'PayPal'}</>}
                                                {txn.status === 'failed' && <><AlertCircle size={14} /> Échec</>}
                                            </span>
                                        </td>
                                    </tr>
                                ));
                            })()}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* PROSPECTS SECTION */}
            <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden mb-8">
                <div className="px-8 py-6 border-b border-slate-100">
                    <h2 className="text-xl font-black text-slate-800">Demandes de Devis</h2>
                    <p className="text-sm text-slate-400 mt-1">Prospects depuis le simulateur de budget</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuration</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Estimation</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const prospects = typeof window !== 'undefined'
                                    ? JSON.parse(localStorage.getItem('safeequip_prospects') || '[]')
                                    : [];

                                if (prospects.length === 0) {
                                    return (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                                <Users className="mx-auto mb-3 text-slate-300" size={32} />
                                                <p className="font-bold">Aucune demande</p>
                                                <p className="text-xs">Les demandes de devis apparaîtront ici</p>
                                            </td>
                                        </tr>
                                    );
                                }

                                return prospects.slice(-10).reverse().map((prospect: any) => (
                                    <tr key={prospect.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                                        <td className="px-6 py-4 font-bold text-slate-800">{prospect.email}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded">{prospect.admins} ADM</span>
                                                <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{prospect.managers} MGR</span>
                                                <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded">{prospect.instructors} INS</span>
                                                <span className="text-[9px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded">{prospect.agents} AGT</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-black text-slate-800">${prospect.estimatedAnnual?.toLocaleString()}/an</p>
                                            <p className="text-[10px] text-slate-400">${prospect.estimatedMonthly?.toFixed(2)}/mois</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {new Date(prospect.createdAt).toLocaleDateString('fr-FR', {
                                                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                    </tr>
                                ));
                            })()}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* FOOTER NOTE */}
            <div className="mt-8 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Données confidentielles • Module Financier v2.0 • Passerelles Stripe & PayPal
                </p>
            </div>

            {/* --- MODAL: INVITER UN CLIENT --- */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                                    <UserPlus className="text-white" size={20} />
                                </div>
                                <h3 className="text-xl font-black text-slate-800">Inviter un Nouveau Client</h3>
                            </div>
                            <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            {!generatedLink ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom de la Société *</label>
                                        <input
                                            type="text"
                                            value={newClient.name}
                                            onChange={e => setNewClient({ ...newClient, name: e.target.value })}
                                            placeholder="ex: Gecamines SA"
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-amber-500"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Contact *</label>
                                        <input
                                            type="email"
                                            value={newClient.contact}
                                            onChange={e => setNewClient({ ...newClient, contact: e.target.value })}
                                            placeholder="ex: rh@gecamines.cd"
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-amber-500"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan</label>
                                        <div className="relative">
                                            <select
                                                value={newClient.plan}
                                                onChange={e => setNewClient({ ...newClient, plan: e.target.value })}
                                                className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                            >
                                                <option value="Starter">Starter ($99/mois - 50 agents)</option>
                                                <option value="Business">Business ($299/mois - 200 agents)</option>
                                                <option value="Enterprise">Enterprise ($2500/mois - 500 agents)</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <Lock size={12} className="inline mr-1" />
                                            Domaines Autorisés (Whitelist)
                                        </label>
                                        <input
                                            type="text"
                                            value={newClient.allowedDomains}
                                            onChange={e => setNewClient({ ...newClient, allowedDomains: e.target.value })}
                                            placeholder="ex: gecamines.cd, gec.com (séparés par virgule)"
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-amber-500"
                                        />
                                        <p className="text-[10px] text-slate-400">Seuls les emails de ces domaines pourront s'inscrire</p>
                                    </div>

                                    <button
                                        onClick={generateInviteLink}
                                        disabled={!newClient.name || !newClient.contact || !newClient.allowedDomains}
                                        className={`w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${newClient.name && newClient.contact && newClient.allowedDomains
                                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-xl hover:-translate-y-1'
                                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                            }`}
                                    >
                                        <Link2 size={16} /> Générer le Lien d'Invitation
                                    </button>
                                </>
                            ) : (
                                <div className="text-center space-y-6">
                                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-2xl flex items-center justify-center">
                                        <Check className="text-green-600" size={32} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-slate-800 mb-2">Lien Généré avec Succès!</h4>
                                        <p className="text-sm text-slate-400">Partagez ce lien sécurisé avec votre client</p>
                                    </div>

                                    <div className="bg-slate-50 rounded-2xl p-4">
                                        <p className="text-xs text-slate-600 font-mono break-all mb-3">{generatedLink}</p>
                                        <button
                                            onClick={() => copyLink(generatedLink)}
                                            className={`w-full py-3 rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${linkCopied
                                                ? 'bg-green-600 text-white'
                                                : 'bg-slate-800 text-white hover:bg-slate-700'
                                                }`}
                                        >
                                            {linkCopied ? <><Check size={14} /> Copié!</> : <><Copy size={14} /> Copier le Lien</>}
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => setShowInviteModal(false)}
                                        className="text-sm font-bold text-slate-500 hover:text-slate-700"
                                    >
                                        Fermer
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL: INVITATION VIP ADMIN --- */}
            {showVIPModal && selectedClient && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                    <Sparkles className="text-white" size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black">Invitation VIP Admin</h3>
                                    <p className="text-[10px] text-white/70 font-bold uppercase tracking-widest">{selectedClient.name}</p>
                                </div>
                            </div>
                            <button onClick={() => setShowVIPModal(false)} className="text-white/70 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            {!vipSent ? (
                                <>
                                    <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
                                        <p className="text-sm text-purple-800 font-bold mb-2">Accès Privilégié SafeEquip</p>
                                        <p className="text-xs text-purple-600">
                                            Le destinataire recevra un lien sécurisé pour créer son compte administrateur.
                                            Son rôle sera automatiquement défini comme <strong>CLIENT_ADMIN</strong>.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email du Destinataire</label>
                                        <input
                                            type="email"
                                            value={vipEmail}
                                            onChange={e => setVipEmail(e.target.value)}
                                            placeholder={`ex: admin@${selectedClient.allowedDomains[0]}`}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                    </div>

                                    <button
                                        onClick={sendVIPInvitation}
                                        disabled={!vipEmail || vipSending}
                                        className={`w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${vipEmail && !vipSending
                                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl hover:-translate-y-1'
                                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                            }`}
                                    >
                                        {vipSending ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                Envoi en cours...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={16} /> Envoyer Invitation VIP
                                            </>
                                        )}
                                    </button>
                                </>
                            ) : (
                                <div className="text-center space-y-6">
                                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-2xl flex items-center justify-center">
                                        <Check className="text-green-600" size={32} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-slate-800 mb-2">Invitation Envoyée!</h4>
                                        <p className="text-sm text-slate-400">
                                            Email envoyé à <strong>{vipEmail}</strong>
                                        </p>
                                    </div>

                                    <div className="bg-slate-50 rounded-2xl p-4">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Lien Généré (Backup)</p>
                                        <p className="text-xs text-slate-600 font-mono break-all mb-3">{vipGeneratedLink}</p>
                                        <button
                                            onClick={() => copyLink(vipGeneratedLink)}
                                            className={`w-full py-3 rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${linkCopied
                                                ? 'bg-green-600 text-white'
                                                : 'bg-slate-800 text-white hover:bg-slate-700'
                                                }`}
                                        >
                                            {linkCopied ? <><Check size={14} /> Copié!</> : <><Copy size={14} /> Copier le Lien</>}
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => setShowVIPModal(false)}
                                        className="text-sm font-bold text-slate-500 hover:text-slate-700"
                                    >
                                        Fermer
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL: GESTION ADMINS CLIENT --- */}
            {showAdminsModal && selectedClient && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black">
                                    {selectedClient.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-slate-800">{selectedClient.name}</h3>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Utilisateurs Privilégiés</p>
                                </div>
                            </div>
                            <button onClick={() => setShowAdminsModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="space-y-3">
                                {selectedClient.admins.length === 0 ? (
                                    <div className="text-center py-8 bg-slate-50 rounded-2xl">
                                        <Crown className="mx-auto text-slate-300 mb-3" size={32} />
                                        <p className="text-sm text-slate-400 font-bold">Aucun administrateur désigné</p>
                                        <button
                                            onClick={() => {
                                                setShowAdminsModal(false);
                                                setVipEmail(selectedClient.contact);
                                                setVipSent(false);
                                                setVipGeneratedLink('');
                                                setShowVIPModal(true);
                                            }}
                                            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-purple-600 hover:text-purple-700"
                                        >
                                            <Sparkles size={14} /> Envoyer une invitation VIP
                                        </button>
                                    </div>
                                ) : (
                                    selectedClient.admins.map((admin: any) => (
                                        <div key={admin.id} className="flex items-center justify-between bg-slate-50 rounded-2xl p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white font-black text-sm">
                                                    {admin.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-800 text-sm">{admin.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold">{admin.email}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] font-black text-amber-600 bg-amber-100 px-2 py-1 rounded-full uppercase">
                                                    Admin Client
                                                </span>
                                                <button
                                                    onClick={() => removeAdmin(admin.id)}
                                                    className="text-slate-400 hover:text-red-500 transition"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="border-t border-slate-100 pt-6">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                    Ajouter un Administrateur Manuellement
                                </label>
                                <div className="flex gap-3">
                                    <input
                                        type="email"
                                        value={newAdminEmail}
                                        onChange={e => setNewAdminEmail(e.target.value)}
                                        placeholder={`ex: admin@${selectedClient.allowedDomains[0] || 'exemple.com'}`}
                                        className="flex-1 px-5 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        onClick={addClientAdmin}
                                        disabled={!newAdminEmail}
                                        className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all ${newAdminEmail
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                            }`}
                                    >
                                        <Plus size={14} /> Ajouter
                                    </button>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-2">
                                    <Lock size={10} className="inline mr-1" />
                                    Cet utilisateur pourra gérer les agents et planifier les formations, mais pas accéder à la Watchtower
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteConfirmClient && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 fade-in duration-300">
                        <div className="text-center mb-6">
                            <div className="w-20 h-20 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Trash2 className="text-red-500" size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 mb-2">Supprimer l'entreprise ?</h2>
                            <p className="text-slate-500 text-sm">
                                Vous êtes sur le point de supprimer <span className="font-black text-red-600">{deleteConfirmClient.name}</span> et toutes ses données.
                            </p>
                        </div>

                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                                <div>
                                    <p className="text-sm font-bold text-red-800 mb-1">Action irréversible !</p>
                                    <p className="text-xs text-red-600">
                                        Cette action supprimera définitivement :
                                    </p>
                                    <ul className="text-xs text-red-600 mt-2 space-y-1 list-disc list-inside">
                                        <li>Tous les agents et utilisateurs</li>
                                        <li>Toutes les sessions de formation</li>
                                        <li>Tous les incidents et équipements VME</li>
                                        <li>Toutes les données de l'entreprise</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirmClient(null)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-200 transition"
                                disabled={deleting}
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => deleteCompany(deleteConfirmClient.id)}
                                disabled={deleting}
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-sm hover:bg-red-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {deleting ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Suppression...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={18} />
                                        Supprimer
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
