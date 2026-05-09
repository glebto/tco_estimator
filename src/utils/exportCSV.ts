import type { Calculation, CostItem } from '../types';
import { calculateRisks, calculateTCO, formatCostPeriodLabel } from './calculations';

function escapeCsvField(value: string): string {
    if (/[",\r\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

/** Числа для CSV: десятичный разделитель — точка (совместимость с Excel). */
function formatNumberPlain(value: number, fractionDigits = 2): string {
    if (!Number.isFinite(value)) {
        return '0';
    }
    return value.toFixed(fractionDigits);
}

function formatMoneyPlain(value: number): string {
    if (!Number.isFinite(value)) {
        return '0';
    }
    const rounded = Math.round(value * 100) / 100;
    if (Number.isInteger(rounded)) {
        return String(rounded);
    }
    return formatNumberPlain(rounded, 2);
}

function formatPercentPlain(value: number, fractionDigits = 1): string {
    return formatNumberPlain(value, fractionDigits);
}

function effectiveOpexTotalForItem(item: CostItem, periodYears: number): number {
    if (item.isOneTime) {
        return item.amount;
    }
    switch (item.period) {
        case 'month':
            return item.amount * 12 * periodYears;
        case 'year':
            return item.amount * periodYears;
        case 'total':
            return item.amount;
        default:
            return item.amount * periodYears;
    }
}

/**
 * Полный CSV-отчёт по расчёту: TCO, угрозы, ROSI, аналитика по угрозам, детализация затрат.
 */
export function generateCSV(calculation: Calculation): string {
    const sep = ',';
    const rows: string[] = [];

    const tcoResult = calculateTCO(calculation);
    const risksResult = calculateRisks(calculation.threats, tcoResult.total);

    const pushRow = (cells: (string | number)[]) => {
        rows.push(
            cells
                .map((c) => (typeof c === 'number' ? String(c) : escapeCsvField(c)))
                .join(sep)
        );
    };

    // --- Метаданные ---
    rows.push('=== МЕТАДАННЫЕ РАСЧЁТА ===');
    pushRow(['Параметр', 'Значение']);
    pushRow(['Название расчёта', calculation.name || '']);
    pushRow(['Дата', new Date(calculation.date).toLocaleDateString('ru-RU')]);
    pushRow(['Период оценки (лет)', formatNumberPlain(calculation.periodYears, 2)]);
    if (calculation.notes) {
        pushRow(['Заметки', calculation.notes]);
    }
    rows.push('');

    // --- TCO ---
    rows.push('=== РЕЗУЛЬТАТЫ TCO ===');
    pushRow(['Показатель', 'Значение (руб)', 'Дополнительно']);
    pushRow(['CAPEX (разовые затраты)', formatMoneyPlain(tcoResult.capexTotal), `${formatPercentPlain(tcoResult.capexShare, 1)}% от общего TCO`]);
    pushRow(['OPEX (за период оценки)', formatMoneyPlain(tcoResult.opexTotal), `${formatPercentPlain(tcoResult.opexShare, 1)}% от общего TCO`]);
    pushRow(['Общий TCO за период', formatMoneyPlain(tcoResult.total), '']);
    pushRow(['Среднегодовой TCO', formatMoneyPlain(tcoResult.annual), `за ${formatNumberPlain(calculation.periodYears, 2)} г.`]);
    rows.push('');

    // --- Статьи затрат (кратко) ---
    rows.push('=== СТАТЬИ ЗАТРАТ (ИСХОДНЫЕ ДАННЫЕ) ===');
    pushRow(['Название', 'Сумма в источнике (руб)', 'Тип', 'Период оплаты', 'Заметки']);
    for (const item of calculation.costItems || []) {
        const typeLabel = item.isOneTime ? 'CAPEX' : 'OPEX';
        const periodCell = item.isOneTime ? '—' : formatCostPeriodLabel(item.period);
        pushRow([
            item.name,
            formatMoneyPlain(item.amount),
            typeLabel,
            periodCell,
            item.notes || ''
        ]);
    }
    rows.push('');

    // --- Угрозы (исходные) ---
    rows.push('=== УГРОЗЫ (ИСХОДНЫЕ ДАННЫЕ) ===');
    if ((calculation.threats || []).length === 0) {
        pushRow(['Угрозы не заданы', '—', '—', '—', '—']);
    } else {
        pushRow(['Название', 'Вероятность ДО', 'Вероятность ПОСЛЕ', 'Ущерб (руб)', 'Заметки']);
        for (const t of calculation.threats) {
            pushRow([
                t.name,
                formatPercentPlain(t.probabilityBefore * 100, 2),
                formatPercentPlain(t.probabilityAfter * 100, 2),
                formatMoneyPlain(t.loss),
                t.notes || ''
            ]);
        }
    }
    rows.push('');

    // --- Итоги по рискам ---
    rows.push('=== ИТОГИ ПО РИСКАМ (СУММАРНО) ===');
    pushRow(['Показатель', 'Значение (руб)']);
    pushRow(['Суммарный риск ДО внедрения СЗИ', formatMoneyPlain(risksResult.totalRiskBefore)]);
    pushRow(['Суммарный риск ПОСЛЕ внедрения СЗИ', formatMoneyPlain(risksResult.totalRiskAfter)]);
    pushRow(['Снижение риска (абсолютное)', formatMoneyPlain(risksResult.riskReduction)]);
    pushRow([
        'ROSI (%)',
        risksResult.rosi !== null ? formatPercentPlain(risksResult.rosi, 2) : '—'
    ]);
    pushRow([
        'Формула ROSI',
        '(Суммарное снижение риска − TCO) / TCO × 100%'
    ]);
    rows.push('');

    // --- Детальный расчёт ожидаемого ущерба по угрозам ---
    rows.push('=== ДЕТАЛЬНЫЙ РАСЧЁТ РИСКА ПО УГРОЗАМ ===');
    pushRow(['Название', 'Риск ДО (руб)', 'Риск ПОСЛЕ (руб)', 'Формула ДО', 'Формула ПОСЛЕ']);
    if ((calculation.threats || []).length === 0) {
        pushRow(['—', '—', '—', 'Нет угроз', '']);
    }
    for (const t of calculation.threats || []) {
        const rb = t.probabilityBefore * t.loss;
        const ra = t.probabilityAfter * t.loss;
        pushRow([
            t.name,
            formatMoneyPlain(rb),
            formatMoneyPlain(ra),
            `${formatPercentPlain(t.probabilityBefore * 100, 2)}% × ${formatMoneyPlain(t.loss)}`,
            `${formatPercentPlain(t.probabilityAfter * 100, 2)}% × ${formatMoneyPlain(t.loss)}`
        ]);
    }
    rows.push('');

    // --- Анализ эффективности по угрозам ---
    rows.push('=== АНАЛИЗ ЭФФЕКТИВНОСТИ ПО УГРОЗАМ ===');
    const totalReduction = risksResult.riskReduction;
    pushRow([
        'Название угрозы',
        'Риск ДО (руб)',
        'Риск ПОСЛЕ (руб)',
        'Снижение (руб)',
        'Снижение от исходного риска (%)',
        'Доля в общем снижении (%)',
        'Условная доля TCO на угрозу (руб)',
        'Снижение риска на 1 руб. условных затрат (усл. ед.)'
    ]);

    if ((calculation.threats || []).length === 0) {
        pushRow(['Нет угроз', '—', '—', '—', '—', '—', '—', '—']);
    }
    for (const threat of calculation.threats || []) {
        const riskBefore = threat.probabilityBefore * threat.loss;
        const riskAfter = threat.probabilityAfter * threat.loss;
        const reduction = riskBefore - riskAfter;
        const reductionPercent = riskBefore > 0 ? (reduction / riskBefore) * 100 : 0;
        const share = totalReduction > 0 ? (reduction / totalReduction) * 100 : 0;
        const allocatedTco =
            totalReduction > 0 ? (reduction / totalReduction) * tcoResult.total : 0;
        const efficiencyPerRub = allocatedTco > 0 ? reduction / allocatedTco : 0;

        pushRow([
            threat.name,
            formatMoneyPlain(riskBefore),
            formatMoneyPlain(riskAfter),
            formatMoneyPlain(reduction),
            formatPercentPlain(reductionPercent, 1),
            formatPercentPlain(share, 1),
            formatMoneyPlain(allocatedTco),
            formatNumberPlain(efficiencyPerRub, 4)
        ]);
    }
    rows.push('');

    // --- Оценка ROSI и рекомендации ---
    rows.push('=== ОЦЕНКА ЭФФЕКТИВНОСТИ ИНВЕСТИЦИЙ (ROSI) ===');
    if (risksResult.rosi !== null) {
        let grade = '';
        let recommendation = '';
        if (risksResult.rosi > 20) {
            grade = 'Высокая эффективность';
            recommendation = 'Инвестиции значительно окупаются. Рекомендуется тиражирование подхода.';
        } else if (risksResult.rosi >= 0) {
            grade = 'Средняя эффективность';
            recommendation = 'Инвестиции окупаются, но есть резерв для оптимизации затрат.';
        } else {
            grade = 'Низкая эффективность';
            recommendation =
                'Инвестиции не окупаются. Пересмотрите состав СЗИ, вероятности угроз или величину ущерба.';
        }
        pushRow(['Оценка по ROSI', grade]);
        pushRow(['Рекомендация', recommendation]);
        pushRow(['ROSI (%)', formatPercentPlain(risksResult.rosi, 2)]);

        const requiredReductionForBreakeven = tcoResult.total;
        const currentReduction = risksResult.riskReduction;
        const deficit = requiredReductionForBreakeven - currentReduction;

        pushRow([
            'Минимальное суммарное снижение риска для ROSI = 0% (окупаемость)',
            formatMoneyPlain(requiredReductionForBreakeven),
            'Должно быть не меньше TCO'
        ]);
        pushRow(['Фактическое снижение риска', formatMoneyPlain(currentReduction), '']);

        if (deficit > 0) {
            pushRow([
                'Дефицит снижения риска до окупаемости',
                formatMoneyPlain(deficit),
                'Необходимо дополнительно снизить ожидаемый риск или снизить TCO'
            ]);
        } else {
            pushRow([
                'Запас по снижению риска относительно точки безубыточности',
                formatMoneyPlain(-deficit),
                'Снижение риска превышает TCO'
            ]);
        }
    } else {
        pushRow(['ROSI', '—', 'Нет данных по угрозам или TCO = 0']);
    }
    rows.push('');

    // --- Детализация статей затрат по периодам ---
    rows.push('=== ДЕТАЛИЗАЦИЯ СТАТЕЙ ЗАТРАТ ПО ПЕРИОДАМ ===');
    pushRow([
        'Название',
        'Тип',
        'Период оплаты',
        'Сумма в источнике (руб)',
        'Итог за горизонт оценки (руб)',
        'Вклад в CAPEX/OPEX (%)'
    ]);

    for (const item of calculation.costItems || []) {
        const totalForHorizon = effectiveOpexTotalForItem(item, calculation.periodYears);
        const isCapex = item.isOneTime;
        const denom = isCapex ? tcoResult.capexTotal : tcoResult.opexTotal;
        const contributionPct =
            denom > 0 ? (totalForHorizon / denom) * 100 : 0;

        pushRow([
            item.name,
            isCapex ? 'CAPEX' : 'OPEX',
            item.isOneTime ? 'разовая (CAPEX)' : formatCostPeriodLabel(item.period),
            formatMoneyPlain(item.amount),
            formatMoneyPlain(totalForHorizon),
            formatPercentPlain(contributionPct, 1)
        ]);
    }

    rows.push('');
    rows.push('=== СВОДКА ПО ВЛИЯНИЮ ПЕРИОДОВ НА OPEX ===');
    pushRow([
        'Итого OPEX за горизонт (сумма статей)',
        formatMoneyPlain(tcoResult.opexTotal),
        'Сумма итоговых значений по OPEX-статьям с учётом месяц/год/весь период'
    ]);
    pushRow([
        'Итого CAPEX',
        formatMoneyPlain(tcoResult.capexTotal),
        'Разовые затраты без масштабирования по годам'
    ]);
    rows.push('');

    const body = rows.join('\r\n');
    return '\uFEFF' + body;
}

export function defaultCalculationCsvFilename(calculation: Calculation): string {
    return `tco-${(calculation.name || 'export').replace(/[\\/:*?"<>|]+/g, '_').trim().slice(0, 120)}.csv`;
}

export function downloadCSV(csv: string, filename?: string): void {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'tco-export.csv';
    a.click();
    URL.revokeObjectURL(url);
}

/** @deprecated Используйте generateCSV */
export function buildCalculationCsv(calculation: Calculation): string {
    return generateCSV(calculation);
}

export function downloadCalculationCsv(calculation: Calculation, filename?: string): void {
    downloadCSV(generateCSV(calculation), filename || defaultCalculationCsvFilename(calculation));
}
