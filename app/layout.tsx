"use client";

import './globals.css';
import { Inter } from 'next/font/google';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, createContext, useContext } from 'react';
import Sidebar from '@/components/Sidebar';
import { TenantProvider } from '@/lib/TenantProvider';
import { LanguageProvider } from '@/lib/LanguageContext';

const inter = Inter({ subsets: ['latin'] });

// --- CONFIGURATION MODE DEV ---
const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
const BYPASS_MODE = true; // FORCE L'ACCÈS TOTAL SANS LOGIN

// --- CONTEXTE AUTH SIMPLIFIÉ ---
interface AuthContextType {
  isLogged: boolean;
  user: any;
  login: (userData: any) => void;
  logout: () => void;
  isSuperAdmin: boolean;
}
const AuthContext = createContext<AuthContextType | any>(null);
export const useAuth = () => useContext(AuthContext);

// Pages publiques sans sidebar
const PUBLIC_PAGES = ['/', '/login', '/register', '/forgot-password'];

// --- LAYOUT ---
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLogged, setIsLogged] = useState(BYPASS_MODE);
  const [user, setUser] = useState<any>(BYPASS_MODE ? { name: "Maître Zeus", email: SUPER_ADMIN_EMAIL } : null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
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

  // Déterminer si on doit afficher la sidebar
  const isPublicPage = PUBLIC_PAGES.includes(pathname);
  const showSidebar = !isPublicPage && mounted;

  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-900 text-white`} suppressHydrationWarning>
        <LanguageProvider>
          <AuthContext.Provider value={{ isLogged, user, login: setUser, logout, isSuperAdmin }}>
            <TenantProvider>

              {/* LAYOUT AVEC SIDEBAR (pages protégées) */}
              {showSidebar ? (
                <div className="flex min-h-screen">
                  <Sidebar />
                  <main className="flex-1 ml-72 min-h-screen bg-slate-50">
                    {children}
                  </main>
                </div>
              ) : (
                /* LAYOUT SANS SIDEBAR (pages publiques) */
                <main className="min-h-screen">
                  {children}
                </main>
              )}

            </TenantProvider>
          </AuthContext.Provider>
        </LanguageProvider>
      </body>
    </html>
  );
}
