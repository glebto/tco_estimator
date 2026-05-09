import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Calculation, CostItem } from '../types';
import { getCalculationById, addCalculation, updateCalculation, addCostItem, updateCostItem, deleteCostItem } from '../utils/storage';
import { CostItemsManager } from '../components/CostItemsManager';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ClipboardList, X } from 'lucide-react';

export const CalculationFormPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isNew = !id || id === 'new';

    const [calculation, setCalculation] = useState<Calculation | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        periodYears: 3,
        notes: ''
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isNew) {
            setCalculation(null);
            setLoading(false);
            return;
        }
        if (!id) {
            setLoading(false);
            return;
        }
        const calc = getCalculationById(id);
        if (!calc) {
            navigate('/', { replace: true });
            return;
        }
        setCalculation(calc);
        setFormData({
            name: calc.name,
            periodYears: calc.periodYears,
            notes: calc.notes || ''
        });
        setLoading(false);
    }, [id, isNew, navigate]);

    const handleChange = (field: keyof typeof formData, value: string | number) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isNew) {
            const newCalculation = addCalculation({
                name: formData.name,
                periodYears: formData.periodYears,
                notes: formData.notes
            });
            navigate(`/calculation/${newCalculation.id}`);
        } else if (id && calculation) {
            updateCalculation(id, {
                name: formData.name,
                periodYears: formData.periodYears,
                notes: formData.notes
            });
            setCalculation((prev) => (prev ? { ...prev, ...formData } : null));
            navigate(`/calculation/${id}`);
        }
    };

    const handleCancel = () => {
        navigate('/');
    };

    const handleAddCostItem = (item: Omit<CostItem, 'id'>) => {
        if (id && !isNew) {
            addCostItem(id, item);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    const handleUpdateCostItem = (itemId: string, updates: Partial<CostItem>) => {
        if (id && !isNew) {
            updateCostItem(id, itemId, updates);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    const handleDeleteCostItem = (itemId: string) => {
        if (id && !isNew) {
            deleteCostItem(id, itemId);
            const updated = getCalculationById(id);
            if (updated) setCalculation(updated);
        }
    };

    if (loading) {
        return <div className="fade-in app-loading">Загрузка…</div>;
    }

    return (
        <div className="fade-in app-page app-page--narrow">
            <header className="app-header-row">
                <div>
                    <p className="app-kicker">{isNew ? 'Создание' : 'Редактирование'}</p>
                    <h1 className="app-title">{isNew ? 'Новый расчёт' : calculation?.name || 'Редактирование'}</h1>
                </div>
                <button type="button" className="btn btn--ghost btn--icon" onClick={handleCancel} aria-label="Закрыть">
                    <X size={22} />
                </button>
            </header>

            <form onSubmit={handleSubmit}>
                <Card
                    className="app-section"
                    title="Основная информация"
                    icon={<ClipboardList size={20} aria-hidden />}
                >
                    <Input
                        label="Название расчёта *"
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        required
                        placeholder="Например: СЗИ для отдела кадров"
                    />
                    <Input
                        label="Период оценки (лет)"
                        type="number"
                        value={formData.periodYears}
                        onChange={(e) => handleChange('periodYears', parseFloat(e.target.value) || 1)}
                        min={1}
                        step={0.5}
                    />
                    <div className="input-field">
                        <label className="input-field__label" htmlFor="calc-notes">
                            Заметки
                        </label>
                        <textarea
                            id="calc-notes"
                            className="textarea"
                            value={formData.notes}
                            onChange={(e) => handleChange('notes', e.target.value)}
                            rows={3}
                            placeholder="Контекст расчёта, ограничения, источники данных…"
                        />
                    </div>
                </Card>

                {!isNew && calculation && (
                    <CostItemsManager
                        items={calculation.costItems}
                        onAddItem={handleAddCostItem}
                        onUpdateItem={handleUpdateCostItem}
                        onDeleteItem={handleDeleteCostItem}
                    />
                )}

                {isNew && (
                    <div className="hint-banner app-section">
                        <strong>Подсказка</strong>
                        После сохранения вы сможете добавить статьи затрат (CAPEX/OPEX) и угрозы на странице расчёта и в
                        режиме редактирования.
                    </div>
                )}

                <div className="form-footer-actions">
                    <Button type="button" variant="secondary" size="lg" onClick={handleCancel}>
                        Отмена
                    </Button>
                    <Button type="submit" variant="primary" size="lg">
                        Сохранить
                    </Button>
                </div>
            </form>
        </div>
    );
};
