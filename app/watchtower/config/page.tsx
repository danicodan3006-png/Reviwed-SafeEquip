'use client';

import { useState } from 'react';
import {
    Settings,
    DollarSign,
    CreditCard,
    Building2,
    Save,
    CheckCircle,
    RefreshCw,
    FileText,
    Smartphone,
    Banknote
} from 'lucide-react';

export default function WatchtowerConfigPage() {
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Pricing Config
    const [pricing, setPricing] = useState({
        priceAdmin: 840,
        priceManager: 600,
        priceInstructor: 240,
        priceDataclerc: 120,
        priceAgentMonth: 0.20,
        priceTraining: 250,
        priceDeployment: 10000,
    });

    // Company Info
    const [companyInfo, setCompanyInfo] = useState({
        companyName: 'SafeEquip Mining Solutions',
        logoUrl: '',
        headerText: 'Solutions HSE pour l\'industrie minière',
        footerText: '© 2026 SafeEquip - Tous droits réservés',
        termsConditions: 'Paiement à 30 jours. Licences valides pour 12 mois.',
        validityDays: 30,
    });

    // Bank Details
    const [bankDetails, setBankDetails] = useState({
        bankName: 'Equity Bank',
        accountNumber: '0001-0234567-89',
        swift: 'EQBLCDKI',
        iban: '',
        accountHolder: 'SafeEquip SARL',
    });

    // Mobile Money
    const [mobileMoney, setMobileMoney] = useState({
        mpesa: '+243 81 XXX XXXX',
        airtel: '+243 99 XXX XXXX',
        orange: '+243 84 XXX XXXX',
    });

    const handleSave = async () => {
        setSaving(true);
        // In production: save to database via server action
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="min-h-screen bg-slate-900 p-8">
            {/* Header */}
            <header className="mb-6 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-2xl shadow-lg">
                        <Settings className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Configuration</h1>
                        <p className="text-sm text-slate-400 font-bold">Paramètres globaux de cotation et facturation</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition disabled:opacity-50"
                >
                    {saving ? (
                        <><RefreshCw size={18} className="animate-spin" /> Sauvegarde...</>
                    ) : saved ? (
                        <><CheckCircle size={18} /> Sauvegardé!</>
                    ) : (
                        <><Save size={18} /> Sauvegarder Tout</>
                    )}
                </button>
            </header>

            {/* NAVIGATION TABS */}
            <nav className="mb-8 flex items-center gap-2 bg-slate-800 rounded-2xl p-2 border border-slate-700">
                <a href="/watchtower" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    📊 Dashboard
                </a>
                <a href="/watchtower/prospects" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    👥 Prospects
                </a>
                <a href="/watchtower/templates" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    ✉️ Templates Email
                </a>
                <a href="/watchtower/config" className="px-5 py-3 bg-amber-500 text-white rounded-xl font-bold text-sm">
                    ⚙️ Configuration
                </a>
            </nav>

            <div className="grid grid-cols-2 gap-6">
                {/* Pricing Grid */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700 bg-slate-700/50">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <DollarSign size={18} className="text-green-400" /> Grille Tarifaire
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Prix annuels des licences</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Admin Client ($/an)</label>
                                <input
                                    type="number"
                                    value={pricing.priceAdmin}
                                    onChange={(e) => setPricing({ ...pricing, priceAdmin: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Manager ($/an)</label>
                                <input
                                    type="number"
                                    value={pricing.priceManager}
                                    onChange={(e) => setPricing({ ...pricing, priceManager: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Instructeur ($/an)</label>
                                <input
                                    type="number"
                                    value={pricing.priceInstructor}
                                    onChange={(e) => setPricing({ ...pricing, priceInstructor: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Assistant-Admin ($/an)</label>
                                <input
                                    type="number"
                                    value={pricing.priceDataclerc}
                                    onChange={(e) => setPricing({ ...pricing, priceDataclerc: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Agent ($/mois)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={pricing.priceAgentMonth}
                                    onChange={(e) => setPricing({ ...pricing, priceAgentMonth: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Formation ($/pers)</label>
                                <input
                                    type="number"
                                    value={pricing.priceTraining}
                                    onChange={(e) => setPricing({ ...pricing, priceTraining: Number(e.target.value) })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Frais Déploiement ($)</label>
                            <input
                                type="number"
                                value={pricing.priceDeployment}
                                onChange={(e) => setPricing({ ...pricing, priceDeployment: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Company Info */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700 bg-slate-700/50">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <Building2 size={18} className="text-blue-400" /> Informations Société
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Apparaissent sur les cotations et factures</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Nom de la Société</label>
                            <input
                                type="text"
                                value={companyInfo.companyName}
                                onChange={(e) => setCompanyInfo({ ...companyInfo, companyName: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Slogan / En-tête</label>
                            <input
                                type="text"
                                value={companyInfo.headerText}
                                onChange={(e) => setCompanyInfo({ ...companyInfo, headerText: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Conditions Générales</label>
                            <textarea
                                value={companyInfo.termsConditions}
                                onChange={(e) => setCompanyInfo({ ...companyInfo, termsConditions: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Validité Devis (jours)</label>
                            <input
                                type="number"
                                value={companyInfo.validityDays}
                                onChange={(e) => setCompanyInfo({ ...companyInfo, validityDays: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Bank Details */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700 bg-slate-700/50">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <Banknote size={18} className="text-emerald-400" /> Coordonnées Bancaires
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Pour les virements</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Banque</label>
                                <input
                                    type="text"
                                    value={bankDetails.bankName}
                                    onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2">Titulaire</label>
                                <input
                                    type="text"
                                    value={bankDetails.accountHolder}
                                    onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Numéro de Compte</label>
                            <input
                                type="text"
                                value={bankDetails.accountNumber}
                                onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Code SWIFT</label>
                            <input
                                type="text"
                                value={bankDetails.swift}
                                onChange={(e) => setBankDetails({ ...bankDetails, swift: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Mobile Money */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700 bg-slate-700/50">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <Smartphone size={18} className="text-purple-400" /> Mobile Money
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Numéros pour paiements mobiles</p>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">M-Pesa</label>
                            <input
                                type="text"
                                value={mobileMoney.mpesa}
                                onChange={(e) => setMobileMoney({ ...mobileMoney, mpesa: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Airtel Money</label>
                            <input
                                type="text"
                                value={mobileMoney.airtel}
                                onChange={(e) => setMobileMoney({ ...mobileMoney, airtel: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2">Orange Money</label>
                            <input
                                type="text"
                                value={mobileMoney.orange}
                                onChange={(e) => setMobileMoney({ ...mobileMoney, orange: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
