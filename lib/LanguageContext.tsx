'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKeys } from './translations';

// ═══════════════════════════════════════════════════════════════
// SafeEquip - Language Context Provider
// Provides global language state with localStorage persistence
// ═══════════════════════════════════════════════════════════════

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: TranslationKeys;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'safeequip-language';

interface LanguageProviderProps {
    children: ReactNode;
    defaultLanguage?: Language;
}

export function LanguageProvider({ children, defaultLanguage = 'FR' }: LanguageProviderProps) {
    const [language, setLanguageState] = useState<Language>(defaultLanguage);
    const [isHydrated, setIsHydrated] = useState(false);

    // Load language from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
        if (stored && ['FR', 'EN', 'CN'].includes(stored)) {
            setLanguageState(stored);
        }
        setIsHydrated(true);
    }, []);

    // Persist language to localStorage
    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem(STORAGE_KEY, lang);

        // Also update HTML lang attribute for accessibility
        document.documentElement.lang = lang.toLowerCase();
    };

    // Get translations for current language
    const t = translations[language];

    // Prevent hydration mismatch by rendering null until hydrated
    // Or provide default language to avoid flicker
    const value = {
        language,
        setLanguage,
        t,
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

// ═══════════════════════════════════════════════════════════════
// Hook to use language context
// ═══════════════════════════════════════════════════════════════

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (context === undefined) {
        // Return default values if used outside provider (for SSR compatibility)
        return {
            language: 'FR' as Language,
            setLanguage: () => { },
            t: translations.FR,
        };
    }

    return context;
}

// ═══════════════════════════════════════════════════════════════
// Language flag components
// ═══════════════════════════════════════════════════════════════

export const LANGUAGE_FLAGS: Record<Language, { flag: string; name: string }> = {
    FR: { flag: '🇫🇷', name: 'Français' },
    EN: { flag: '🇬🇧', name: 'English' },
    CN: { flag: '🇨🇳', name: '中文' },
};

export const AVAILABLE_LANGUAGES: Language[] = ['FR', 'EN', 'CN'];

// Re-export types
export type { Language };
