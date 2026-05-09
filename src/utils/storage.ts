import type { Calculation, Threat, CostItem } from '../types';

const STORAGE_KEY = 'tco_calculations';

function generateId(): string {
    return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(36);
}

/**
 * Получить все расчеты из localStorage
 */
export function getCalculations(): Calculation[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];

    const parsed = JSON.parse(data);
    return parsed.map((calc: any) => ({
        ...calc,
        date: new Date(calc.date),
        costItems: (calc.costItems || []).map((item: any) => ({
            ...item,
            period: item.period || (item.isOneTime ? 'total' : 'year')
        })),
        threats: calc.threats || []
    }));
}

/**
 * Сохранить расчеты в localStorage
 */
export function saveCalculations(calculations: Calculation[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(calculations));
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('tco-calculations-changed'));
    }
}

/**
 * Получить предустановленные статьи затрат
 */
function getDefaultCostItems(): CostItem[] {
    return [
        { id: generateId(), name: 'Лицензии', amount: 0, isOneTime: true, period: 'total', notes: 'Приобретение лицензий на ПО СЗИ' },
        { id: generateId(), name: 'Оборудование', amount: 0, isOneTime: true, period: 'total', notes: 'Серверы, HSM, сетевое оборудование' },
        { id: generateId(), name: 'Поддержка', amount: 0, isOneTime: false, period: 'year', notes: 'Ежегодное продление технической поддержки' },
        { id: generateId(), name: 'Персонал', amount: 0, isOneTime: false, period: 'year', notes: 'Заработная плата администраторов безопасности' },
        { id: generateId(), name: 'Обучение', amount: 0, isOneTime: false, period: 'year', notes: 'Повышение квалификации сотрудников' }
    ];
}

/**
 * Добавить новый расчет
 */
export function addCalculation(data: {
    name: string;
    periodYears: number;
    notes?: string;
    costItems?: CostItem[];
}): Calculation {
    const newCalculation: Calculation = {
        id: generateId(),
        name: data.name,
        date: new Date(),
        periodYears: data.periodYears,
        notes: data.notes,
        costItems: data.costItems || getDefaultCostItems(),
        threats: []
    };

    const calculations = getCalculations();
    calculations.unshift(newCalculation);
    saveCalculations(calculations);

    return newCalculation;
}

/**
 * Обновить существующий расчет
 */
export function updateCalculation(id: string, updates: Partial<Calculation>): Calculation | null {
    const calculations = getCalculations();
    const index = calculations.findIndex(c => c.id === id);
    if (index === -1) return null;

    calculations[index] = { ...calculations[index], ...updates };
    saveCalculations(calculations);

    return calculations[index];
}

/**
 * Удалить расчет
 */
export function deleteCalculation(id: string): void {
    const calculations = getCalculations();
    const filtered = calculations.filter(c => c.id !== id);
    saveCalculations(filtered);
}

/**
 * Получить расчет по ID
 */
export function getCalculationById(id: string): Calculation | null {
    const calculations = getCalculations();
    return calculations.find(c => c.id === id) || null;
}

/**
 * Добавить статью затрат
 */
export function addCostItem(calculationId: string, item: Omit<CostItem, 'id'>): CostItem | null {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return null;

    const newItem: CostItem = {
        ...item,
        id: generateId()
    };

    calculations[calcIndex].costItems.push(newItem);
    saveCalculations(calculations);

    return newItem;
}

/**
 * Обновить статью затрат
 */
export function updateCostItem(calculationId: string, itemId: string, updates: Partial<CostItem>): CostItem | null {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return null;

    const itemIndex = calculations[calcIndex].costItems.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return null;

    const updatedItem = { ...calculations[calcIndex].costItems[itemIndex], ...updates };
    calculations[calcIndex].costItems[itemIndex] = updatedItem;
    saveCalculations(calculations);

    return updatedItem;
}

/**
 * Удалить статью затрат
 */
export function deleteCostItem(calculationId: string, itemId: string): void {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return;

    calculations[calcIndex].costItems = calculations[calcIndex].costItems.filter(i => i.id !== itemId);
    saveCalculations(calculations);
}

/**
 * Добавить угрозу
 */
export function addThreat(calculationId: string, threat: Omit<Threat, 'id'>): Threat | null {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return null;

    const newThreat: Threat = {
        ...threat,
        id: generateId()
    };

    calculations[calcIndex].threats.push(newThreat);
    saveCalculations(calculations);

    return newThreat;
}

/**
 * Обновить угрозу
 */
export function updateThreat(calculationId: string, threatId: string, updates: Partial<Threat>): Threat | null {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return null;

    const threatIndex = calculations[calcIndex].threats.findIndex(t => t.id === threatId);
    if (threatIndex === -1) return null;

    const updatedThreat = { ...calculations[calcIndex].threats[threatIndex], ...updates };
    calculations[calcIndex].threats[threatIndex] = updatedThreat;
    saveCalculations(calculations);

    return updatedThreat;
}

/**
 * Удалить угрозу
 */
export function deleteThreat(calculationId: string, threatId: string): void {
    const calculations = getCalculations();
    const calcIndex = calculations.findIndex(c => c.id === calculationId);
    if (calcIndex === -1) return;

    calculations[calcIndex].threats = calculations[calcIndex].threats.filter(t => t.id !== threatId);
    saveCalculations(calculations);
}
