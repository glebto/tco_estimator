import { useState, useEffect, useCallback } from 'react';
import type { Calculation } from '../types';
import { getCalculations, deleteCalculation } from '../utils/storage';

export function useCalculations() {
    const [calculations, setCalculations] = useState<Calculation[]>([]);
    const [loading, setLoading] = useState(true);

    const loadCalculations = useCallback(() => {
        setCalculations(getCalculations());
        setLoading(false);
    }, []);

    const removeCalculation = useCallback((id: string) => {
        deleteCalculation(id);
        setCalculations(prev => prev.filter(c => c.id !== id));
    }, []);

    const refresh = useCallback(() => {
        loadCalculations();
    }, [loadCalculations]);

    useEffect(() => {
        loadCalculations();
    }, [loadCalculations]);

    return { calculations, loading, removeCalculation, refresh };
}
