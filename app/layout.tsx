"use client";

import './globals.css';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, createContext, useContext } from 'react';
import {
  LayoutGrid, ClipboardCheck, Database, FileBadge, Settings, LogOut,
  BarChart3, ChevronDown, Shield, Building2, Moon, Sun, Diamond, DollarSign, Activity
} from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

// --- CONFIGURATION ZEUS ---
const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
const BYPASS_MODE = true; // FORCE L'ACCÈS TOTAL SANS LOGIN

const ALL_COMPANIES = [
  { id: 'c1', name: 'MMG Kinsevere' },
  { id: 'c5', name: 'Tenke Fungurume' },
];

// --- CONTEXTES ---
interface AuthContextType {
  isLogged: boolean; user: any; login: (userData: any) => void; logout: () => void;
  isSuperAdmin: boolean; activeCompanyId: string | null; activeCompanyName: string | null;
  setActiveCompanyId: (id: string) => void;
}
const AuthContext = createContext<AuthContextType | any>(null);
export const useAuth = () => useContext(AuthContext);

// --- LAYOUT ---
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLogged, setIsLogged] = useState(BYPASS_MODE); // Initialisé à true si BYPASS
  const [user, setUser] = useState<any>(BYPASS_MODE ? { name: "Maître Zeus", email: SUPER_ADMIN_EMAIL } : null);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark'); // Mode sombre impérial par défaut
  const [activeCompanyId, setActiveCompanyIdState] = useState<string | null>('c1');

  useEffect(() => {
    if (!BYPASS_MODE) {
      const session = localStorage.getItem('safeequip_session');
      if (session) {
        setUser(JSON.parse(session));
        setIsLogged(true);
      }
    }
  }, []);

  const logout = () => {
    localStorage.clear();
    setIsLogged(false);
    router.push('/login');
  };

  const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL || BYPASS_MODE;
  const activeCompanyName = ALL_COMPANIES.find(c => c.id === activeCompanyId)?.name || "Tenke Fungurume";

  // --- NAVIGATION COMPLETE (AUDIT: 33 pages) ---
  const navigation = [
    {
      section: "🔱 ZEUS COMMAND",
      items: [
        { name: '💎 ASSETFORCE', href: '/watchtower/assetforce', icon: Diamond, premium: true },
        { name: '📋 Handover', href: '/watchtower/handover', icon: ClipboardCheck },
        { name: 'Finance & Crédits', href: '/watchtower', icon: DollarSign },
        { name: 'Super Admin', href: '/super-admin', icon: Building2 },
      ]
    },
    {
      section: "Vue Globale",
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
        { name: 'Rapports & Stats', href: '/reports', icon: BarChart3 },
      ]
    },
    {
      section: "Planning & Capacités",
      items: [
        { name: 'Planning', href: '/planning', icon: ClipboardCheck },
        { name: 'Strategic Planning', href: '/strategic-planning', icon: Activity },
        { name: 'Stratégie & Matrice', href: '/strategic-matrix', icon: LayoutGrid },
        { name: 'Skills Matrix', href: '/skills-matrix', icon: BarChart3 },
      ]
    },
    {
      section: "Opérations Formation",
      items: [
        { name: 'Formations', href: '/formations', icon: FileBadge },
        { name: 'Mon Espace', href: '/formateur', icon: Shield },
        { name: 'Trainer Dashboard', href: '/trainer-dashboard', icon: LayoutGrid },
        { name: 'Supervision Formateur', href: '/supervision-formateur', icon: Activity },
        { name: 'Registre (Attendance)', href: '/attendance', icon: ClipboardCheck },
        { name: 'Librairie', href: '/learning-library', icon: Database },
      ]
    },
    {
      section: "Coach HSE",
      items: [
        { name: 'Dashboard HSE', href: '/hse/dashboard', icon: Shield },
        { name: 'HSE Officer', href: '/hse-officer', icon: Shield },
        { name: 'HSE Supervision', href: '/hse-supervision', icon: Activity },
        { name: 'Incidents', href: '/hse/incidents', icon: Activity },
        { name: 'HSE Data', href: '/hse/data', icon: Database },
      ]
    },
    {
      section: "Permis & Validité",
      items: [
        { name: 'Permis', href: '/permits', icon: FileBadge },
        { name: 'Policy Engine', href: '/policy-engine', icon: Settings },
      ]
    },
    {
      section: "Data & Config",
      items: [
        { name: 'Master Data', href: '/master-data', icon: Database },
        { name: 'Archive Master', href: '/archive-master', icon: Database },
        { name: 'Internal Details', href: '/internal-details', icon: ClipboardCheck },
        { name: 'Configuration', href: '/settings', icon: Settings },
      ]
    }
  ];

  return (
    <html lang="fr">
      <body className={`${inter.className} ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="flex min-h-screen">

          {/* SIDEBAR */}
          <aside className="w-72 bg-[#0f172a] text-white flex flex-col fixed h-full z-40 border-r border-slate-800">
            <div className="p-8">
              <h1 className="text-2xl font-black bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent tracking-tighter">
                SafeEquip Demo<span className="text-white/20 font-light">.</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1">Mining Management</p>
            </div>

            <nav className="flex-1 px-4 space-y-8 overflow-y-auto">
              {navigation.map((group, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className={`px-4 text-[10px] font-black uppercase tracking-[0.2em] ${group.section.includes('ZEUS') ? 'text-amber-400' : 'text-slate-500'}`}>
                    {group.section}
                  </h3>
                  {group.items.map((item) => (
                    <Link key={item.href} href={item.href} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${pathname === item.href ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800'}`}>
                      <item.icon size={20} className={item.premium ? 'text-amber-400' : ''} />
                      <span className="text-sm font-bold">{item.name}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </nav>

            <div className="p-6 border-t border-slate-800">
              <button onClick={logout} className="flex items-center gap-3 text-slate-500 hover:text-red-400 transition-colors">
                <LogOut size={18} /> <span className="text-xs font-bold">Déconnexion</span>
              </button>
            </div>
          </aside>

          {/* CONTENU */}
          <main className="flex-1 ml-72 p-8">
            {children}
          </main>

        </div>
      </body>
    </html>
  );
}