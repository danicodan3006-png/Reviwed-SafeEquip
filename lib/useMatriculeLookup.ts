// FICHIER : lib/useMatriculeLookup.ts
// Hook for automatic matricule-based agent lookup in forms

import { useState, useCallback } from 'react';
import { lookupAgentByMatricule, Agent } from './masterData';

export interface MatriculeLookupResult {
    loading: boolean;
    found: boolean;
    agent: Agent | null;
    error: string | null;
}

export interface MatriculeLookupHook {
    result: MatriculeLookupResult;
    lookup: (matricule: string, companyId?: string) => void;
    reset: () => void;
}

/**
 * Hook for auto-filling agent details from matricule input
 * Usage:
 * const { result, lookup, reset } = useMatriculeLookup();
 * 
 * // On matricule input change:
 * lookup(matriculeValue, userCompanyId);
 * 
 * // Access auto-filled data:
 * if (result.found) {
 *   setFormData({ 
 *     name: result.agent.fullName,
 *     function: result.agent.function,
 *     company: result.agent.companyName 
 *   });
 * }
 */
export function useMatriculeLookup(): MatriculeLookupHook {
    const [result, setResult] = useState<MatriculeLookupResult>({
        loading: false,
        found: false,
        agent: null,
        error: null,
    });

    const lookup = useCallback((matricule: string, companyId?: string) => {
        if (!matricule || matricule.length < 3) {
            setResult({ loading: false, found: false, agent: null, error: null });
            return;
        }

        setResult(prev => ({ ...prev, loading: true }));

        // Simulate slight delay for realistic UX
        setTimeout(() => {
            const agent = lookupAgentByMatricule(matricule, companyId);

            if (agent) {
                setResult({
                    loading: false,
                    found: true,
                    agent,
                    error: null,
                });
            } else {
                setResult({
                    loading: false,
                    found: false,
                    agent: null,
                    error: 'Matricule non trouvé dans la base de données',
                });
            }
        }, 300);
    }, []);

    const reset = useCallback(() => {
        setResult({ loading: false, found: false, agent: null, error: null });
    }, []);

    return { result, lookup, reset };
}

/**
 * Debounced matricule lookup for input fields
 */
export function useDebouncedMatriculeLookup(delay = 500): MatriculeLookupHook {
    const [result, setResult] = useState<MatriculeLookupResult>({
        loading: false,
        found: false,
        agent: null,
        error: null,
    });
    const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

    const lookup = useCallback((matricule: string, companyId?: string) => {
        // Clear previous timeout
        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        if (!matricule || matricule.length < 3) {
            setResult({ loading: false, found: false, agent: null, error: null });
            return;
        }

        setResult(prev => ({ ...prev, loading: true }));

        // Debounce lookup
        const newTimeoutId = setTimeout(() => {
            const agent = lookupAgentByMatricule(matricule, companyId);

            if (agent) {
                setResult({
                    loading: false,
                    found: true,
                    agent,
                    error: null,
                });
            } else {
                setResult({
                    loading: false,
                    found: false,
                    agent: null,
                    error: 'Matricule non trouvé',
                });
            }
        }, delay);

        setTimeoutId(newTimeoutId);
    }, [delay, timeoutId]);

    const reset = useCallback(() => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        setResult({ loading: false, found: false, agent: null, error: null });
    }, [timeoutId]);

    return { result, lookup, reset };
}

export default useMatriculeLookup;
