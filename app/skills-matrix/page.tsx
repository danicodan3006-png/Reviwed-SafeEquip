"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SkillsMatrixRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/strategic-matrix');
    }, [router]);

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-slate-400 text-sm">Redirection vers Stratégie & Matrice...</p>
            </div>
        </div>
    );
}
