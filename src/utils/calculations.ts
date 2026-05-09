import type { Calculation, CostPeriod, TCOResult, Threat } from '../types';

export function formatCostPeriodLabel(period: CostPeriod): string {
    switch (period) {
        case 'month':
            return 'За месяц';
        case 'year':
            return 'За год';
        case 'total':
            return 'За весь период';
        default:
            return period;
    }
}

/**
 * Расчет TCO с гибкими статьями затрат
 */
export function calculateTCO(calc: Calculation): TCOResult {
    let capexTotal = 0;
    let opexTotal = 0;
    const breakdown: { name: string; value: number; type: 'capex' | 'opex' }[] = [];

    calc.costItems.forEach(item => {
        let effectiveAmount = item.amount;

        if (!item.isOneTime) {
            // Для OPEX пересчитываем в зависимости от периода
            switch (item.period) {
                case 'month':
                    effectiveAmount = item.amount * 12 * calc.periodYears;
                    break;
                case 'year':
                    effectiveAmount = item.amount * calc.periodYears;
                    break;
                case 'total':
                    effectiveAmount = item.amount;
                    break;
                default:
                    effectiveAmount = item.amount * calc.periodYears;
            }
        } else {
            // Для CAPEX всегда total
            effectiveAmount = item.amount;
        }

        if (item.isOneTime) {
            capexTotal += effectiveAmount;
            breakdown.push({ name: item.name, value: effectiveAmount, type: 'capex' });
        } else {
            opexTotal += effectiveAmount;
            breakdown.push({ name: item.name, value: effectiveAmount, type: 'opex' });
        }
    });

    const total = capexTotal + opexTotal;
    const annual = calc.periodYears > 0 ? total / calc.periodYears : total;
    const capexShare = total > 0 ? (capexTotal / total) * 100 : 0;
    const opexShare = total > 0 ? (opexTotal / total) * 100 : 0;

    return { capexTotal, opexTotal, total, annual, capexShare, opexShare, breakdown };
}

/**
 * Расчет суммарных рисков и ROSI
 */
export function calculateRisks(threats: Threat[], tcoTotal: number) {
    const totalRiskBefore = threats.reduce((sum, t) => sum + (t.probabilityBefore * t.loss), 0);
    const totalRiskAfter = threats.reduce((sum, t) => sum + (t.probabilityAfter * t.loss), 0);
    const riskReduction = totalRiskBefore - totalRiskAfter;

    const rosi = tcoTotal > 0 ? ((riskReduction - tcoTotal) / tcoTotal) * 100 : null;

    return { totalRiskBefore, totalRiskAfter, riskReduction, rosi };
}

/**
 * Форматирование валюты
 */
export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        maximumFractionDigits: 0
    }).format(value);
}

/**
 * Форматирование вероятности в проценты
 */
export function formatProbability(value: number): string {
    return `${Math.round(value * 100)}%`;
}

/**
 * Форматирование больших чисел для осей графиков
 */
export function formatYAxisValue(value: number): string {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}M`;
    } else if (value >= 1_000) {
        return `${Math.round(value / 1_000)}K`;
    } else {
        return String(Math.round(value));
    }
}
