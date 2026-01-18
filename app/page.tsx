"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import { Shield, BookOpen, Users, BarChart3, CheckCircle, ArrowRight, Zap, ShieldCheck, AlertTriangle, Target, Quote, Crown, Sparkles, Info, Calculator, Send, TrendingDown, TrendingUp, Clock, Award, Lock, Wifi, FileCheck, Bell, ClipboardCheck, DollarSign, Factory, Pickaxe, Fuel, Building2, ChevronDown, Loader2 } from 'lucide-react';
import { submitQuoteRequest } from '@/lib/actions/onboarding';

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
              <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-20 w-auto" />
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#advantages" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Avantages</a>
              <a href="#features" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Fonctionnalités</a>
              <a href="#innovation" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Innovation</a>
              <a href="#how-it-works" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">Processus</a>
              <a href="#faq" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition">FAQ</a>
              <a
                href="#pricing"
                className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-2 border-blue-600 px-4 py-2 rounded-xl hover:bg-blue-50 transition"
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
        <section className="pt-32 pb-20 px-8 relative overflow-hidden">
          {/* Mining Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.08]"
            style={{ backgroundImage: 'url(/mining-bg.png)' }}
          ></div>
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white/95 to-blue-50/30"></div>
          <div className="absolute top-20 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl"></div>

          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wide mb-6 shadow-lg">
                  <Zap size={14} className="animate-pulse" /> Nouveau: Pilotage en Temps Réel
                </div>
                <h1 className="text-5xl lg:text-6xl font-black text-slate-800 leading-tight mb-6">
                  Passez en Mode<br />
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Pilotage Digital</span>
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed mb-4 max-w-lg">
                  <strong>Digitalisez vos processus HSE et Formation.</strong> Renforcez la <span className="text-blue-600 font-bold">discipline opérationnelle</span>, optimisez votre <span className="text-blue-600 font-bold">capital humain</span> et transformez vos données en décisions stratégiques.
                </p>
                <ul className="space-y-2 mb-8">
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle size={18} className="text-green-500" />
                    <span><strong>Vision 360°</strong> sur vos équipes et compétences</span>
                  </li>
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle size={18} className="text-green-500" />
                    <span><strong>Tableaux de bord LIVE</strong> pour décider vite et bien</span>
                  </li>
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle size={18} className="text-green-500" />
                    <span><strong>Alertes proactives</strong> avant qu&apos;il ne soit trop tard</span>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-4">
                  <a href="#devis" className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black text-base uppercase tracking-wide shadow-2xl shadow-blue-300 hover:shadow-blue-400 hover:-translate-y-1 transition-all group">
                    <span>Demander Mon Devis Gratuit</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </a>
                  <a href="#advantages" className="inline-flex items-center gap-2 px-8 py-5 bg-white text-slate-700 rounded-2xl font-black text-sm uppercase tracking-wide border-2 border-slate-200 hover:border-blue-300 hover:text-blue-600 transition-all">
                    Découvrir les Avantages
                  </a>
                </div>
                <p className="text-xs text-slate-400 mt-4 flex items-center gap-2">
                  <CheckCircle size={14} /> Réponse sous 24h • Sans engagement
                </p>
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

        {/* IMPACT STATS SECTION - Chiffres Clés */}
        <section className="py-16 px-8 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 relative overflow-hidden">
          {/* Animated dots */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-10 left-10 w-3 h-3 bg-white rounded-full animate-pulse"></div>
            <div className="absolute top-20 right-20 w-2 h-2 bg-white rounded-full animate-pulse delay-100"></div>
            <div className="absolute bottom-10 left-1/3 w-2 h-2 bg-white rounded-full animate-pulse delay-200"></div>
          </div>
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-10">
              <p className="text-xs font-black text-white/60 uppercase tracking-widest mb-2">La digitalisation qui fait la différence</p>
              <h2 className="text-3xl font-black text-white mb-2">Impact Mesurable, Résultats Concrets</h2>
              <p className="text-white/70">Nos clients passent du mode réactif au <span className="text-amber-300 font-bold">mode pilotage</span></p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition group">
                <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition">
                  <TrendingDown className="text-green-300" size={24} />
                </div>
                <p className="text-4xl font-black text-white mb-1">-45%</p>
                <p className="text-sm text-white/70">Incidents HSE</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition group">
                <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition">
                  <TrendingUp className="text-blue-300" size={24} />
                </div>
                <p className="text-4xl font-black text-white mb-1">+30%</p>
                <p className="text-sm text-white/70">Conformité Formation</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition group">
                <div className="w-12 h-12 bg-amber-500/30 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition">
                  <Clock className="text-amber-300" size={24} />
                </div>
                <p className="text-4xl font-black text-white mb-1">2h</p>
                <p className="text-sm text-white/70">Économisées / jour</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition group">
                <div className="w-12 h-12 bg-purple-500/30 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition">
                  <Award className="text-purple-300" size={24} />
                </div>
                <p className="text-4xl font-black text-white mb-1">100%</p>
                <p className="text-sm text-white/70">Audit-Ready</p>
              </div>
            </div>
          </div>
        </section>

        {/* INDUSTRIAL ADVANTAGES SECTION - Avantages Industriels */}
        <section id="advantages" className="py-20 px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wide mb-6 shadow-lg">
                <Zap size={14} /> Ce qui nous rend différents
              </div>
              <h2 className="text-4xl font-black text-slate-800 mb-4">Du Papier au <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Pilotage Intelligent</span></h2>
              <p className="text-slate-500 max-w-2xl mx-auto">Fini les tableurs Excel et les classeurs. SafeEquip transforme vos opérations avec une plateforme <strong>interactive, live et orientée décision</strong>.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Traçabilité Légale */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <Lock className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Traçabilité Légale</h3>
                <p className="text-sm text-slate-500 mb-3">Audit trail cryptographique avec signature numérique. Chaque action horodatée et immuable.</p>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">SHA-256 Hash Chain</span>
              </div>

              {/* Mode Offline */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <Wifi className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Mode Offline</h3>
                <p className="text-sm text-slate-500 mb-3">Continuez à travailler sans réseau. Synchronisation automatique dès reconnexion.</p>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">Progressive Web App</span>
              </div>

              {/* Conformité Réglementaire */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <FileCheck className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Conformité Réglementaire</h3>
                <p className="text-sm text-slate-500 mb-3">Aligné sur ISO 45001, MSHA, et standards miniers internationaux.</p>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">ISO 45001 Ready</span>
              </div>

              {/* Alertes Temps Réel */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <Bell className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Alertes Temps Réel</h3>
                <p className="text-sm text-slate-500 mb-3">Notifications immédiates pour incidents, expirations de certifications et risques.</p>
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">Push Notifications</span>
              </div>

              {/* Permit to Work */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-purple-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <ClipboardCheck className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Permit to Work</h3>
                <p className="text-sm text-slate-500 mb-3">Validation automatique des compétences. Blocage si formation manquante ou expirée.</p>
                <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">Competency Gate</span>
              </div>

              {/* ROI Mesurable */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-[24px] p-6 border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <DollarSign className="text-white" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">ROI Mesurable</h3>
                <p className="text-sm text-slate-500 mb-3">Réduction des coûts d&apos;incidents, optimisation des ressources formation.</p>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">Analytics Dashboard</span>
              </div>
            </div>
          </div>
        </section>

        {/* INDUSTRIES SERVED SECTION */}
        <section className="py-16 px-8 bg-slate-100">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8">Conçu pour les industries à haut risque</p>
            <div className="flex justify-center items-center gap-12 flex-wrap opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center">
                  <Pickaxe className="text-slate-500" size={32} />
                </div>
                <span className="text-xs font-bold text-slate-500">Mines</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center">
                  <Factory className="text-slate-500" size={32} />
                </div>
                <span className="text-xs font-bold text-slate-500">Cimenteries</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center">
                  <Fuel className="text-slate-500" size={32} />
                </div>
                <span className="text-xs font-bold text-slate-500">Pétrole & Gaz</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center">
                  <Zap className="text-slate-500" size={32} />
                </div>
                <span className="text-xs font-bold text-slate-500">Énergie</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-16 h-16 bg-slate-200 rounded-xl flex items-center justify-center">
                  <Building2 className="text-slate-500" size={32} />
                </div>
                <span className="text-xs font-bold text-slate-500">Construction</span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-20 px-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-6">
                <Target size={14} /> Modules Intégrés
              </div>
              <h2 className="text-4xl font-black text-slate-800 mb-4">Une Suite <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Complète</span> de Pilotage</h2>
              <p className="text-slate-500 max-w-2xl mx-auto">Chaque module est conçu pour <strong>numériser vos processus</strong>, favoriser la <strong>prise de décision rapide</strong> et assurer une <strong>discipline opérationnelle</strong> sans faille.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Catalogue Formations */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BookOpen className="text-blue-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Catalogue Intelligent</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Modules HSE, High Risk et techniques. Suivi de validité <strong>automatique</strong> avec alertes d&apos;expiration.</p>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">+150 formations pré-configurées</span>
              </div>

              {/* Capital Humain */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="text-green-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Capital Humain</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Base centralisée: agents, matricules, contrats, skills. <strong>Optimisez</strong> vos ressources humaines en temps réel.</p>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">Vision 360° employés</span>
              </div>

              {/* Analytics & Rapports */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <BarChart3 className="text-purple-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Analytics Live</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Tableaux de bord <strong>temps réel</strong>. KPIs de conformité. Exports personnalisés pour votre direction.</p>
                <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">Decision Making</span>
              </div>

              {/* Planification */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Target className="text-amber-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Planification Dynamique</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Planifiez sessions et ressources. Calendrier <strong>interactif</strong> avec drag-and-drop et notifications.</p>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Optimisation capacité</span>
              </div>

              {/* Permit to Work */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ClipboardCheck className="text-red-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Permit to Work</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Validation des compétences <strong>automatique</strong>. Blocage si formation manquante. Zéro compromis sécurité.</p>
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">Hard Gate sécurité</span>
              </div>

              {/* Audit Trail */}
              <div className="bg-white rounded-[24px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Lock className="text-indigo-600" size={28} />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Audit Trail Cryptographique</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-3">Chaque action horodatée et <strong>immuable</strong>. Signature numérique. 100% audit-ready.</p>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">SHA-256 Hash Chain</span>
              </div>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-12">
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

              {/* ASSISTANT-ADMIN License */}
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300 group">
                <div className="w-14 h-14 rounded-2xl bg-violet-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="text-violet-600" size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">Licence ASSISTANT-ADMIN</h3>
                <div className="mb-4">
                  <span className="text-4xl font-black text-slate-800">$120</span>
                  <span className="text-slate-400 text-sm">/an</span>
                </div>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                  Idéal pour la saisie de données & support administratif. Gestion des entrées et rapports.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Saisie données terrain
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Gestion des réservations
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Rapports basiques
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle size={16} className="text-green-500" /> Support planning
                  </li>
                </ul>
                <p className="text-[10px] text-slate-400 font-bold">$10/mois facturé annuellement</p>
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
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-20 px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-slate-800 mb-4">Comment ça Marche ?</h2>
              <p className="text-slate-500 max-w-xl mx-auto">Déployez SafeEquip en 4 étapes simples</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Step 1 */}
              <div className="text-center group">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-black text-2xl group-hover:scale-110 transition">1</div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Configuration</h3>
                <p className="text-sm text-slate-500">Nous configurons votre environnement et importons vos données existantes.</p>
              </div>
              {/* Step 2 */}
              <div className="text-center group">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-black text-2xl group-hover:scale-110 transition">2</div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Formation</h3>
                <p className="text-sm text-slate-500">Vos équipes sont formées à l&apos;utilisation de la plateforme.</p>
              </div>
              {/* Step 3 */}
              <div className="text-center group">
                <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-black text-2xl group-hover:scale-110 transition">3</div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Lancement</h3>
                <p className="text-sm text-slate-500">Déploiement progressif avec support dédié pendant 30 jours.</p>
              </div>
              {/* Step 4 */}
              <div className="text-center group">
                <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-black text-2xl group-hover:scale-110 transition">4</div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Optimisation</h3>
                <p className="text-sm text-slate-500">Suivi continu et optimisation basée sur vos KPIs.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-20 px-8 bg-slate-50">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-slate-800 mb-4">Questions Fréquentes</h2>
              <p className="text-slate-500">Tout ce que vous devez savoir avant de commencer</p>
            </div>
            <div className="space-y-4">
              <FAQItem
                question="Combien de temps prend le déploiement ?"
                answer="Le déploiement standard prend 2-4 semaines, incluant la configuration, l'import des données et la formation des équipes. Pour les grandes organisations, nous proposons un déploiement progressif par département."
              />
              <FAQItem
                question="SafeEquip fonctionne-t-il hors connexion ?"
                answer="Oui ! SafeEquip est une Progressive Web App (PWA). Vous pouvez continuer à travailler sans connexion internet, et les données se synchronisent automatiquement dès que vous retrouvez une connexion."
              />
              <FAQItem
                question="Mes données sont-elles sécurisées ?"
                answer="Absolument. Nous utilisons un chiffrement AES-256, des serveurs conformes SOC 2, et un audit trail cryptographique (SHA-256 hash chain) pour garantir l'intégrité et la traçabilité de chaque action."
              />
              <FAQItem
                question="Peut-on intégrer SafeEquip avec notre ERP existant ?"
                answer="Oui, nous offrons des APIs REST et des connecteurs pour SAP, Oracle, et autres systèmes RH/ERP majeurs. Notre équipe technique vous accompagne dans l'intégration."
              />
              <FAQItem
                question="Y a-t-il un engagement minimum ?"
                answer="Nos licences sont annuelles pour garantir un accompagnement de qualité. Nous offrons une période d'essai de 30 jours avec accompagnement complet."
              />
            </div>
          </div>
        </section>

        {/* ENHANCED FOOTER */}
        <footer className="py-16 px-8 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              {/* Brand Column */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-12 w-auto" />
                </div>
                <p className="text-slate-400 text-sm mb-4">
                  La plateforme de gestion de formation et conformité HSE pour l&apos;industrie minière et lourde.
                </p>
                <div className="flex gap-3">
                  <div className="flex items-center gap-1 text-xs font-bold text-green-400 bg-green-500/20 px-2 py-1 rounded">
                    <CheckCircle size={12} /> ISO 45001
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-blue-400 bg-blue-500/20 px-2 py-1 rounded">
                    <CheckCircle size={12} /> MSHA
                  </div>
                </div>
              </div>

              {/* Product Column */}
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest mb-4 text-white">Produit</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li><a href="#features" className="hover:text-white transition">Fonctionnalités</a></li>
                  <li><a href="#advantages" className="hover:text-white transition">Avantages</a></li>
                  <li><a href="#pricing" className="hover:text-white transition">Tarification</a></li>
                  <li><a href="#how-it-works" className="hover:text-white transition">Comment ça marche</a></li>
                </ul>
              </div>

              {/* Resources Column */}
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest mb-4 text-white">Ressources</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
                  <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition">API</a></li>
                  <li><a href="#" className="hover:text-white transition">Support</a></li>
                </ul>
              </div>

              {/* Contact Column */}
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest mb-4 text-white">Contact</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>📧 contact@safeequip.io</li>
                  <li>📞 +243 XXX XXX XXX</li>
                  <li>📍 Lubumbashi, RDC</li>
                </ul>
                <div className="mt-4">
                  <a
                    href="#devis"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-black uppercase hover:bg-blue-500 transition"
                  >
                    Demander un Devis <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-slate-500 text-sm">© 2026 SafeEquip. Tous droits réservés.</p>
              <div className="flex gap-6 text-sm text-slate-500">
                <a href="#" className="hover:text-white transition">Confidentialité</a>
                <a href="#" className="hover:text-white transition">Conditions d&apos;utilisation</a>
                <a href="#" className="hover:text-white transition">Mentions légales</a>
              </div>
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

// FAQ ITEM ACCORDION COMPONENT
const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition"
        aria-label={`Toggle answer for: ${question}`}
      >
        <span className="font-bold text-slate-800">{question}</span>
        <ChevronDown
          className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          size={20}
        />
      </button>
      {isOpen && (
        <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200">
          {answer}
        </div>
      )}
    </div>
  );
};

// BUDGET SIMULATOR WIDGET WITH IDENTIFICATION FORM
const BudgetSimulator = () => {
  const router = useRouter();
  const [admins, setAdmins] = useState(1);
  const [managers, setManagers] = useState(2);
  const [instructors, setInstructors] = useState(3);
  const [dataclercs, setDataclercs] = useState(2);
  const [agents, setAgents] = useState(100);
  const [showTooltip, setShowTooltip] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Identification fields
  const [contactInfo, setContactInfo] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    position: '',
    message: '',
  });

  // Pricing
  const ADMIN_ANNUAL = 840;         // $70/month
  const MANAGER_ANNUAL = 600;       // $50/month
  const INSTRUCTOR_ANNUAL = 240;    // $20/month
  const DATACLERC_ANNUAL = 120;     // $10/month
  const AGENT_MONTHLY = 0.20;
  const TRAINING_FEE_PER_USER = 250; // One-time training fee per user (not agents)

  // Calculate totals
  const totalLicensedUsers = admins + managers + instructors + dataclercs;
  const monthlyLicenses = (admins * ADMIN_ANNUAL / 12) + (managers * MANAGER_ANNUAL / 12) + (instructors * INSTRUCTOR_ANNUAL / 12) + (dataclercs * DATACLERC_ANNUAL / 12);
  const monthlyAgents = agents * AGENT_MONTHLY;
  const totalMonthly = monthlyLicenses + monthlyAgents;
  const trainingFeesTotal = totalLicensedUsers * TRAINING_FEE_PER_USER;
  const totalAnnual = (admins * ADMIN_ANNUAL) + (managers * MANAGER_ANNUAL) + (instructors * INSTRUCTOR_ANNUAL) + (dataclercs * DATACLERC_ANNUAL) + (agents * AGENT_MONTHLY * 12);
  const grandTotalFirstYear = totalAnnual + trainingFeesTotal;

  const isFormValid = contactInfo.fullName && contactInfo.company && contactInfo.email && contactInfo.phone;

  // Circular Progress Component
  const CircularProgress = ({ value, max, label, color }: { value: number; max: number; label: string; color: string }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-20 h-20">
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
            <span className="text-lg font-black text-slate-800">{value}</span>
          </div>
        </div>
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{label}</span>
      </div>
    );
  };

  // Submit Prospect to Backend and Redirect to Waiting Page
  const submitProspect = async () => {
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitQuoteRequest({
      fullName: contactInfo.fullName,
      companyName: contactInfo.company,
      email: contactInfo.email,
      phone: contactInfo.phone,
      position: contactInfo.position,
      message: contactInfo.message,
      admins,
      managers,
      instructors,
      dataclercs,
      agents,
      estimatedMonthly: totalMonthly,
      estimatedAnnual: totalAnnual,
      trainingFees: trainingFeesTotal,
      totalFirstYear: grandTotalFirstYear,
    });

    if (result.success && result.redirectUrl) {
      setSubmitted(true);
      // Redirect to waiting page after 2 seconds
      setTimeout(() => {
        router.push(result.redirectUrl!);
      }, 2000);
    } else {
      setSubmitError(result.error || 'Une erreur s\'est produite');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mb-16" id="devis">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[40px] p-10 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl"></div>

        <div className="relative z-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-full text-xs font-black uppercase tracking-wide mb-4">
              <Calculator size={14} /> Demande de Devis Personnalisé
            </div>
            <h3 className="text-3xl font-black mb-2">Obtenez Votre Devis en 2 Minutes</h3>
            <p className="text-white/70 max-w-lg mx-auto mb-6">Configurez vos besoins et recevez une estimation instantanée. Notre équipe vous contactera sous 24h.</p>

            {/* Pricing Reference Table */}
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 max-w-xl mx-auto border border-white/20">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-3">Tarifs actuels du simulateur</p>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="pb-2 text-white/80 font-bold">Profil</th>
                    <th className="pb-2 text-white/80 font-bold">Mensuel</th>
                    <th className="pb-2 text-cyan-300 font-bold">Annuel</th>
                  </tr>
                </thead>
                <tbody className="text-white/90">
                  <tr><td className="py-1.5">Admin</td><td>$70/mois</td><td className="text-cyan-300">$840/an</td></tr>
                  <tr><td className="py-1.5">Manager</td><td>$50/mois</td><td className="text-cyan-300">$600/an</td></tr>
                  <tr><td className="py-1.5">Instructeur</td><td>$20/mois</td><td className="text-cyan-300">$240/an</td></tr>
                  <tr><td className="py-1.5">Assistant-Admin</td><td>$10/mois</td><td className="text-cyan-300">$120/an</td></tr>
                  <tr><td className="py-1.5">Agent</td><td>$0.20/mois</td><td className="text-white/50">-</td></tr>
                  <tr className="border-t border-white/10"><td className="py-1.5">Formation</td><td>$250/personne (unique)</td><td className="text-white/50">-</td></tr>
                  <tr><td className="py-1.5">Déploiement</td><td>$10,000 (unique)</td><td className="text-white/50">-</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* LEFT COLUMN: Configuration */}
            <div>
              <h4 className="text-lg font-black mb-6 flex items-center gap-2">
                <BarChart3 size={20} /> 1. Configurez Vos Besoins
              </h4>

              {/* Circular Gauges */}
              <div className="flex justify-center gap-4 mb-6">
                <CircularProgress value={admins} max={10} label="Admins" color="#fbbf24" />
                <CircularProgress value={managers} max={20} label="Managers" color="#3b82f6" />
                <CircularProgress value={instructors} max={30} label="Instructeurs" color="#22c55e" />
                <CircularProgress value={dataclercs} max={20} label="Assist-Admin" color="#8b5cf6" />
              </div>

              {/* Sliders */}
              <div className="space-y-3">
                {/* Admin Slider */}
                <div className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Crown size={12} className="text-amber-400" /> Admins
                    </span>
                    <span className="text-xs font-black">{admins} × $70/m</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={admins}
                    onChange={(e) => setAdmins(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400"
                  />
                </div>

                {/* Manager Slider */}
                <div className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <BarChart3 size={12} className="text-blue-300" /> Managers
                    </span>
                    <span className="text-xs font-black">{managers} × $50/m</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={managers}
                    onChange={(e) => setManagers(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400"
                  />
                </div>

                {/* Instructor Slider */}
                <div className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <BookOpen size={12} className="text-green-400" /> Instructeurs
                    </span>
                    <span className="text-xs font-black">{instructors} × $20/m</span>
                  </div>
                  <input
                    type="range" min="0" max="30" value={instructors}
                    onChange={(e) => setInstructors(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-400"
                  />
                </div>

                {/* Assistant-Admin Slider */}
                <div className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Users size={12} className="text-violet-400" /> Assistant-Admin
                    </span>
                    <span className="text-xs font-black">{dataclercs} × $10/m</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={dataclercs}
                    onChange={(e) => setDataclercs(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-400"
                  />
                </div>

                {/* Agents Slider - Extended to 20000 */}
                <div className="bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Users size={12} className="text-purple-300" /> Capital Humain (Agents)
                    </span>
                    <span className="text-xs font-black">{agents.toLocaleString()} × $0.20/m</span>
                  </div>
                  <input
                    type="range" min="10" max="20000" step="10" value={agents}
                    onChange={(e) => setAgents(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-400"
                  />
                  <p className="text-[9px] text-white/40 mt-1">Facturation trimestrielle selon effectif réel</p>
                </div>
              </div>

              {/* Price Display */}
              <div className="bg-white/20 rounded-2xl p-5 mt-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Mensuel</p>
                    <p className="text-2xl font-black">${totalMonthly.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Annuel</p>
                    <p className="text-2xl font-black">${totalAnnual.toLocaleString()}</p>
                  </div>
                </div>
                <div className="border-t border-white/20 pt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/60">Frais de formation ({totalLicensedUsers} utilisateurs × $250)</span>
                    <span className="font-bold">${trainingFeesTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black mt-2 pt-2 border-t border-white/10">
                    <span className="text-amber-300">TOTAL 1ère ANNÉE</span>
                    <span className="text-amber-300">${grandTotalFirstYear.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Identification Form */}
            <div>
              <h4 className="text-lg font-black mb-6 flex items-center gap-2">
                <Users size={20} /> 2. Vos Coordonnées
              </h4>

              {!submitted ? (
                <div className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Nom Complet *</label>
                    <input
                      type="text"
                      value={contactInfo.fullName}
                      onChange={(e) => setContactInfo({ ...contactInfo, fullName: e.target.value })}
                      placeholder="Jean-Pierre Kabongo"
                      className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-medium outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition"
                    />
                  </div>

                  {/* Company */}
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Entreprise *</label>
                    <input
                      type="text"
                      value={contactInfo.company}
                      onChange={(e) => setContactInfo({ ...contactInfo, company: e.target.value })}
                      placeholder="MMG Kinsevere"
                      className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-medium outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent transition"
                    />
                  </div>

                  {/* Email & Phone Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Email Pro *</label>
                      <input
                        type="email"
                        value={contactInfo.email}
                        onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                        placeholder="jean@company.com"
                        className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-medium outline-none focus:ring-2 focus:ring-white/50 transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Téléphone *</label>
                      <input
                        type="tel"
                        value={contactInfo.phone}
                        onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                        placeholder="+243 xxx xxx xxx"
                        className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-medium outline-none focus:ring-2 focus:ring-white/50 transition"
                      />
                    </div>
                  </div>

                  {/* Position */}
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Fonction</label>
                    <select
                      value={contactInfo.position}
                      onChange={(e) => setContactInfo({ ...contactInfo, position: e.target.value })}
                      className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white font-medium outline-none focus:ring-2 focus:ring-white/50 transition"
                      aria-label="Sélectionner votre fonction"
                    >
                      <option value="" className="bg-slate-800">Sélectionner...</option>
                      <option value="HSE Manager" className="bg-slate-800">Responsable HSE</option>
                      <option value="Training Manager" className="bg-slate-800">Responsable Formation</option>
                      <option value="HR Director" className="bg-slate-800">Directeur RH</option>
                      <option value="Operations Manager" className="bg-slate-800">Directeur Opérations</option>
                      <option value="CEO/DG" className="bg-slate-800">CEO / Directeur Général</option>
                      <option value="IT Manager" className="bg-slate-800">Responsable IT</option>
                      <option value="Other" className="bg-slate-800">Autre</option>
                    </select>
                  </div>

                  {/* Message (optional) */}
                  <div>
                    <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wide">Message (optionnel)</label>
                    <textarea
                      value={contactInfo.message}
                      onChange={(e) => setContactInfo({ ...contactInfo, message: e.target.value })}
                      placeholder="Précisez vos besoins spécifiques..."
                      rows={3}
                      className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 font-medium outline-none focus:ring-2 focus:ring-white/50 transition resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={submitProspect}
                    disabled={!isFormValid || isSubmitting}
                    className={`w-full flex items-center justify-center gap-3 px-8 py-5 rounded-2xl font-black text-base uppercase tracking-wide shadow-xl transition-all ${isFormValid && !isSubmitting
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-2xl hover:-translate-y-1'
                      : 'bg-white/20 text-white/40 cursor-not-allowed'
                      }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={20} className="animate-spin" /> Envoi en cours...
                      </>
                    ) : (
                      <>
                        <Send size={20} /> Recevoir Mon Devis Personnalisé
                      </>
                    )}
                  </button>

                  {submitError && (
                    <p className="text-center text-red-400 text-sm bg-red-500/20 rounded-lg p-3">
                      {submitError}
                    </p>
                  )}

                  <p className="text-center text-white/40 text-xs">
                    En soumettant, vous acceptez d&apos;être contacté par notre équipe commerciale.
                  </p>
                </div>
              ) : (
                <div className="bg-green-500/20 border border-green-400/30 rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} className="text-white" />
                  </div>
                  <h4 className="text-xl font-black text-white mb-2">Demande Envoyée !</h4>
                  <p className="text-white/70 mb-4">
                    Merci <span className="font-bold text-white">{contactInfo.fullName}</span> !<br />
                    Votre devis estimé à <span className="font-bold text-green-300">${totalMonthly.toFixed(2)}/mois</span> a été enregistré.
                  </p>
                  <p className="text-white/50 text-sm">Notre équipe vous contactera sous 24h à l'adresse {contactInfo.email}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

