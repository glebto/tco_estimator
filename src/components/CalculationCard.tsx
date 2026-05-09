import React from 'react';
import type { Calculation } from '../types';
import { formatCurrency, calculateTCO } from '../utils/calculations';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Trash2 } from 'lucide-react';

interface CalculationCardProps {
    calculation: Calculation;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
}

export const CalculationCard: React.FC<CalculationCardProps> = ({ calculation, onSelect, onDelete }) => {
    const tcoResult = calculateTCO(calculation);

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm(`Удалить расчет "${calculation.name}"?`)) {
            onDelete(calculation.id);
        }
    };

    return (
        <div className="calculation-card" onClick={() => onSelect(calculation.id)} role="presentation">
            <div className="calculation-card__row">
                <div className="calculation-card__title-wrap">
                    <h3 className="calculation-card__title">{calculation.name || 'Без названия'}</h3>
                    <p className="calculation-card__date">{format(calculation.date, 'dd MMMM yyyy', { locale: ru })}</p>
                </div>
                <button
                    type="button"
                    className="calculation-card__del"
                    onClick={handleDelete}
                    aria-label="Удалить расчёт"
                >
                    <Trash2 size={18} />
                </button>
            </div>

            <div className="calculation-card__stats">
                <div className="calculation-card__stat">
                    <span className="calculation-card__stat-label">Период</span>
                    <span className="calculation-card__stat-value">{calculation.periodYears} лет</span>
                </div>
                <div className="calculation-card__stat">
                    <span className="calculation-card__stat-label">Статей</span>
                    <span className="calculation-card__stat-value">{calculation.costItems?.length || 0}</span>
                </div>
                <div className="calculation-card__stat">
                    <span className="calculation-card__stat-label">Угроз</span>
                    <span className="calculation-card__stat-value">{calculation.threats?.length || 0}</span>
                </div>
            </div>

            <div className="calculation-card__footer">
                <span className="calculation-card__tco-label">Общий TCO</span>
                <span className="calculation-card__tco-value">{formatCurrency(tcoResult.total)}</span>
            </div>
        </div>
    );
};
