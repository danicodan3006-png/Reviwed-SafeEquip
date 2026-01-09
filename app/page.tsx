"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { Shield, BookOpen, Users, BarChart3, CheckCircle, ArrowRight, Zap, ShieldCheck, AlertTriangle, Target, Quote, Crown, Sparkles, Info, Calculator, Send } from 'lucide-react';

export default function LandingPage() {
  return (
    <>
      {/* NoIndex - Empêcher l'indexation par les moteurs de recherche */}
      <Head>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="googlebot" content="noindex, nofollow" />
      </Head>

      <div className="min-h-screen bg-white font-sans">
        {/* HEADER / NAVIGATION */}
        <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-slate-100 z-50">
          <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Shield className="text-white" size={24} />
              </div>
              <span className="text-xl font-black text-slate-800 tracking-tight">SafeEquip</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Fonctionnalités</a>
              <a href="#innovation" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Innovation</a>
              <a href="#solutions" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Solutions</a>
              <a
                href="#pricing"
                className="text-[10px] font-black text-slate-600 uppercase tracking-widest hover:text-blue-600 transition border border-slate-200 px-4 py-2 rounded-xl hover:border-blue-300"
              >
                Tarifs
              </a>
              <Link href="/login" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all">
                Connexion
              </Link>
            </nav>
          </div>
        </header>

        {/* HERO SECTION */}
        <section className="pt-32 pb-20 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-6">
                  <Zap size={14} /> Plateforme SaaS
                </div>
                <h1 className="text-5xl lg:text-6xl font-black text-slate-800 leading-tight mb-6">
                  Gestion de Formation Minière de <span className="text-blue-600">Précision</span>
                </h1>
                <p className="text-lg text-slate-500 leading-relaxed mb-8 max-w-lg">
                  Planifiez, suivez et certifiez vos formations HSE et opérationnelles.
                  Minimisez les risques, maximisez la conformité.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a href="#pricing" className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl shadow-blue-200 hover:bg-blue-700 hover:shadow-2xl transition-all">
                    Demander un accès <ArrowRight size={18} />
                  </a>
                  <a href="#features" className="inline-flex items-center gap-2 px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-slate-200 transition-all">
                    Découvrir
                  </a>
                </div>
              </div>
              <div className="relative">
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-[40px] p-8 shadow-2xl">
                  <div className="bg-white rounded-[32px] p-6 shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="bg-green-500 w-3 h-3 rounded-full"></div>
                      <span className="text-xs font-bold text-slate-400 uppercase">Dashboard en temps réel</span>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-slate-50 rounded-2xl p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-slate-500">Conformité HSE</span>
                          <span className="text-lg font-black text-green-600">94%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: '94%' }}></div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 rounded-2xl p-4 text-center">
                          <p className="text-2xl font-black text-blue-600">247</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Agents formés</p>
                        </div>
                        <div className="bg-orange-50 rounded-2xl p-4 text-center">
                          <p className="text-2xl font-black text-orange-600">12</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Sessions actives</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-20 px-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-slate-800 mb-4">Fonctionnalités Clés</h2>
              <p className="text-slate-500 max-w-xl mx-auto">Une suite complète pour gérer la formation et la conformité de vos équipes minières.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                icon={BookOpen}
                title="Catalogue Intelligent"
                description="Gérez vos modules HSE, High Risk et techniques avec suivi de validité automatique."
                color="blue"
              />
              <FeatureCard
                icon={Users}
                title="Capital Humain"
                description="Base centralisée des agents, matricules, contrats et certifications."
                color="green"
              />
              <FeatureCard
                icon={BarChart3}
                title="Rapports & Analytics"
                description="Tableaux de bord temps réel, KPIs de conformité et exports personnalisés."
                color="purple"
              />
            </div>
          </div>
        </section>

        {/* INNOVATION SECTION - Formation Ciblée & Pilotage HSE */}
        <section id="innovation" className="py-24 px-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left: Content */}
              <div>
                <div className="inline-flex items-center gap-2 bg-green-500/20 text-green-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-6">
                  <ShieldCheck size={14} /> Innovation 2026
                </div>
                <h2 className="text-4xl lg:text-5xl font-black text-white leading-tight mb-6">
                  Formation Ciblée &<br />
                  <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Pilotage HSE</span>
                </h2>
                <p className="text-lg text-slate-400 leading-relaxed mb-6">
                  SafeEquip révolutionne la gestion de la formation en passant d'une approche <span className="text-white font-bold">générique</span> à une approche <span className="text-green-400 font-bold">réactive</span> basée sur les incidents réels rapportés sur site.
                </p>

                {/* Efficacity Argument */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-4 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                      <AlertTriangle className="text-red-400" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm mb-1">Identification des Risques</p>
                      <p className="text-slate-400 text-sm">La Heatmap identifie automatiquement les zones critiques où se concentrent les incidents.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
                      <Target className="text-blue-400" size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm mb-1">Formation Ciblée</p>
                      <p className="text-slate-400 text-sm">Le module Planning déclenche automatiquement des recyclages pour les équipes concernées.</p>
                    </div>
                  </div>
                </div>

                {/* CTA Button */}
                <Link
                  href="/register"
                  className="inline-flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-600/30 hover:bg-blue-500 hover:shadow-2xl hover:-translate-y-1 transition-all w-full md:w-auto justify-center"
                >
                  <ShieldCheck size={20} />
                  Découvrir la Gestion Préventive
                  <ArrowRight size={18} />
                </Link>
              </div>

              {/* Right: Simplified Heatmap Visual */}
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-[48px] blur-3xl"></div>
                <div className="relative bg-white rounded-[32px] p-8 shadow-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                        <ShieldCheck className="text-white" size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-800">Matrice de Risque</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sévérité × Probabilité</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-1 rounded-full uppercase">Live</span>
                  </div>

                  {/* Simplified 5x5 Heatmap Grid */}
                  <div className="mb-6">
                    <div className="flex gap-1 mb-1">
                      <div className="w-6 flex items-center justify-end pr-1">
                        <span className="text-[8px] font-black text-slate-400">5</span>
                      </div>
                      <div className="flex-1 h-10 bg-yellow-200 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-orange-300 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-red-400 rounded-lg flex items-center justify-center">
                        <span className="text-white font-black text-sm">2</span>
                      </div>
                      <div className="flex-1 h-10 bg-red-500 rounded-lg flex items-center justify-center animate-pulse">
                        <span className="text-white font-black text-sm">!</span>
                      </div>
                      <div className="flex-1 h-10 bg-red-600 rounded-lg"></div>
                    </div>
                    <div className="flex gap-1 mb-1">
                      <div className="w-6 flex items-center justify-end pr-1">
                        <span className="text-[8px] font-black text-slate-400">4</span>
                      </div>
                      <div className="flex-1 h-10 bg-yellow-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-orange-200 rounded-lg flex items-center justify-center">
                        <span className="text-orange-700 font-black text-sm">1</span>
                      </div>
                      <div className="flex-1 h-10 bg-orange-300 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-red-400 rounded-lg flex items-center justify-center">
                        <span className="text-white font-black text-sm">3</span>
                      </div>
                      <div className="flex-1 h-10 bg-red-500 rounded-lg"></div>
                    </div>
                    <div className="flex gap-1 mb-1">
                      <div className="w-6 flex items-center justify-end pr-1">
                        <span className="text-[8px] font-black text-slate-400">3</span>
                      </div>
                      <div className="flex-1 h-10 bg-green-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-yellow-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-yellow-200 rounded-lg flex items-center justify-center">
                        <span className="text-yellow-700 font-black text-sm">2</span>
                      </div>
                      <div className="flex-1 h-10 bg-orange-300 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-orange-400 rounded-lg"></div>
                    </div>
                    <div className="flex gap-1 mb-1">
                      <div className="w-6 flex items-center justify-end pr-1">
                        <span className="text-[8px] font-black text-slate-400">2</span>
                      </div>
                      <div className="flex-1 h-10 bg-green-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                        <span className="text-green-700 font-black text-sm">4</span>
                      </div>
                      <div className="flex-1 h-10 bg-yellow-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-yellow-200 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-orange-200 rounded-lg"></div>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-6 flex items-center justify-end pr-1">
                        <span className="text-[8px] font-black text-slate-400">1</span>
                      </div>
                      <div className="flex-1 h-10 bg-green-50 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-green-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-green-200 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-yellow-100 rounded-lg"></div>
                      <div className="flex-1 h-10 bg-yellow-200 rounded-lg"></div>
                    </div>
                    {/* X-Axis Labels */}
                    <div className="flex gap-1 mt-2">
                      <div className="w-6"></div>
                      <div className="flex-1 text-center text-[8px] font-black text-slate-400">1</div>
                      <div className="flex-1 text-center text-[8px] font-black text-slate-400">2</div>
                      <div className="flex-1 text-center text-[8px] font-black text-slate-400">3</div>
                      <div className="flex-1 text-center text-[8px] font-black text-slate-400">4</div>
                      <div className="flex-1 text-center text-[8px] font-black text-slate-400">5</div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center justify-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-500 mb-6">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-200 rounded"></span> Faible</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-300 rounded"></span> Modéré</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-400 rounded"></span> Élevé</span>
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded"></span> Critique</span>
                  </div>

                  {/* Alert Callout */}
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center shrink-0 animate-pulse">
                      <AlertTriangle className="text-white" size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-red-700">Zone Critique Détectée</p>
                      <p className="text-[10px] text-red-500">3 incidents non résolus → Recyclage planifié automatiquement</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonial */}
            <div className="mt-20 max-w-4xl mx-auto">
              <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 md:p-12 relative">
                <Quote className="absolute top-6 left-6 text-green-500/30" size={48} />
                <div className="text-center">
                  <p className="text-xl md:text-2xl text-white font-bold leading-relaxed mb-8 relative z-10">
                    "Depuis l'implémentation de la Heatmap SafeEquip, nos incidents en zone de maintenance ont chuté de <span className="text-green-400 font-black">30%</span> grâce aux recyclages ciblés."
                  </p>
                  <div className="flex items-center justify-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-black text-lg">
                      JK
                    </div>
                    <div className="text-left">
                      <p className="font-black text-white">Jean-Pierre Kabongo</p>
                      <p className="text-sm text-slate-400">Responsable HSE, MMG Kinsevere</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLUTIONS SECTION */}
        <section id="solutions" className="py-20 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-[40px] p-12 text-center">
              <div className="flex justify-center gap-8 mb-8 flex-wrap">
                <div className="flex items-center gap-2 text-white/70">
                  <CheckCircle size={20} className="text-green-400" />
                  <span className="font-bold">ISO 45001</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <CheckCircle size={20} className="text-green-400" />
                  <span className="font-bold">MSHA Compliant</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <CheckCircle size={20} className="text-green-400" />
                  <span className="font-bold">Audit Ready</span>
                </div>
              </div>
              <h3 className="text-3xl font-black text-white mb-4">Prêt à transformer votre gestion de formation ?</h3>
              <p className="text-white/60 mb-8 max-w-lg mx-auto">Rejoignez les entreprises minières qui font confiance à SafeEquip pour leur conformité HSE.</p>
              <Link href="/register" className="inline-flex items-center gap-2 px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:bg-blue-700 transition-all">
                Créer un compte gratuit <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* PRICING SECTION - License per Profile */}
        <section id="pricing" className="py-24 px-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-6">
                <Zap size={14} /> Tarification Transparente
              </div>
              <h2 className="text-4xl font-black text-slate-800 mb-4">Licences Annuelles par Profil</h2>
              <p className="text-slate-500 max-w-xl mx-auto">Un modèle simple et prévisible. Payez uniquement pour les profils dont vous avez besoin.</p>
            </div>

            {/* License Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-12">
              {/* ADMIN License */}
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Crown className="text-amber-600" size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">Licence ADMIN</h3>
                <div className="mb-4">
                  <span className="text-4xl font-black text-slate-800">$840</span>
                  <span className="text-slate-400 text-sm">/an</span>
                </div>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                  Idéal pour le contrôle Master Data & accès sécurisés. Gestion des utilisateurs et configuration système.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Accès Master Data complet
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Gestion des utilisateurs
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Configuration sécurité
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Rapports & exports
                  </li>
                </ul>
                <p className="text-[10px] text-slate-400 font-bold">$70/mois facturé annuellement</p>
              </div>

              {/* MANAGER License - Featured */}
              <div className="bg-blue-600 rounded-[32px] p-8 shadow-2xl shadow-blue-200 scale-105 text-white">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                    <BarChart3 className="text-white" size={28} />
                  </div>
                  <span className="text-[10px] font-black uppercase bg-white/20 px-3 py-1 rounded-full">Populaire</span>
                </div>
                <h3 className="text-xl font-black mb-2">Licence MANAGER</h3>
                <div className="mb-4">
                  <span className="text-4xl font-black">$600</span>
                  <span className="text-white/70 text-sm">/an</span>
                </div>
                <p className="text-white/80 text-sm mb-6 leading-relaxed">
                  Idéal pour le pilotage via Cockpit HSE & Matrice. Suivi des KPIs et tableaux de bord.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle size={16} className="text-white" /> Dashboard & KPIs temps réel
                  </li>
                  <li className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle size={16} className="text-white" /> Coach HSE & Heatmap
                  </li>
                  <li className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle size={16} className="text-white" /> Matrice des compétences
                  </li>
                  <li className="flex items-center gap-2 text-sm text-white/90">
                    <CheckCircle size={16} className="text-white" /> Gestion incidents
                  </li>
                </ul>
                <p className="text-[10px] text-white/60 font-bold">$50/mois facturé annuellement</p>
              </div>

              {/* INSTRUCTOR License */}
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="text-green-600" size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">Licence INSTRUCTEUR</h3>
                <div className="mb-4">
                  <span className="text-4xl font-black text-slate-800">$240</span>
                  <span className="text-slate-400 text-sm">/an</span>
                </div>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                  Idéal pour le Registre d'appel & Planning terrain. Formation et évaluation des agents.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Registre d'appel digital
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Planning des sessions
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Évaluation & notation
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Suivi terrain
                  </li>
                </ul>
                <p className="text-[10px] text-slate-400 font-bold">$20/mois facturé annuellement</p>
              </div>
            </div>

            {/* Capital Humain Usage Fee */}
            <div className="max-w-3xl mx-auto mb-16">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
                <p className="text-sm text-slate-600">
                  <span className="font-black text-slate-800">Frais de gestion Capital Humain :</span>{' '}
                  <span className="text-blue-600 font-bold">$0,20 / agent / mois</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Facturation trimestrielle selon effectif actif. Couvre le stockage sécurisé, les certifications et le suivi de validité.
                </p>
              </div>
            </div>

            {/* BUDGET SIMULATOR WIDGET */}
            <BudgetSimulator />
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[40px] p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div>
                    <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-4">
                      <Sparkles size={14} /> Mise en Route Premium
                    </div>
                    <h3 className="text-3xl font-black mb-4">Déploiement Clé-en-Main</h3>
                    <p className="text-white/60 max-w-md mb-6">
                      Notre équipe d'experts vous accompagne dans la mise en place complète de SafeEquip pour votre organisation.
                    </p>
                    <ul className="space-y-3 mb-6">
                      <li className="flex items-center gap-3 text-white/80">
                        <CheckCircle size={18} className="text-green-400" />
                        <span>Installation & configuration complète</span>
                      </li>
                      <li className="flex items-center gap-3 text-white/80">
                        <CheckCircle size={18} className="text-green-400" />
                        <span>Garantie de service 12 mois</span>
                      </li>
                      <li className="flex items-center gap-3 text-white/80">
                        <CheckCircle size={18} className="text-green-400" />
                        <span>Formation initiale (+$250/personne)</span>
                      </li>
                      <li className="flex items-center gap-3 text-white/80">
                        <CheckCircle size={18} className="text-green-400" />
                        <span>Migration données existantes</span>
                      </li>
                      <li className="flex items-center gap-3 text-white/80">
                        <CheckCircle size={18} className="text-green-400" />
                        <span>Support prioritaire dédié</span>
                      </li>
                    </ul>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-white/60 text-sm mb-2">À partir de</p>
                    <p className="text-5xl font-black mb-2">$10,000</p>
                    <p className="text-white/40 text-sm mb-6">Paiement unique</p>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                    >
                      Demander un Devis <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Deployment Section */}
            <div className="max-w-4xl mx-auto mt-16">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[40px] p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-full blur-3xl"></div>
                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div>
                      <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-4">
                        <Sparkles size={14} /> Mise en Route Premium
                      </div>
                      <h3 className="text-3xl font-black mb-4">Déploiement Clé-en-Main</h3>
                      <p className="text-white/60 max-w-md mb-6">
                        Notre équipe d'experts vous accompagne dans la mise en place complète de SafeEquip pour votre organisation.
                      </p>
                      <ul className="space-y-3 mb-6">
                        <li className="flex items-center gap-3 text-white/80">
                          <CheckCircle size={18} className="text-green-400" />
                          <span>Installation & configuration complète</span>
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                          <CheckCircle size={18} className="text-green-400" />
                          <span>Garantie de service 12 mois</span>
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                          <CheckCircle size={18} className="text-green-400" />
                          <span>Formation initiale (+$250/personne)</span>
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                          <CheckCircle size={18} className="text-green-400" />
                          <span>Migration données existantes</span>
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                          <CheckCircle size={18} className="text-green-400" />
                          <span>Support prioritaire dédié</span>
                        </li>
                      </ul>
                    </div>
                    <div className="text-center md:text-right">
                      <p className="text-white/60 text-sm mb-2">À partir de</p>
                      <p className="text-5xl font-black mb-2">$10,000</p>
                      <p className="text-white/40 text-sm mb-6">Paiement unique</p>
                      <Link
                        href="/register"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                      >
                        Demander un Devis <ArrowRight size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-12 px-8 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Shield className="text-white" size={20} />
              </div>
              <span className="font-black">SafeEquip</span>
            </div>
            <p className="text-slate-400 text-sm">© 2026 SafeEquip. Tous droits réservés.</p>
            <div className="flex gap-6 text-sm text-slate-400">
              <a href="#" className="hover:text-white transition">Confidentialité</a>
              <a href="#" className="hover:text-white transition">Conditions</a>
              <a href="#" className="hover:text-white transition">Contact</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

