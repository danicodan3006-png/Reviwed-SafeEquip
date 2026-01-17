'use client';

import React from 'react';
import { useLanguage, LANGUAGE_FLAGS, AVAILABLE_LANGUAGES, Language } from '@/lib/LanguageContext';
import { Globe } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════
// SafeEquip - Language Switcher Component
// Reusable dropdown for changing language across the app
// ═══════════════════════════════════════════════════════════════

interface LanguageSwitcherProps {
    variant?: 'dropdown' | 'buttons' | 'minimal';
    className?: string;
    showLabel?: boolean;
}

export function LanguageSwitcher({
    variant = 'buttons',
    className = '',
    showLabel = false
}: LanguageSwitcherProps) {
    const { language, setLanguage } = useLanguage();

    if (variant === 'minimal') {
        return (
            <div className={`flex items-center gap-1 ${className}`}>
                {AVAILABLE_LANGUAGES.map((lang) => (
                    <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={`text-lg transition-all ${language === lang
                                ? 'scale-110 opacity-100'
                                : 'opacity-50 hover:opacity-80'
                            }`}
                        title={LANGUAGE_FLAGS[lang].name}
                    >
                        {LANGUAGE_FLAGS[lang].flag}
                    </button>
                ))}
            </div>
        );
    }

    if (variant === 'buttons') {
        return (
            <div className={`flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1 ${className}`}>
                {AVAILABLE_LANGUAGES.map((lang) => (
                    <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-bold transition-all ${language === lang
                                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                        title={LANGUAGE_FLAGS[lang].name}
                    >
                        <span>{LANGUAGE_FLAGS[lang].flag}</span>
                        <span>{lang}</span>
                    </button>
                ))}
            </div>
        );
    }

    // Dropdown variant
    return (
        <div className={`relative inline-block ${className}`}>
            <div className="flex items-center gap-2">
                {showLabel && (
                    <Globe size={16} className="text-slate-400" />
                )}
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="appearance-none bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 pr-8 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    title="Select language"
                >
                    {AVAILABLE_LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                            {LANGUAGE_FLAGS[lang].flag} {LANGUAGE_FLAGS[lang].name}
                        </option>
                    ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
// Compact inline language toggle (for headers)
// ═══════════════════════════════════════════════════════════════

export function LanguageToggle({ className = '' }: { className?: string }) {
    const { language, setLanguage } = useLanguage();

    // Cycle through languages
    const nextLanguage = () => {
        const currentIndex = AVAILABLE_LANGUAGES.indexOf(language);
        const nextIndex = (currentIndex + 1) % AVAILABLE_LANGUAGES.length;
        setLanguage(AVAILABLE_LANGUAGES[nextIndex]);
    };

    return (
        <button
            onClick={nextLanguage}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition ${className}`}
            title={`Current: ${LANGUAGE_FLAGS[language].name}. Click to change.`}
        >
            <span className="text-lg">{LANGUAGE_FLAGS[language].flag}</span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{language}</span>
        </button>
    );
}
