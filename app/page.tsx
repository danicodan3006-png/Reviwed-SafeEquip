"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import { Shield, BookOpen, Users, BarChart3, CheckCircle, ArrowRight, Zap, ShieldCheck, AlertTriangle, Target, Quote, Crown, Sparkles, Info, Calculator, Send, TrendingDown, TrendingUp, Clock, Award, Lock, Wifi, FileCheck, Bell, ClipboardCheck, DollarSign, Factory, Pickaxe, Fuel, Building2, ChevronDown, Loader2, Droplets, Truck, Power, Crosshair } from 'lucide-react';
import { submitQuoteRequest } from '@/lib/actions/onboarding';

export default function LandingPage() {
  return (
    <>
      {/* NoIndex - Empêcher l'indexation par les moteurs de recherche */}
      <Head>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="googlebot" content="noindex, nofollow" />
      </Head>

      <div className="min-h-screen bg-[#020617] font-sans text-slate-300 selection:bg-cyan-500/30">
        {/* HEADER / NAVIGATION */}
        <header className="fixed top-0 left-0 right-0 bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 z-50">
          <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-16 w-auto brightness-110" />
              <div className="hidden lg:block h-8 w-[1px] bg-white/10 mx-2"></div>
              <span className="hidden lg:block text-[10px] font-black uppercase tracking-[0.2em] text-cyan-500/80">Industrial OS 2026</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#advantages" className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400 transition-colors">Avantages</a>
              <a href="#features" className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400 transition-colors">Modules</a>
              <a href="#innovation" className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400 transition-colors">Digital Seal</a>
              <a href="#pricing" className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400 transition-colors">Licences</a>
              <Link href="/login" className="px-8 py-3 bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 text-white rounded-xl text-[11px] font-black uppercase tracking-widest transition-all">
                Connexion
              </Link>
            </nav>
          </div>
        </header>

        {/* HERO SECTION */}
        <section className="relative pt-48 pb-32 px-8 overflow-hidden">
          {/* Cyber Industrial Background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.1),transparent_70%)]"></div>
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
          </div>

          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div>
                <div className="inline-flex items-center gap-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-8 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                  <Zap size={14} className="animate-pulse" /> Human Asset Optimization v2.0
                </div>
                <h1 className="text-6xl lg:text-7xl font-black text-white leading-[1.1] mb-8 tracking-tighter">
                  L&apos;excellence par la<br />
                  <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">Donnée Immuable</span>
                </h1>
                <p className="text-xl text-slate-400 leading-relaxed mb-10 max-w-xl">
                  Digitalisez chaque action professionnelle. Transformez vos opérations minières en un moteur d&apos;excellence via le <span className="text-cyan-400 font-bold">Pilotage Digital</span> et la <span className="text-white font-bold">transparence totale</span>.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                  <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl group hover:border-cyan-500/30 transition-colors">
                    <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white mb-1 uppercase tracking-wider">Conformité 100%</p>
                      <p className="text-xs text-slate-500">Zéro machine opérée sans habilitation VME valide.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl group hover:border-cyan-500/30 transition-colors">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 shrink-0 group-hover:scale-110 transition-transform">
                      <Target size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white mb-1 uppercase tracking-wider">Performance Live</p>
                      <p className="text-xs text-slate-500">Pression psychologique positive vers l&apos;excellence.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6">
                  <a href="#devis" className="relative group px-10 py-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] flex items-center gap-3 overflow-hidden">
                    <span className="relative z-10">Démarrer le Pilotage</span>
                    <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </a>
                  <a href="#features" className="px-10 py-5 bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all">
                    Explorer la Matrice
                  </a>
                </div>
              </div>
              
              {/* Visual Cockpit Mockup */}
              <div className="relative lg:scale-110">
                <div className="absolute -inset-10 bg-cyan-500/10 rounded-full blur-[80px]"></div>
                <div className="relative bg-slate-900/50 backdrop-blur-3xl border border-white/10 rounded-[40px] p-2 shadow-2xl overflow-hidden">
                  <div className="bg-[#020617]/80 rounded-[38px] p-8 border border-white/5">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Site Monitor: Kamoa-01</span>
                      </div>
                      <div className="bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full text-[9px] font-black tracking-widest border border-cyan-500/20 uppercase">
                        Master Cockpit
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="p-5 bg-white/5 border border-white/10 rounded-[24px]">
                        <div className="flex justify-between items-end mb-3">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Global Safety Score</span>
                          <span className="text-3xl font-black text-cyan-400">98.4%</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 w-[98.4%] rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"></div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center">
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">Authorized Ops</p>
                          <p className="text-2xl font-black text-white">412</p>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center">
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">Compliance Delta</p>
                          <p className="text-2xl font-black text-green-400">+12%</p>
                        </div>
                      </div>

                      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-4">
                        <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-500">
                          <AlertTriangle size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-white uppercase tracking-wider mb-1">Master Caution Algorithm</p>
                          <p className="text-[9px] text-amber-500/80 font-bold">12 Expiring VME Assets in Zone B</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MODULES GRID - THE CORE OS */}
        <section id="features" className="py-32 px-8 bg-[#020617] relative">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-24">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500 mb-6">Matrix: Modules Intégrés</h2>
              <h3 className="text-4xl lg:text-5xl font-black text-white leading-tight">
                Une Suite complète de <span className="text-cyan-400">Pilotage Industriel</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Module 1: TMS */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-cyan-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <BookOpen size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">TMS Orchestrator</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Bien plus qu&apos;un LMS. Un moteur de réservation digital qui impose un rythme de conformité strict. Fusionne l&apos;apprentissage avec les opportunités opérationnelles.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-cyan-500 uppercase tracking-widest bg-cyan-500/5 px-3 py-1.5 rounded-full border border-cyan-500/20 w-fit">
                  <Zap size={12} /> Planning & Booking Live
                </div>
              </div>

              {/* Module 2: HSE Sealed Reports */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-blue-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <ShieldCheck size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">HSE Digital Seal</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Capturé, classifié, et transformé en donnée immuable. Utilise le hash SHA256 pour rendre chaque incident et audit légalement incontestable.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/5 px-3 py-1.5 rounded-full border border-blue-500/20 w-fit">
                  <Lock size={12} /> SHA256 Cryptography
                </div>
              </div>

              {/* Module 3: Environment & Hygiene */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <Droplets size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">Zone Scoring</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  L&apos;état de l&apos;environnement impacte directement le score de l&apos;équipe. Une pollution détectée déclenche une alerte prioritaire Master Caution.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/5 px-3 py-1.5 rounded-full border border-indigo-500/20 w-fit">
                  <Target size={12} /> Compliance Sanitizing
                </div>
              </div>

              {/* Module 4: VME Mobile Equipment */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-amber-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <Truck size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">VME Asset Control</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Algorithme "Master Caution" croisant l&apos;état machine et l&apos;habilitation opérateur. Blocage automatique si J-30 ou certification expirée.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/5 px-3 py-1.5 rounded-full border border-amber-500/20 w-fit">
                  <AlertTriangle size={12} /> J-90 / J-30 Algorithm
                </div>
              </div>

              {/* Module 5: Performance & Handover */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-purple-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl group-hover:bg-purple-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <Users size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">Digital Handover</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Éradique les pertes matérielles par la passation digitale. Remise/Reprise verrouillée par KPIs dynamiques et signature des deux parties.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-purple-500 uppercase tracking-widest bg-purple-500/5 px-3 py-1.5 rounded-full border border-purple-500/20 w-fit">
                  <ClipboardCheck size={12} /> Teams Competition
                </div>
              </div>

              {/* Module 6: LOTO & Isolation */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] hover:border-red-500/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl group-hover:bg-red-500/10 transition-colors"></div>
                <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-8 shrink-0 group-hover:scale-110 transition-transform">
                  <Power size={32} />
                </div>
                <h4 className="text-2xl font-black text-white mb-4">Isolation LOTO</h4>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Gestion des permis critiques avec double validation numérique. Radar de sécurité live affichant les travaux à haut risque en temps réel.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-500/5 px-3 py-1.5 rounded-full border border-red-500/20 w-fit">
                  <Crosshair size={12} /> Risk Fatal Radar
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PERFORMANCE LEADERBOARD / COCKPIT RH */}
        <section className="py-24 px-8 bg-gradient-to-b from-[#020617] to-slate-900 overflow-hidden relative">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div className="order-2 lg:order-1">
                <div className="relative bg-slate-950/50 rounded-[40px] p-1 border border-white/10 shadow-2xl backdrop-blur-xl">
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-10">
                      <h4 className="text-sm font-black text-white uppercase tracking-widest">Team Performance Leaderboard</h4>
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50 animate-pulse"></div>
                        <div className="w-3 h-3 rounded-full bg-cyan-500/20 border border-cyan-500/50 animate-pulse delay-75"></div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Team 1 - Gold */}
                      <div className="p-4 bg-gradient-to-r from-amber-500/20 to-transparent border border-amber-500/30 rounded-2xl flex items-center justify-between group hover:scale-[1.02] transition-transform">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-black text-sm">1</div>
                          <div>
                            <p className="text-sm font-black text-white">Maintenance Team Alpha</p>
                            <p className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Status: Excellence Gold</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black text-white">99.2</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">KPI score</p>
                        </div>
                      </div>

                      {/* Team 2 - Silver */}
                      <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between group hover:scale-[1.02] transition-transform">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-400 rounded-full flex items-center justify-center text-slate-950 font-black text-sm">2</div>
                          <div>
                            <p className="text-sm font-black text-slate-300">Production Ops B</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Status: Silver Elite</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black text-slate-300">94.8</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">KPI score</p>
                        </div>
                      </div>

                      {/* Team 3 - Bronze */}
                      <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between group hover:scale-[1.02] transition-transform">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-amber-700/80 rounded-full flex items-center justify-center text-white font-black text-sm">3</div>
                          <div>
                            <p className="text-sm font-black text-slate-300">Drilling Section 4</p>
                            <p className="text-[10px] text-amber-700 font-bold uppercase tracking-widest">Status: Bronze Core</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black text-slate-300">89.1</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">KPI score</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500 mb-6">Competitivité: Cockpit RH</h2>
                <h3 className="text-4xl lg:text-5xl font-black text-white leading-tight mb-8">
                  Doper la Performance par la <span className="text-cyan-400">Compétition Saine</span>
                </h3>
                <p className="text-slate-400 text-lg leading-relaxed mb-8">
                  SafeEquip n&apos;évalue pas seulement. Il insuffle un esprit d&apos;amélioration continue en mettant les groupes en concurrence directe via l&apos;exposition des résultats.
                </p>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-3xl font-black text-white mb-2">Classification</p>
                    <p className="text-sm text-slate-500">Listes Rouge, Jaune et Verte pour une évaluation purement objective.</p>
                  </div>
                  <div>
                    <p className="text-3xl font-black text-white mb-2">Audit-Ready</p>
                    <p className="text-sm text-slate-500">Historique indélébile des performances pour chaque individu.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING SECTION - License per Profile */}
        <section id="pricing" className="py-24 px-8 bg-[#020617] border-t border-white/5">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500 mb-6">Economy: Tarification Industrielle</h2>
              <h3 className="text-4xl font-black text-white mb-4">Licences Annuelles par <span className="text-cyan-400">Profil Utilisateur</span></h3>
              <p className="text-slate-400 max-w-xl mx-auto">Un modèle prévisible aligné sur votre structure organisationnelle.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
              {[
                { r: "Super Admin", p: "100", m: "8.33", d: "Contrôle Master Data, sécurité et accès globaux.", i: Crown, c: "amber" },
                { r: "Manager", p: "50", m: "4.16", d: "Direction, Chefs de département. Validation stratégique.", i: BarChart3, c: "blue" },
                { r: "Superviseur / HSE", p: "30", m: "2.50", d: "Formateurs & HSE. Gestion terrain, quiz et audits.", i: ShieldCheck, c: "cyan" },
                { r: "Data Clerk", p: "10", m: "0.83", d: "Saisie de données, archivage et support opérationnel.", i: ClipboardCheck, c: "indigo" }
              ].map((item, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-[32px] p-8 hover:bg-white/[0.07] transition-all group relative overflow-hidden">
                  <div className={`absolute -top-24 -right-24 w-48 h-48 bg-${item.c}-500/5 rounded-full blur-[60px] group-hover:bg-${item.c}-500/10 transition-all`}></div>
                  <div className={`w-14 h-14 rounded-2xl bg-${item.c}-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-${item.c}-400`}>
                    <item.i size={28} />
                  </div>
                  <h3 className="text-xl font-black text-white mb-1">Licence {item.r}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-black text-white">${item.p}</span>
                    <span className="text-slate-500 text-sm">/an</span>
                  </div>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed h-12">
                    {item.d}
                  </p>
                  <div className="pt-6 border-t border-white/5">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">${item.m}/mois facturé annuellement</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Agent License - Special Quarterly Rate */}
            <div className="max-w-3xl mx-auto bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-[40px] p-8 md:p-12 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] group-hover:bg-purple-500/20 transition-all"></div>
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                <div className="text-center md:text-left">
                  <h4 className="text-2xl font-black text-white mb-2">Licence AGENT (Field)</h4>
                  <p className="text-slate-400 text-sm max-w-md">Travailleurs, Opérateurs, Conducteurs. Accès PWA, quiz, et signatures digitales certifiées.</p>
                </div>
                <div className="text-center md:text-right shrink-0">
                  <div className="mb-1">
                    <span className="text-4xl font-black text-white">$0.20</span>
                    <span className="text-slate-500 text-sm">/mois</span>
                  </div>
                  <p className="text-[10px] text-purple-400 font-black uppercase tracking-[0.2em] animate-pulse">Payable par trimestre — $0.60 / 3 mois</p>
                </div>
              </div>
            </div>

            {/* Onboarding Fee */}
            <div className="mt-8 text-center">
              <div className="inline-block px-6 py-3 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                  Frais d&apos;Onboarding Fixe: <span className="text-white">$250</span> / licence active (one-time)
                </p>
              </div>
            </div>
          </div>
        </section>
        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-32 px-8 bg-[#020617] border-t border-white/5">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500 mb-6">Workflow: Processus de Déploiement</h2>
              <h3 className="text-4xl lg:text-5xl font-black text-white leading-tight">
                L&apos;excellence Opérationnelle en <span className="text-cyan-400">4 Étapes</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { s: "Architecture", d: "Configuration de votre environnement sécurisé et import des données.", c: "cyan" },
                { s: "Immersion", d: "Formation intensive de vos équipes sur site ou à distance.", c: "blue" },
                { s: "Activation", d: "Déploiement progressif avec support tactique pendant 30 jours.", c: "indigo" },
                { s: "Optimisation", d: "Suivi continu et ajustement basé sur vos KPIs réels.", c: "purple" }
              ].map((step, i) => (
                <div key={i} className="text-center group">
                  <div className={`w-16 h-16 bg-${step.c}-500/10 border border-${step.c}-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-${step.c}-400 font-black text-2xl group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(0,0,0,0.3)]`}>
                    {i + 1}
                  </div>
                  <h3 className="text-lg font-black text-white mb-3 uppercase tracking-wider">{step.s}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BUDGET SIMULATOR SECTION */}
        <section id="devis" className="py-24 px-8 bg-slate-900/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(6,182,212,0.05),transparent_60%)]"></div>
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-500 mb-6">Estimation: Budget Prévisionnel</h2>
              <h3 className="text-4xl font-black text-white mb-4">Simulatez Votre <span className="text-cyan-400">Investissement</span></h3>
              <p className="text-slate-400 max-w-xl mx-auto text-sm">Ajustez les paramètres selon votre effectif pour obtenir une évaluation précise du coût de licence et d'onboarding.</p>
            </div>
            
            <BudgetSimulator />
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-32 px-8 bg-[#020617] border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500 mb-6">Support: Questions Fréquentes</h2>
              <h3 className="text-4xl font-black text-white mb-4">Tout ce que vous devez <span className="text-cyan-400">savoir</span></h3>
            </div>
            <div className="space-y-4">
              <FAQItem
                question="Combien de temps prend le déploiement ?"
                answer="Le déploiement standard prend 2-4 semaines, incluant la configuration, l'import des données et la formation des équipes."
              />
              <FAQItem
                question="SafeEquip fonctionne-t-il hors connexion ?"
                answer="Oui ! C'est une Progressive Web App (PWA). Les données se synchronisent automatiquement dès le retour d'une connexion."
              />
              <FAQItem
                question="Mes données sont-elles sécurisées ?"
                answer="Absolument. Chiffrement AES-256 et audit trail cryptographique SHA-256 pour garantir l'intégrité de chaque action."
              />
              <FAQItem
                question="Peut-on intégrer SafeEquip avec notre ERP ?"
                answer="Oui, nous offrons des APIs REST et des connecteurs pour SAP, Oracle, et autres systèmes RH/ERP majeurs."
              />
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-24 px-8 bg-slate-950 border-t border-white/5 text-slate-400">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
              <div className="col-span-1 md:col-span-1">
                <img src="/safeequip-logo.png" alt="SafeEquip" className="h-12 w-auto mb-8 brightness-110" />
                <p className="text-sm leading-relaxed mb-6">
                  Industrial OS pour l&apos;optimisation du Capital Humain et l&apos;Excellence Opérationnelle.
                </p>
                <div className="flex gap-4">
                  <div className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-cyan-500">ISO 45001</div>
                  <div className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-blue-500">MSHA COMPLIANT</div>
                </div>
              </div>
              <div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6">Solution</h4>
                <ul className="space-y-4 text-sm">
                  <li><a href="#features" className="hover:text-cyan-400 transition">Modules Intégrés</a></li>
                  <li><a href="#advantages" className="hover:text-cyan-400 transition">Avantages Métiers</a></li>
                  <li><a href="#pricing" className="hover:text-cyan-400 transition">Modèle Économique</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6">Ressources</h4>
                <ul className="space-y-4 text-sm">
                  <li><a href="#faq" className="hover:text-cyan-400 transition">FAQ & Support</a></li>
                  <li><a href="#" className="hover:text-cyan-400 transition">Documentation API</a></li>
                  <li><a href="#" className="hover:text-cyan-400 transition">Mentions Légales</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6">Contact</h4>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-center gap-3"><Send size={14} /> contact@safeequip.io</li>
                  <li className="flex items-center gap-3"><Pickaxe size={14} /> Lubumbashi, RDC</li>
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold uppercase tracking-widest">
              <p>© 2026 SafeEquip Industrial OS. Powered by masterSIF.</p>
              <div className="flex gap-8">
                <a href="#" className="hover:text-white transition">Privacy Policy</a>
                <a href="#" className="hover:text-white transition">Terms of Service</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

// --- COMPOSANTS INTERNES ---

const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden group hover:border-cyan-500/30 transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition"
        aria-label={`Toggle answer for: ${question}`}
      >
        <span className="font-bold text-white group-hover:text-cyan-400 transition-colors uppercase tracking-wide text-sm">{question}</span>
        <ChevronDown
          className={`text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180 text-cyan-400' : ''}`}
          size={18}
        />
      </button>
      {isOpen && (
        <div className="px-6 pb-6 text-slate-400 text-sm leading-relaxed animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="pt-4 border-t border-white/5">
            {answer}
          </div>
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
  const ADMIN_ANNUAL = 100;          // $100/an
  const MANAGER_ANNUAL = 50;         // $50/an
  const INSTRUCTOR_ANNUAL = 30;      // $30/an
  const DATACLERC_ANNUAL = 10;       // $10/an
  const AGENT_MONTHLY = 0.20;        // $0.20/mois
  const AGENT_QUARTERLY = 0.60;      // $0.60/trimestre (3 × $0.20)
  const AGENT_ANNUAL = 2.40;         // $2.40/an (4 × $0.60)
  const TRAINING_FEE_PER_USER = 250; // One-time training fee per user (not agents)

  // Calculate totals
  const totalLicensedUsers = admins + managers + instructors + dataclercs;
  const monthlyLicenses = (admins * ADMIN_ANNUAL / 12) + (managers * MANAGER_ANNUAL / 12) + (instructors * INSTRUCTOR_ANNUAL / 12) + (dataclercs * DATACLERC_ANNUAL / 12);
  const monthlyAgents = agents * AGENT_MONTHLY;  // $0.20/mois par agent
  const totalMonthly = monthlyLicenses + monthlyAgents;
  const trainingFeesTotal = totalLicensedUsers * TRAINING_FEE_PER_USER;
  const totalAnnual = (admins * ADMIN_ANNUAL) + (managers * MANAGER_ANNUAL) + (instructors * INSTRUCTOR_ANNUAL) + (dataclercs * DATACLERC_ANNUAL) + (agents * AGENT_ANNUAL);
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
        <div className="relative w-22 h-22">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="10" fill="none" />
            <circle
              cx="50" cy="50" r={radius}
              stroke={color}
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-black text-white">{value}</span>
          </div>
        </div>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">{label}</span>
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
    <div className="max-w-6xl mx-auto mb-16">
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
                  <tr><td className="py-1.5 font-bold">Super Admin</td><td>$8.33/mois</td><td className="text-cyan-300">$100/an</td></tr>
                  <tr><td className="py-1.5 font-bold">Manager</td><td>$4.16/mois</td><td className="text-cyan-300">$50/an</td></tr>
                  <tr><td className="py-1.5 font-bold">Superviseur/HSE</td><td>$2.50/mois</td><td className="text-cyan-300">$30/an</td></tr>
                  <tr><td className="py-1.5 font-bold">Data Clerk</td><td>$0.83/mois</td><td className="text-cyan-300">$10/an</td></tr>
                  <tr><td className="py-1.5 font-bold">Agent (Terrain)</td><td>$0.20/mois · payable/3m</td><td className="text-cyan-300">$2.40/an</td></tr>
                  <tr className="border-t border-white/10"><td className="py-1.5">Formation</td><td>$250/u (unique)</td><td className="text-white/50">-</td></tr>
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
                <div className="bg-white/10 rounded-xl p-3 border border-amber-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Crown size={12} className="text-amber-400" /> Super Admin
                    </span>
                    <span className="text-xs font-black">{admins} × $100/an</span>
                  </div>
                  <input
                    type="range" min="1" max="10" value={admins}
                    onChange={(e) => setAdmins(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400"
                  />
                </div>

                {/* Manager Slider */}
                <div className="bg-white/10 rounded-xl p-3 border border-blue-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <BarChart3 size={12} className="text-blue-300" /> Managers
                    </span>
                    <span className="text-xs font-black">{managers} × $50/an</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={managers}
                    onChange={(e) => setManagers(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400"
                  />
                </div>

                {/* Instructor Slider */}
                <div className="bg-white/10 rounded-xl p-3 border border-cyan-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <BookOpen size={12} className="text-cyan-400" /> Superviseurs / HSE
                    </span>
                    <span className="text-xs font-black">{instructors} × $30/an</span>
                  </div>
                  <input
                    type="range" min="0" max="30" value={instructors}
                    onChange={(e) => setInstructors(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400"
                  />
                </div>

                {/* Data Clerk Slider */}
                <div className="bg-white/10 rounded-xl p-3 border border-indigo-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Users size={12} className="text-indigo-400" /> Data Clerks
                    </span>
                    <span className="text-xs font-black">{dataclercs} × $10/an</span>
                  </div>
                  <input
                    type="range" min="0" max="20" value={dataclercs}
                    onChange={(e) => setDataclercs(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-400"
                  />
                </div>

                {/* Agents Slider */}
                <div className="bg-white/10 rounded-xl p-3 border border-purple-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold flex items-center gap-2">
                      <Users size={12} className="text-purple-300" /> Capital Humain (Agents)
                    </span>
                    <span className="text-xs font-black">{agents.toLocaleString()} × $0.20/3m</span>
                  </div>
                  <input
                    type="range" min="10" max="20000" step="10" value={agents}
                    onChange={(e) => setAgents(Number(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-400"
                  />
                  <p className="text-[9px] text-white/40 mt-1">Renouvelable - 3 mois</p>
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

