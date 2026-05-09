import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Calculation, Threat } from '../types';
import { getCalculationById, deleteCalculation, addThreat, updateThreat, deleteThreat } from '../utils/storage';
import { calculateTCO, calculateRisks, formatCostPeriodLabel, formatCurrency, formatYAxisValue } from '../utils/calculations';
import { defaultCalculationCsvFilename, downloadCSV, generateCSV } from '../utils/exportCSV';
import { ThreatsManager } from '../components/ThreatsManager';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import {
    Calculator,
    Calendar,
    TrendingUp,
    Repeat,
    FileDown,
    Pencil,
    Trash2,
    Wallet,
    PieChart as PieChartIcon,
    BadgePercent
} from 'lucide-react';

export const CalculationViewPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [calculation, setCalculation] = useState<Calculation | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [activeChart, setActiveChart] = useState<'breakdown' | 'capexOpex'>('breakdown');

    useEffect(() => {
        if (!id) {
            navigate('/');
            return;
        }
        const calc = getCalculationById(id);
        if (!calc) {
            navigate('/');
            return;
        }
        setCalculation(calc);
        setLoading(false);
    }, [id, navigate]);

    const handleDelete = () => {
        if (id) {
            deleteCalculation(id);
            navigate('/');
        }
    };

    const handleEdit = () => {
        navigate(`/calculation/${id}/edit`);
    };

    const handleExportCsv = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (calculation) {
            downloadCSV(generateCSV(calculation), defaultCalculationCsvFilename(calculation));
        }
    };

    const handleAddThreat = (threat: Omit<Threat, 'id'>) => {
        if (id) {
            addThreat(id, threat);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    const handleUpdateThreat = (threatId: string, updates: Partial<Threat>) => {
        if (id) {
            updateThreat(id, threatId, updates);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    const handleDeleteThreat = (threatId: string) => {
        if (id) {
            deleteThreat(id, threatId);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    if (loading) {
        return <div className="fade-in app-loading">Загрузка…</div>;
    }

    if (!calculation) {
        return null;
    }

    const tcoResult = calculateTCO(calculation);
    const risksResult = calculateRisks(calculation.threats, tcoResult.total);

    const capexOpexData = [
        { name: 'CAPEX', value: tcoResult.capexTotal },
        { name: 'OPEX', value: tcoResult.opexTotal }
    ].filter((item) => item.value > 0);

    const breakdownData = tcoResult.breakdown.map((item) => ({
        name: item.name,
        value: item.value,
        type: item.type === 'capex' ? 'CAPEX' : 'OPEX'
    }));

    const pieLabel = (props: { name?: string; percent?: number }) => {
        const pct = props.percent != null ? (props.percent * 100).toFixed(0) : '0';
        return `${props.name ?? ''} ${pct}%`;
    };

    return (
        <div className="fade-in app-page">
            <header className="app-header-row">
                <div>
                    <p className="app-kicker">Расчёт TCO</p>
                    <h1 className="app-title">{calculation.name}</h1>
                    <p className="app-subtitle">
                        Создан:{' '}
                        <strong className="text-strong">{new Date(calculation.date).toLocaleDateString('ru-RU')}</strong>
                        {calculation.notes && (
                            <>
                                <span className="app-subtitle-sep"> | </span>
                                {calculation.notes}
                            </>
                        )}
                    </p>
                </div>
                <div className="app-actions">
                    <Button type="button" variant="success" onClick={handleExportCsv}>
                        <FileDown size={18} aria-hidden />
                        Экспорт CSV
                    </Button>
                    <Button type="button" variant="primary" onClick={handleEdit}>
                        <Pencil size={18} aria-hidden />
                        Редактировать
                    </Button>
                    <Button type="button" variant="danger" onClick={() => setShowDeleteConfirm(true)}>
                        <Trash2 size={18} aria-hidden />
                        Удалить
                    </Button>
                </div>
            </header>

            <Card className="app-section" title="Результаты расчёта TCO" icon={<Calculator size={20} aria-hidden />}>
                <div className="metrics-grid">
                    <div className="metric-card">
                        <div className="metric-card__icon metric-card__icon--blue">
                            <Calculator size={24} aria-hidden />
                        </div>
                        <p className="metric-card__label">Общий TCO</p>
                        <p className="metric-card__value metric-card__value--blue">{formatCurrency(tcoResult.total)}</p>
                    </div>
                    <div className="metric-card">
                        <div className="metric-card__icon metric-card__icon--purple">
                            <Calendar size={24} aria-hidden />
                        </div>
                        <p className="metric-card__label">Среднегодовой TCO</p>
                        <p className="metric-card__value metric-card__value--purple">{formatCurrency(tcoResult.annual)}</p>
                    </div>
                    <div className="metric-card">
                        <div className="metric-card__icon metric-card__icon--orange">
                            <TrendingUp size={24} aria-hidden />
                        </div>
                        <p className="metric-card__label">CAPEX</p>
                        <p className="metric-card__value metric-card__value--orange">
                            {formatCurrency(tcoResult.capexTotal)}{' '}
                            <span className="metric-inline-muted">({tcoResult.capexShare.toFixed(1)}%)</span>
                        </p>
                    </div>
                    <div className="metric-card">
                        <div className="metric-card__icon metric-card__icon--green">
                            <Repeat size={24} aria-hidden />
                        </div>
                        <p className="metric-card__label">OPEX</p>
                        <p className="metric-card__value metric-card__value--green">
                            {formatCurrency(tcoResult.opexTotal)}{' '}
                            <span className="metric-inline-muted">({tcoResult.opexShare.toFixed(1)}%)</span>
                        </p>
                    </div>
                </div>
            </Card>

            <Card className="app-section" title="Статьи затрат" icon={<Wallet size={20} aria-hidden />}>
                {calculation.costItems.length === 0 ? (
                    <p className="empty-hint empty-hint--tight">Нет статей затрат.</p>
                ) : (
                    <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Название</th>
                                    <th className="text-right">Сумма</th>
                                    <th className="text-center">Тип</th>
                                    <th>Период</th>
                                    <th>Заметки</th>
                                </tr>
                            </thead>
                            <tbody>
                                {calculation.costItems.map((item) => (
                                    <tr key={item.id}>
                                        <td className="font-semibold">{item.name}</td>
                                        <td className="text-right font-semibold">{formatCurrency(item.amount)}</td>
                                        <td className="text-center">
                                            <span className={item.isOneTime ? 'badge badge--capex' : 'badge badge--opex'}>
                                                {item.isOneTime ? 'CAPEX' : 'OPEX'}
                                            </span>
                                        </td>
                                        <td>{item.isOneTime ? '—' : formatCostPeriodLabel(item.period)}</td>
                                        <td className="text-muted">{item.notes || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Card className="app-section" title="Визуализация затрат" icon={<PieChartIcon size={20} aria-hidden />}>
                <div className="chart-toolbar">
                    <h2 className="chart-toolbar__title">Графики</h2>
                    <div className="segmented" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            className={`segmented__btn ${activeChart === 'breakdown' ? 'segmented__btn--active' : ''}`}
                            onClick={() => setActiveChart('breakdown')}
                        >
                            Детализация затрат
                        </button>
                        <button
                            type="button"
                            role="tab"
                            className={`segmented__btn ${activeChart === 'capexOpex' ? 'segmented__btn--active' : ''}`}
                            onClick={() => setActiveChart('capexOpex')}
                        >
                            CAPEX / OPEX
                        </button>
                    </div>
                </div>

                <div className="chart-area">
                    {activeChart === 'breakdown' && breakdownData.length > 0 && (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={breakdownData} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e9eef5" vertical={false} />
                                <XAxis
                                    type="number"
                                    tickFormatter={(value) => formatYAxisValue(Number(value))}
                                    stroke="#94a3b8"
                                />
                                <YAxis type="category" dataKey="name" width={120} stroke="#94a3b8" />
                                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                                <Legend />
                                <Bar dataKey="value" name="Сумма" fill="#3b82f6" radius={[0, 6, 6, 0]} maxBarSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}

                    {activeChart === 'capexOpex' && capexOpexData.length > 0 && (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={capexOpexData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={68}
                                    outerRadius={112}
                                    paddingAngle={4}
                                    dataKey="value"
                                    label={pieLabel}
                                    stroke="#fff"
                                    strokeWidth={2}
                                >
                                    {capexOpexData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#10b981'} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}

                    {activeChart === 'breakdown' && breakdownData.length === 0 && (
                        <div className="chart-empty">Нет данных для отображения графика</div>
                    )}

                    {activeChart === 'capexOpex' && capexOpexData.length === 0 && (
                        <div className="chart-empty">Нет данных для диаграммы CAPEX/OPEX (все суммы равны нулю)</div>
                    )}
                </div>
            </Card>

            <ThreatsManager
                threats={calculation.threats}
                periodYears={calculation.periodYears}
                onAddThreat={handleAddThreat}
                onUpdateThreat={handleUpdateThreat}
                onDeleteThreat={handleDeleteThreat}
            />

            {calculation.threats.length > 0 && (
                <Card className="app-section" title="Эффективность инвестиций" icon={<BadgePercent size={20} aria-hidden />}>
                    <div className="invest-grid">
                        <div className="metric-strip metric-strip--accent-red">
                            <p className="metric-strip__label">Суммарный риск ДО</p>
                            <div className="metric-strip__value metric-strip__value--red">
                                {formatCurrency(risksResult.totalRiskBefore)}
                            </div>
                        </div>
                        <div className="metric-strip metric-strip--accent-green">
                            <p className="metric-strip__label">Суммарный риск ПОСЛЕ</p>
                            <div className="metric-strip__value metric-strip__value--green">
                                {formatCurrency(risksResult.totalRiskAfter)}
                            </div>
                        </div>
                        <div className="metric-strip metric-strip--accent-teal">
                            <p className="metric-strip__label">Снижение риска</p>
                            <div className="metric-strip__value metric-strip__value--green">
                                {formatCurrency(risksResult.riskReduction)}
                            </div>
                        </div>
                        <div
                            className={`metric-strip ${
                                (risksResult.rosi || 0) >= 0 ? 'metric-strip--accent-rosi-pos' : 'metric-strip--accent-rosi-neg'
                            }`}
                        >
                            <p className="metric-strip__label">ROSI</p>
                            <div
                                className={`metric-strip__value ${
                                    (risksResult.rosi || 0) >= 0 ? 'metric-strip__value--rosi-pos' : 'metric-strip__value--rosi-neg'
                                }`}
                            >
                                {risksResult.rosi !== null ? `${risksResult.rosi.toFixed(1)}%` : '—'}
                            </div>
                            <p className="metric-card__sub">Return on Security Investment</p>
                        </div>
                    </div>
                    {risksResult.rosi !== null && (
                        <div
                            className={`rosi-callout ${
                                (risksResult.rosi || 0) >= 0 ? 'rosi-callout--positive' : 'rosi-callout--negative'
                            }`}
                        >
                            {(risksResult.rosi || 0) >= 0
                                ? 'Инвестиции экономически оправданы: снижение риска превышает затраты на владение СЗИ.'
                                : 'Инвестиции не окупают снижение риска. Рекомендуется пересмотреть состав СЗИ или оптимизировать затраты.'}
                        </div>
                    )}
                </Card>
            )}

            {showDeleteConfirm && (
                <div
                    className="modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-dialog-title"
                >
                    <div className="modal">
                        <h3 id="delete-dialog-title" className="modal__title">
                            Удалить расчёт?
                        </h3>
                        <p className="modal__text">
                            Вы уверены, что хотите удалить расчёт «{calculation.name}»? Это действие нельзя отменить.
                        </p>
                        <div className="modal__actions">
                            <Button type="button" variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
                                Отмена
                            </Button>
                            <Button type="button" variant="danger" onClick={handleDelete}>
                                Удалить
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
