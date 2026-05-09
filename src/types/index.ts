// Период, за который указана сумма для OPEX (для CAPEX всегда 'total')
export type CostPeriod = 'month' | 'year' | 'total';

// Тип для статьи затрат
export interface CostItem {
    id: string;
    name: string;
    amount: number;          // сумма за указанный период
    isOneTime: boolean;      // true = CAPEX (разовые), false = OPEX (периодические)
    period: CostPeriod;      // для CAPEX только 'total'
    notes?: string;
}

// Тип для угрозы
export interface Threat {
    id: string;
    name: string;
    probabilityBefore: number;  // 0..1
    probabilityAfter: number;   // 0..1
    loss: number;               // ущерб в рублях
    notes?: string;
}

// Тип для расчета
export interface Calculation {
    id: string;
    name: string;
    date: Date;
    periodYears: number;
    notes?: string;

    // Гибкие статьи затрат
    costItems: CostItem[];     // вместо фиксированных полей

    // Связь с угрозами
    threats: Threat[];
}

// Результат расчета TCO
export interface TCOResult {
    capexTotal: number;      // сумма всех разовых затрат
    opexTotal: number;       // сумма всех ежегодных × период
    total: number;           // общий TCO
    annual: number;          // среднегодовой TCO
    capexShare: number;      // доля CAPEX в %
    opexShare: number;       // доля OPEX в %
    breakdown: {             // детализация для графиков
        name: string;
        value: number;
        type: 'capex' | 'opex';
    }[];
}