// --- COMPOSANTS ---

const FeatureCard = ({ icon: Icon, title, description, color }: any) => {
  const colors: any = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
  };
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group">
      <div className={`w-14 h-14 rounded-2xl ${colors[color]} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
        <Icon size={28} />
      </div>
      <h3 className="text-xl font-black text-slate-800 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
};

const PricingCard = ({ title, price, features, featured }: any) => (
  <div className={`rounded-[32px] p-8 ${featured ? 'bg-blue-600 text-white shadow-2xl shadow-blue-200 scale-105' : 'bg-white border border-slate-200'}`}>
    <h3 className={`text-lg font-black mb-2 ${featured ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
    <div className="mb-6">
      <span className={`text-4xl font-black ${featured ? 'text-white' : 'text-slate-800'}`}>{price === 'Sur devis' ? '' : '$'}{price}</span>
      {price !== 'Sur devis' && <span className={`text-sm ${featured ? 'text-white/70' : 'text-slate-400'}`}>/mois</span>}
    </div>
    <ul className="space-y-3 mb-8">
      {features.map((f: string, i: number) => (
        <li key={i} className={`flex items-center gap-2 text-sm ${featured ? 'text-white/90' : 'text-slate-600'}`}>
          <CheckCircle size={16} className={featured ? 'text-white' : 'text-green-500'} /> {f}
        </li>
      ))}
    </ul>
    <Link href="/register" className={`block text-center py-3 rounded-xl font-black text-sm uppercase ${featured ? 'bg-white text-blue-600 hover:bg-slate-100' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'} transition`}>
      Choisir
    </Link>
  </div>
);

// BUDGET SIMULATOR WIDGET
const BudgetSimulator = () => {
  const [admins, setAdmins] = useState(1);
  const [managers, setManagers] = useState(2);
  const [instructors, setInstructors] = useState(3);
  const [agents, setAgents] = useState(100);
  const [showTooltip, setShowTooltip] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');

  // Pricing
  const ADMIN_ANNUAL = 840;
  const MANAGER_ANNUAL = 600;
  const INSTRUCTOR_ANNUAL = 240;
  const AGENT_MONTHLY = 0.20;

  const monthlyLicenses = (admins * ADMIN_ANNUAL / 12) + (managers * MANAGER_ANNUAL / 12) + (instructors * INSTRUCTOR_ANNUAL / 12);
  const monthlyAgents = agents * AGENT_MONTHLY;
  const totalMonthly = monthlyLicenses + monthlyAgents;
  const totalAnnual = (admins * ADMIN_ANNUAL) + (managers * MANAGER_ANNUAL) + (instructors * INSTRUCTOR_ANNUAL) + (agents * AGENT_MONTHLY * 12);

  // Circular Progress Component
  const CircularProgress = ({ value, max, label, color }: { value: number; max: number; label: string; color: string }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} stroke="#e2e8f0" strokeWidth="8" fill="none" />
            <circle
              cx="50" cy="50" r={radius}
              stroke={color}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-black text-slate-800">{value}</span>
          </div>
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{label}</span>
      </div>
    );
  };

  // Submit Prospect to Watchtower
  const submitProspect = () => {
    if (!email) return;

    const prospects = JSON.parse(localStorage.getItem('safeequip_prospects') || '[]');
    prospects.push({
      id: `prospect_${Date.now()}`,
      email,
      admins,
      managers,
      instructors,
      agents,
      estimatedMonthly: totalMonthly,
      estimatedAnnual: totalAnnual,
      createdAt: new Date().toISOString(),
      status: 'new'
    });
    localStorage.setItem('safeequip_prospects', JSON.stringify(prospects));
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto mb-16">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[40px] p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl"></div>

        <div className="relative z-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-4">
              <Calculator size={14} /> Simulateur de Budget
            </div>
            <h3 className="text-3xl font-black mb-2">Estimez Votre Investissement</h3>
            <p className="text-white/70 max-w-lg mx-auto">Ajustez les curseurs pour obtenir une estimation instantanée de votre budget mensuel et annuel.</p>
          </div>

          {/* Circular Gauges */}
          <div className="flex justify-center gap-8 mb-10">
            <CircularProgress value={admins} max={10} label="Admins" color="#fbbf24" />
            <CircularProgress value={managers} max={20} label="Managers" color="#3b82f6" />
            <CircularProgress value={instructors} max={30} label="Instructeurs" color="#22c55e" />
            <CircularProgress value={Math.round(agents / 10)} max={100} label="×10 Agents" color="#a855f7" />
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Admin Slider */}
            <div className="bg-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold flex items-center gap-2">
                  <Crown size={16} className="text-amber-400" /> Admins
                </span>
                <span className="text-lg font-black">{admins} × $70/m</span>
              </div>
              <input
                type="range" min="1" max="10" value={admins}
                onChange={(e) => setAdmins(Number(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>

            {/* Manager Slider */}
            <div className="bg-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold flex items-center gap-2">
                  <BarChart3 size={16} className="text-blue-300" /> Managers
                </span>
                <span className="text-lg font-black">{managers} × $50/m</span>
              </div>
              <input
                type="range" min="0" max="20" value={managers}
                onChange={(e) => setManagers(Number(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>

            {/* Instructor Slider */}
            <div className="bg-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold flex items-center gap-2">
                  <BookOpen size={16} className="text-green-400" /> Instructeurs
                </span>
                <span className="text-lg font-black">{instructors} × $20/m</span>
              </div>
              <input
                type="range" min="0" max="30" value={instructors}
                onChange={(e) => setInstructors(Number(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-400 [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>

            {/* Agents Slider with Tooltip */}
            <div className="bg-white/10 rounded-2xl p-6 relative">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-bold flex items-center gap-2">
                  <Users size={16} className="text-purple-300" /> Agents Capital Humain
                  <button
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    className="text-white/50 hover:text-white"
                  >
                    <Info size={14} />
                  </button>
                  {showTooltip && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl z-20 w-64">
                      L&apos;ajustement trimestriel vous permet de ne payer que pour vos effectifs réels.
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-3 h-3 bg-slate-900 rotate-45"></div>
                    </div>
                  )}
                </span>
                <span className="text-lg font-black">{agents} × $0.20/m</span>
              </div>
              <input
                type="range" min="10" max="1000" step="10" value={agents}
                onChange={(e) => setAgents(Number(e.target.value))}
                className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-400 [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>
          </div>

          {/* Pricing Display */}
          <div className="bg-white/20 rounded-[32px] p-8 text-center mb-8">
            <p className="text-white/70 text-sm mb-2">Total Mensuel Estimé</p>
            <p className="text-6xl font-black mb-4">${totalMonthly.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-white/50 text-sm">Engagement annuel total de <span className="font-bold text-white">${totalAnnual.toLocaleString()}</span> / an</p>
          </div>

          {/* Submit Form */}
          {!submitted ? (
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre email professionnel"
                className="px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 font-bold w-full md:w-auto md:min-w-[300px] outline-none focus:ring-2 focus:ring-white/50"
              />
              <button
                onClick={submitProspect}
                disabled={!email}
                className={`inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl transition-all ${email
                  ? 'bg-white text-blue-600 hover:shadow-2xl hover:-translate-y-1'
                  : 'bg-white/20 text-white/40 cursor-not-allowed'
                  }`}
              >
                <Send size={18} /> Demander mon devis personnalisé
              </button>
            </div>
          ) : (
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-full font-black text-sm">
                <CheckCircle size={18} /> Demande envoyée !
              </div>
              <p className="text-white/60 text-sm mt-3">Notre équipe vous contactera sous 24h.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
