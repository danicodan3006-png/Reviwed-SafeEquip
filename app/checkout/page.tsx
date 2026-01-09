"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    CreditCard, Lock, CheckCircle, AlertTriangle, ArrowLeft,
    Shield, Users, Crown, BarChart3, BookOpen, Loader2
} from 'lucide-react';

// Pricing Constants
const PRICING = {
    ADMIN: { monthly: 70, annual: 840 },
    MANAGER: { monthly: 50, annual: 600 },
    INSTRUCTOR: { monthly: 20, annual: 240 },
    AGENT_MONTHLY: 0.20,
    DEPLOYMENT: 10000
};

// Mock Payment Processing (simulates Stripe/PayPal)
const processPayment = async (method: 'stripe' | 'paypal', amount: number, details: any) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate success rate (90% success for demo)
    const success = Math.random() > 0.1;

    const transaction = {
        id: `txn_${Date.now()}`,
        method,
        amount,
        status: success ? 'success' : 'failed',
        timestamp: new Date().toISOString(),
        details,
        stripePaymentIntentId: method === 'stripe' ? `pi_${Date.now()}` : null,
        paypalOrderId: method === 'paypal' ? `PAYPAL-${Date.now()}` : null
    };

    // Save transaction to localStorage
    const transactions = JSON.parse(localStorage.getItem('safeequip_transactions') || '[]');
    transactions.push(transaction);
    localStorage.setItem('safeequip_transactions', JSON.stringify(transactions));

    return { success, transaction };
};

// Visa/Mastercard SVG Icons
const VisaIcon = () => (
    <svg viewBox="0 0 48 48" className="w-10 h-6">
        <rect fill="#1A1F71" width="48" height="48" rx="4" />
        <text x="24" y="30" fill="white" fontFamily="Arial" fontSize="14" fontWeight="bold" textAnchor="middle">VISA</text>
    </svg>
);

const MastercardIcon = () => (
    <svg viewBox="0 0 48 48" className="w-10 h-6">
        <rect fill="#000" width="48" height="48" rx="4" />
        <circle cx="19" cy="24" r="10" fill="#EB001B" />
        <circle cx="29" cy="24" r="10" fill="#F79E1B" />
        <path d="M24 16a10 10 0 010 16 10 10 0 010-16z" fill="#FF5F00" />
    </svg>
);

const PayPalIcon = () => (
    <svg viewBox="0 0 48 48" className="w-10 h-6">
        <rect fill="#003087" width="48" height="48" rx="4" />
        <text x="24" y="22" fill="white" fontFamily="Arial" fontSize="8" fontWeight="bold" textAnchor="middle">Pay</text>
        <text x="24" y="32" fill="#009CDE" fontFamily="Arial" fontSize="8" fontWeight="bold" textAnchor="middle">Pal</text>
    </svg>
);

