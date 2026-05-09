import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Calculation } from '../types';
import { getCalculations, deleteCalculation } from '../utils/storage';
import { formatCurrency, calculateTCO } from '../utils/calculations';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calculator, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [calculations, setCalculations] = useState<Calculation[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();

    const loadCalculations = useCallback(() => {
        setCalculations(getCalculations());
    }, []);

    useEffect(() => {
        loadCalculations();
        const handleStorageChange = () => loadCalculations();
        const handleLocalChange = () => loadCalculations();
        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('tco-calculations-changed', handleLocalChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('tco-calculations-changed', handleLocalChange);
        };
    }, [loadCalculations]);

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Удалить расчет?')) {
            deleteCalculation(id);
            loadCalculations();
            if (
                location.pathname === `/calculation/${id}` ||
                location.pathname === `/calculation/${id}/edit`
            ) {
                navigate('/');
            }
        }
    };

    const handleNewCalculation = () => {
        navigate('/calculation/new');
    };

    const isCalcActive = (id: string) =>
        location.pathname === `/calculation/${id}` ||
        location.pathname === `/calculation/${id}/edit`;

    const asideClass = ['app-sidebar', !isSidebarOpen ? 'app-sidebar--collapsed' : ''].filter(Boolean).join(' ');

    return (
        <div className="app-shell">
            <aside className={asideClass}>
                <button
                    type="button"
                    className="app-sidebar__toggle"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    aria-label={isSidebarOpen ? 'Свернуть панель' : 'Развернуть панель'}
                >
                    {isSidebarOpen ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
                </button>

                <div className="app-sidebar__header">
                    <div className="app-sidebar__brand">
                        <div className="app-sidebar__logo" aria-hidden>
                            <Calculator size={22} strokeWidth={2} />
                        </div>
                        <div>
                            <h1 className="app-sidebar__title">TCO Estimator</h1>
                            <p className="app-sidebar__subtitle">Оценка стоимости владения СЗИ</p>
                        </div>
                    </div>
                </div>

                <div className="app-sidebar__new">
                    <button type="button" className="app-sidebar__new-btn" onClick={handleNewCalculation}>
                        <Plus size={20} className="app-sidebar__new-btn-icon" aria-hidden />
                        <span>Новый расчёт</span>
                    </button>
                </div>

                <div className="app-sidebar__list">
                    {calculations.length === 0 ? (
                        <div className="app-sidebar__empty">
                            {isSidebarOpen ? 'Нет расчётов. Создайте первый!' : '—'}
                        </div>
                    ) : (
                        calculations.map((calc) => {
                            const tcoResult = calculateTCO(calc);
                            const isActive = isCalcActive(calc.id);

                            return (
                                <div
                                    key={calc.id}
                                    role="button"
                                    tabIndex={0}
                                    className={`app-sidebar__item ${isActive ? 'app-sidebar__item--active' : ''}`}
                                    onClick={() => navigate(`/calculation/${calc.id}`)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            navigate(`/calculation/${calc.id}`);
                                        }
                                    }}
                                >
                                    {isSidebarOpen ? (
                                        <>
                                            <div className="app-sidebar__item-row">
                                                <div>
                                                    <p className="app-sidebar__item-name">{calc.name || 'Без названия'}</p>
                                                    <p className="app-sidebar__item-date">
                                                        {format(calc.date, 'dd MMM yyyy', { locale: ru })}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="app-sidebar__del"
                                                    onClick={(e) => handleDelete(calc.id, e)}
                                                    aria-label="Удалить расчёт"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            <div className="app-sidebar__item-tco">{formatCurrency(tcoResult.total)}</div>
                                        </>
                                    ) : (
                                        <div className="app-sidebar__collapsed-letter" title={calc.name}>
                                            {(calc.name || '?').charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </aside>

            <main className="app-main">{children}</main>
        </div>
    );
};
