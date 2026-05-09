import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const CalculationListPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="app-page app-page--center fade-in">
            <Card className="app-section welcome-card">
                <div className="welcome-hero">
                    <div className="welcome-icon" aria-hidden>
                        <FolderOpen size={44} strokeWidth={1.75} />
                    </div>
                    <h2 className="welcome-title">Добро пожаловать в TCO Estimator</h2>
                    <p className="welcome-text">
                        Выберите расчёт в боковой панели или создайте новый для оценки стоимости владения
                        системами защиты информации.
                    </p>
                    <Button type="button" variant="primary" size="lg" onClick={() => navigate('/calculation/new')}>
                        <Plus size={20} aria-hidden />
                        Создать новый расчёт
                    </Button>
                </div>
            </Card>
        </div>
    );
};