export default function CheckoutPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal' | null>(null);
    const [processing, setProcessing] = useState(false);
    const [result, setResult] = useState<{ success: boolean; transaction: any } | null>(null);

    // Card form state
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvc, setCardCvc] = useState('');
    const [cardName, setCardName] = useState('');

    // Get order details from URL params or localStorage
    const [orderDetails, setOrderDetails] = useState({
        admins: 1,
        managers: 2,
        instructors: 3,
        agents: 100,
        includeDeployment: false,
        email: ''
    });

    useEffect(() => {
        // Try to load prospect data from localStorage
        const prospects = JSON.parse(localStorage.getItem('safeequip_prospects') || '[]');
        if (prospects.length > 0) {
            const latest = prospects[prospects.length - 1];
            setOrderDetails({
                admins: latest.admins || 1,
                managers: latest.managers || 2,
                instructors: latest.instructors || 3,
                agents: latest.agents || 100,
                includeDeployment: false,
                email: latest.email || ''
            });
        }
    }, []);

    // Calculate totals
    const licensesAnnual =
        (orderDetails.admins * PRICING.ADMIN.annual) +
        (orderDetails.managers * PRICING.MANAGER.annual) +
        (orderDetails.instructors * PRICING.INSTRUCTOR.annual);

    const agentsQuarterly = orderDetails.agents * PRICING.AGENT_MONTHLY * 3;
    const deploymentFee = orderDetails.includeDeployment ? PRICING.DEPLOYMENT : 0;
    const totalDueToday = licensesAnnual + deploymentFee;

    // Process payment
    const handlePayment = async () => {
        if (!paymentMethod) return;

        setProcessing(true);

        const paymentDetails = {
            ...orderDetails,
            licensesAnnual,
            agentsQuarterly,
            deploymentFee,
            totalDueToday,
            cardLast4: paymentMethod === 'stripe' ? cardNumber.slice(-4) : null
        };

        const result = await processPayment(paymentMethod, totalDueToday, paymentDetails);
        setResult(result);
        setProcessing(false);

        if (result.success) {
            // WEBHOOK SIMULATION: Add email to whitelist for registration
            const whitelist = JSON.parse(localStorage.getItem('safeequip_whitelist') || '[]');
            whitelist.push({
                email: orderDetails.email,
                status: 'authorized',
                authorizedAt: new Date().toISOString(),
                paymentMethod,
                transactionId: result.transaction.id
            });
            localStorage.setItem('safeequip_whitelist', JSON.stringify(whitelist));

            // Save subscription info
            const subscriptions = JSON.parse(localStorage.getItem('safeequip_subscriptions') || '[]');
            subscriptions.push({
                id: `sub_${Date.now()}`,
                ...orderDetails,
                transactionId: result.transaction.id,
                paymentMethod,
                status: 'active',
                nextBillingDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days
                createdAt: new Date().toISOString()
            });
            localStorage.setItem('safeequip_subscriptions', JSON.stringify(subscriptions));
        }
    };

    // Format card number with spaces
    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        for (let i = 0; i < match.length; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length ? parts.join(' ') : v;
    };

    // Format expiry date
    const formatExpiry = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return v.substring(0, 2) + '/' + v.substring(2, 4);
        }
        return v;
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 font-bold text-sm mb-6">
                        <ArrowLeft size={18} /> Retour
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-600 p-3 rounded-2xl">
                            <Shield className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800">Finaliser l'Abonnement</h1>
                            <p className="text-slate-500">Paiement sécurisé via Stripe ou PayPal</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-6 sticky top-8">
                            <h2 className="text-lg font-black text-slate-800 mb-6">Récapitulatif</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <Crown size={16} className="text-amber-500" />
                                        <span className="text-sm text-slate-600">{orderDetails.admins} Admin(s)</span>
                                    </div>
                                    <span className="font-bold text-slate-800">${(orderDetails.admins * PRICING.ADMIN.annual).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 size={16} className="text-blue-500" />
                                        <span className="text-sm text-slate-600">{orderDetails.managers} Manager(s)</span>
                                    </div>
                                    <span className="font-bold text-slate-800">${(orderDetails.managers * PRICING.MANAGER.annual).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <BookOpen size={16} className="text-green-500" />
                                        <span className="text-sm text-slate-600">{orderDetails.instructors} Instructeur(s)</span>
                                    </div>
                                    <span className="font-bold text-slate-800">${(orderDetails.instructors * PRICING.INSTRUCTOR.annual).toLocaleString()}</span>
                                </div>

                                <hr className="border-slate-100" />

                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <Users size={16} className="text-purple-500" />
                                        <span className="text-sm text-slate-600">{orderDetails.agents} Agents</span>
                                    </div>
                                    <span className="text-sm text-slate-400">${agentsQuarterly.toFixed(2)}/trim.</span>
                                </div>

                                {orderDetails.includeDeployment && (
                                    <>
                                        <hr className="border-slate-100" />
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-slate-600">Déploiement Premium</span>
                                            <span className="font-bold text-slate-800">${PRICING.DEPLOYMENT.toLocaleString()}</span>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4">
                                <div className="flex justify-between items-center">
                                    <span className="font-black text-slate-800">Total aujourd'hui</span>
                                    <span className="text-2xl font-black text-blue-600">${totalDueToday.toLocaleString()}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 mt-2">
                                    Licences annuelles + Prélèvement trimestriel agents (${agentsQuarterly.toFixed(2)}) automatisé
                                </p>
                            </div>

                            {/* Security badges */}
                            <div className="mt-6 flex items-center justify-center gap-4 text-slate-400">
                                <div className="flex items-center gap-1 text-[10px] font-bold">
                                    <Lock size={12} /> SSL 256-bit
                                </div>
                                <div className="flex items-center gap-1 text-[10px] font-bold">
                                    <Shield size={12} /> PCI DSS
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Form */}
                    <div className="lg:col-span-2">
                        {!result ? (
                            <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
                                <h2 className="text-xl font-black text-slate-800 mb-6">Choisir le mode de paiement</h2>

                                {/* Payment Method Selection */}
                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <button
                                        onClick={() => setPaymentMethod('stripe')}
                                        className={`p-6 rounded-2xl border-2 transition-all ${paymentMethod === 'stripe'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                    >
                                        <div className="flex items-center justify-center gap-3 mb-3">
                                            <VisaIcon />
                                            <MastercardIcon />
                                        </div>
                                        <p className="font-black text-slate-800">Payer par Carte</p>
                                        <p className="text-[10px] text-slate-400 mt-1">Visa, Mastercard, Amex</p>
                                    </button>

                                    <button
                                        onClick={() => setPaymentMethod('paypal')}
                                        className={`p-6 rounded-2xl border-2 transition-all ${paymentMethod === 'paypal'
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                    >
                                        <div className="flex items-center justify-center mb-3">
                                            <PayPalIcon />
                                        </div>
                                        <p className="font-black text-slate-800">PayPal</p>
                                        <p className="text-[10px] text-slate-400 mt-1">Compte ou carte via PayPal</p>
                                    </button>
                                </div>

                                {/* Stripe Card Form */}
                                {paymentMethod === 'stripe' && (
                                    <div className="space-y-6 mb-8">
                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                                Nom sur la carte
                                            </label>
                                            <input
                                                type="text"
                                                value={cardName}
                                                onChange={(e) => setCardName(e.target.value)}
                                                placeholder="Jean Dupont"
                                                className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                                Numéro de carte
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={cardNumber}
                                                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                                    placeholder="4242 4242 4242 4242"
                                                    maxLength={19}
                                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                                    Date d'expiration
                                                </label>
                                                <input
                                                    type="text"
                                                    value={cardExpiry}
                                                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                                                    placeholder="MM/YY"
                                                    maxLength={5}
                                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                                                    CVC
                                                </label>
                                                <input
                                                    type="text"
                                                    value={cardCvc}
                                                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                                    placeholder="123"
                                                    maxLength={4}
                                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* PayPal Info */}
                                {paymentMethod === 'paypal' && (
                                    <div className="bg-blue-50 rounded-2xl p-6 mb-8">
                                        <p className="text-sm text-blue-800 font-bold mb-2">Redirection PayPal</p>
                                        <p className="text-xs text-blue-600">
                                            Vous serez redirigé vers PayPal pour finaliser votre paiement en toute sécurité.
                                            Votre mode de paiement sera enregistré pour les factures automatiques trimestrielles.
                                        </p>
                                    </div>
                                )}

                                {/* Automatic Billing Notice */}
                                {paymentMethod && (
                                    <div className="bg-slate-50 rounded-2xl p-4 mb-8">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                                            Facturation Automatique
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            En validant, vous autorisez SafeEquip à prélever automatiquement les frais trimestriels
                                            de gestion Capital Humain (${orderDetails.agents} agents × $0.20/mois) via {paymentMethod === 'stripe' ? 'Stripe' : 'PayPal Vault'}.
                                        </p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    onClick={handlePayment}
                                    disabled={!paymentMethod || processing || (paymentMethod === 'stripe' && (!cardNumber || !cardExpiry || !cardCvc))}
                                    className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${paymentMethod && !processing
                                        ? 'bg-blue-600 text-white shadow-xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1'
                                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                        }`}
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="animate-spin" size={20} />
                                            Traitement en cours...
                                        </>
                                    ) : (
                                        <>
                                            <Lock size={20} />
                                            Payer ${totalDueToday.toLocaleString()} en toute sécurité
                                        </>
                                    )}
                                </button>

                                <p className="text-center text-[10px] text-slate-400 mt-4">
                                    Paiement sécurisé par {paymentMethod === 'stripe' ? 'Stripe' : paymentMethod === 'paypal' ? 'PayPal' : 'passerelle certifiée'}
                                </p>
                            </div>
                        ) : (
                            /* Result Screen */
                            <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-12 text-center">
                                {result.success ? (
                                    <>
                                        <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                                            <CheckCircle className="text-green-600" size={40} />
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-800 mb-2">Paiement Réussi !</h2>
                                        <p className="text-slate-500 mb-6">
                                            Transaction #{result.transaction.id.slice(0, 12)}...
                                        </p>

                                        <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left">
                                            <div className="space-y-3">
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-slate-600">Montant payé</span>
                                                    <span className="font-black text-slate-800">${totalDueToday.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-slate-600">Mode de paiement</span>
                                                    <span className="font-bold text-slate-800">{paymentMethod === 'stripe' ? 'Carte ****' + cardNumber.slice(-4) : 'PayPal'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-slate-600">Prochain prélèvement</span>
                                                    <span className="font-bold text-slate-800">Dans 90 jours (${agentsQuarterly.toFixed(2)})</span>
                                                </div>
                                            </div>
                                        </div>

                                        <Link
                                            href="/dashboard"
                                            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:bg-blue-700 transition"
                                        >
                                            Accéder à mon Dashboard
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                                            <AlertTriangle className="text-red-600" size={40} />
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-800 mb-2">Paiement Échoué</h2>
                                        <p className="text-slate-500 mb-6">
                                            Une erreur est survenue lors du traitement de votre paiement.
                                        </p>

                                        <button
                                            onClick={() => {
                                                setResult(null);
                                                setPaymentMethod(null);
                                            }}
                                            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-800 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:bg-slate-700 transition"
                                        >
                                            Réessayer
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
