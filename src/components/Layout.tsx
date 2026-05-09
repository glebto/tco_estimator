import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Calculation } from '../types';
import { getCalculations, deleteCalculation } from '../utils/storage';
import { formatCurrency, calculateTCO } from '../utils/calculations';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calculator, ChevronLeft, ChevronRight, Menu, Plus, Trash2, X } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const MOBILE_MAX_WIDTH = 768;

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [calculations, setCalculations] = useState<Calculation[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileLayout, setIsMobileLayout] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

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

    useEffect(() => {
        const mq = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
        const sync = () => {
            const mobile = mq.matches;
            setIsMobileLayout(mobile);
            if (!mobile) {
                setIsMobileMenuOpen(false);
            }
        };
        sync();
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
    }, []);

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth > MOBILE_MAX_WIDTH && isMobileMenuOpen) {
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [isMobileMenuOpen]);

    useEffect(() => {
        if (!isMobileLayout || !isMobileMenuOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [isMobileLayout, isMobileMenuOpen]);

    useEffect(() => {
        if (!isMobileMenuOpen || !isMobileLayout) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsMobileMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isMobileMenuOpen, isMobileLayout]);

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
        closeMobileMenu();
    };

    const handleGoToCalculation = (calcId: string) => {
        navigate(`/calculation/${calcId}`);
        closeMobileMenu();
    };

    const isCalcActive = (id: string) =>
        location.pathname === `/calculation/${id}` ||
        location.pathname === `/calculation/${id}/edit`;

    const asideCollapsed = !isSidebarOpen && !isMobileLayout;
    const showExpandedSidebar = isSidebarOpen || isMobileLayout;

    const asideClass = [
        'app-sidebar',
        asideCollapsed ? 'app-sidebar--collapsed' : '',
        isMobileLayout ? 'app-sidebar--mobile-drawer' : '',
        isMobileLayout && isMobileMenuOpen ? 'app-sidebar--drawer-open' : ''
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="app-shell">
            {isMobileLayout && isMobileMenuOpen && (
                <button
                    type="button"
                    className="app-sidebar-overlay"
                    onClick={closeMobileMenu}
                    aria-label="Закрыть меню"
                />
            )}

            <aside
                className={asideClass}
                aria-hidden={isMobileLayout && !isMobileMenuOpen}
                tabIndex={isMobileLayout && !isMobileMenuOpen ? -1 : undefined}
            >
                <button
                    type="button"
                    className="app-sidebar__toggle"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    aria-label={isSidebarOpen ? 'Свернуть панель' : 'Развернуть панель'}
                >
                    {isSidebarOpen ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
                </button>

                {isMobileLayout && (
                    <button
                        type="button"
                        className="app-sidebar-close"
                        onClick={closeMobileMenu}
                        aria-label="Закрыть меню"
                    >
                        <X size={22} aria-hidden />
                    </button>
                )}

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
                            {showExpandedSidebar ? 'Нет расчётов. Создайте первый!' : '—'}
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
                                    onClick={() => handleGoToCalculation(calc.id)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            handleGoToCalculation(calc.id);
                                        }
                                    }}
                                >
                                    {showExpandedSidebar ? (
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

            <main className={['app-main', isMobileLayout ? 'app-main--mobile-offset' : ''].filter(Boolean).join(' ')}>
                {isMobileLayout && (
                    <button
                        type="button"
                        className="app-menu-button"
                        onClick={() => setIsMobileMenuOpen(true)}
                        aria-label="Открыть меню"
                        aria-expanded={isMobileMenuOpen}
                    >
                        <Menu size={22} strokeWidth={2} aria-hidden />
                    </button>
                )}
                {children}
            </main>
        </div>
    );
};
