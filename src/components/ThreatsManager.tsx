import React, { useState } from 'react';
import type { Threat } from '../types';
import { formatCurrency, formatProbability } from '../utils/calculations';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { AlertTriangle, Plus, Pencil, Trash2, Shield } from 'lucide-react';

interface ThreatsManagerProps {
    threats: Threat[];
    periodYears: number;
    onAddThreat: (threat: Omit<Threat, 'id'>) => void;
    onUpdateThreat: (id: string, updates: Partial<Threat>) => void;
    onDeleteThreat: (id: string) => void;
}

export const ThreatsManager: React.FC<ThreatsManagerProps> = ({
    threats,
    periodYears,
    onAddThreat,
    onUpdateThreat,
    onDeleteThreat
}) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newThreat, setNewThreat] = useState({
        name: '',
        probabilityBefore: 0.5,
        probabilityAfter: 0.1,
        loss: 0,
        notes: ''
    });
    const [editForm, setEditForm] = useState({
        name: '',
        probabilityBefore: 0.5,
        probabilityAfter: 0.1,
        loss: 0,
        notes: ''
    });

    const handleAdd = () => {
        if (!newThreat.name.trim()) return;
        onAddThreat({
            name: newThreat.name.trim(),
            probabilityBefore: newThreat.probabilityBefore,
            probabilityAfter: newThreat.probabilityAfter,
            loss: newThreat.loss,
            notes: newThreat.notes || undefined
        });
        setNewThreat({ name: '', probabilityBefore: 0.5, probabilityAfter: 0.1, loss: 0, notes: '' });
        setShowAddForm(false);
    };

    const startEdit = (threat: Threat) => {
        setEditingId(threat.id);
        setEditForm({
            name: threat.name,
            probabilityBefore: threat.probabilityBefore,
            probabilityAfter: threat.probabilityAfter,
            loss: threat.loss,
            notes: threat.notes || ''
        });
    };

    const handleUpdate = (tid: string) => {
        if (!editForm.name.trim()) return;
        onUpdateThreat(tid, {
            name: editForm.name.trim(),
            probabilityBefore: editForm.probabilityBefore,
            probabilityAfter: editForm.probabilityAfter,
            loss: editForm.loss,
            notes: editForm.notes || undefined
        });
        setEditingId(null);
    };

    const getThreatRisks = (threat: Threat) => {
        const riskBefore = threat.probabilityBefore * threat.loss;
        const riskAfter = threat.probabilityAfter * threat.loss;
        const reduction = riskBefore - riskAfter;
        return { riskBefore, riskAfter, reduction };
    };

    const renderThreatCard = (threat: Threat) => {
        const isEditing = editingId === threat.id;
        const risks = getThreatRisks(threat);

        if (isEditing) {
            return (
                <div key={threat.id} className="threat-card threat-card--editing">
                    <input
                        type="text"
                        className="input app-mb-16"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Название угрозы"
                    />
                    <div className="form-grid app-mb-16">
                        <div className="range-row">
                            <label className="form-label-sm">Вероятность ДО</label>
                            <input
                                type="range"
                                className="range-input"
                                min={0}
                                max={1}
                                step={0.01}
                                value={editForm.probabilityBefore}
                                onChange={(e) =>
                                    setEditForm({ ...editForm, probabilityBefore: parseFloat(e.target.value) })
                                }
                            />
                            <span className="range-value">{formatProbability(editForm.probabilityBefore)}</span>
                        </div>
                        <div className="range-row">
                            <label className="form-label-sm">Вероятность ПОСЛЕ</label>
                            <input
                                type="range"
                                className="range-input"
                                min={0}
                                max={1}
                                step={0.01}
                                value={editForm.probabilityAfter}
                                onChange={(e) =>
                                    setEditForm({ ...editForm, probabilityAfter: parseFloat(e.target.value) })
                                }
                            />
                            <span className="range-value">{formatProbability(editForm.probabilityAfter)}</span>
                        </div>
                        <div>
                            <label className="form-label-sm">Ущерб (₽)</label>
                            <input
                                type="number"
                                className="input"
                                value={editForm.loss}
                                onChange={(e) => setEditForm({ ...editForm, loss: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                    </div>
                    <textarea
                        className="textarea app-mb-16"
                        value={editForm.notes}
                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                        placeholder="Заметки (опционально)"
                        rows={2}
                    />
                    <div className="form-actions">
                        <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
                            Отмена
                        </Button>
                        <Button type="button" variant="success" onClick={() => handleUpdate(threat.id)}>
                            Сохранить
                        </Button>
                    </div>
                </div>
            );
        }

        return (
            <div key={threat.id} className="threat-card">
                <div className="threat-card__head">
                    <div className="threat-card__title-block">
                        <div className="threat-card__icon" aria-hidden>
                            <AlertTriangle size={20} />
                        </div>
                        <div>
                            <h3 className="threat-card__name">{threat.name}</h3>
                            <p className="text-muted text-sm">Потенциальный ущерб: {formatCurrency(threat.loss)}</p>
                            {threat.notes && <p className="threat-card__notes">{threat.notes}</p>}
                        </div>
                    </div>
                    <div className="table-actions">
                        <button
                            type="button"
                            className="table-icon-btn"
                            onClick={() => startEdit(threat)}
                            aria-label="Редактировать угрозу"
                        >
                            <Pencil size={16} />
                        </button>
                        <button
                            type="button"
                            className="table-icon-btn table-icon-btn--danger"
                            onClick={() => onDeleteThreat(threat.id)}
                            aria-label="Удалить угрозу"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                <div className="threat-grid">
                    <div className="threat-stat threat-stat--before">
                        <p className="threat-stat__label">До СЗИ</p>
                        <p className="threat-stat__value">{formatProbability(threat.probabilityBefore)}</p>
                        <p className="threat-stat__sub">Риск: {formatCurrency(risks.riskBefore)}</p>
                    </div>
                    <div className="threat-stat threat-stat--after">
                        <p className="threat-stat__label">После СЗИ</p>
                        <p className="threat-stat__value">{formatProbability(threat.probabilityAfter)}</p>
                        <p className="threat-stat__sub">Риск: {formatCurrency(risks.riskAfter)}</p>
                    </div>
                    <div className="threat-stat threat-stat--reduction">
                        <p className="threat-stat__label">Снижение</p>
                        <p className="threat-stat__value">{formatCurrency(risks.reduction)}</p>
                    </div>
                </div>

                <div className="progress-stack">
                    <div className="progress-track">
                        <div className="progress-fill--before" style={{ width: `${threat.probabilityBefore * 100}%` }} />
                    </div>
                    <div className="progress-track">
                        <div className="progress-fill--after" style={{ width: `${threat.probabilityAfter * 100}%` }} />
                    </div>
                </div>
            </div>
        );
    };

    const totalRiskBefore = threats.reduce((sum, t) => sum + t.probabilityBefore * t.loss, 0);
    const totalRiskAfter = threats.reduce((sum, t) => sum + t.probabilityAfter * t.loss, 0);

    return (
        <Card className="app-section" title="Угрозы безопасности" icon={<Shield size={20} aria-hidden />}>
            <p className="threat-period-hint">
                Период оценки: <strong>{periodYears}</strong> лет
            </p>
            <div className={['form-actions', showAddForm ? 'app-mb-16' : ''].filter(Boolean).join(' ')}>
                <Button type="button" variant="primary" onClick={() => setShowAddForm(!showAddForm)}>
                    {showAddForm ? (
                        'Закрыть форму'
                    ) : (
                        <>
                            <Plus size={18} aria-hidden />
                            Добавить угрозу
                        </>
                    )}
                </Button>
            </div>

            {showAddForm && (
                <div className="panel-form app-mb-24">
                    <h3 className="panel-form__title">Новая угроза</h3>
                    <input
                        type="text"
                        className="input app-mb-16"
                        placeholder="Название угрозы"
                        value={newThreat.name}
                        onChange={(e) => setNewThreat({ ...newThreat, name: e.target.value })}
                    />
                    <div className="form-grid app-mb-16">
                        <div className="range-row">
                            <label className="form-label-sm">Вероятность ДО</label>
                            <input
                                type="range"
                                className="range-input"
                                min={0}
                                max={1}
                                step={0.01}
                                value={newThreat.probabilityBefore}
                                onChange={(e) =>
                                    setNewThreat({ ...newThreat, probabilityBefore: parseFloat(e.target.value) })
                                }
                            />
                            <span className="range-value">{formatProbability(newThreat.probabilityBefore)}</span>
                        </div>
                        <div className="range-row">
                            <label className="form-label-sm">Вероятность ПОСЛЕ</label>
                            <input
                                type="range"
                                className="range-input"
                                min={0}
                                max={1}
                                step={0.01}
                                value={newThreat.probabilityAfter}
                                onChange={(e) =>
                                    setNewThreat({ ...newThreat, probabilityAfter: parseFloat(e.target.value) })
                                }
                            />
                            <span className="range-value">{formatProbability(newThreat.probabilityAfter)}</span>
                        </div>
                        <div>
                            <label className="form-label-sm">Ущерб (₽)</label>
                            <input
                                type="number"
                                className="input"
                                value={newThreat.loss}
                                onChange={(e) => setNewThreat({ ...newThreat, loss: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                    </div>
                    <textarea
                        className="textarea app-mb-16"
                        value={newThreat.notes}
                        onChange={(e) => setNewThreat({ ...newThreat, notes: e.target.value })}
                        placeholder="Заметки (опционально)"
                        rows={2}
                    />
                    <div className="form-actions">
                        <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                            Отмена
                        </Button>
                        <Button type="button" variant="success" onClick={handleAdd}>
                            Добавить
                        </Button>
                    </div>
                </div>
            )}

            {threats.length === 0 ? (
                <div className="empty-hint">Нет добавленных угроз. Нажмите «Добавить угрозу», чтобы начать.</div>
            ) : (
                <div>
                    {threats.map(renderThreatCard)}
                    <div className="invest-summary">
                        <div className="invest-summary__row">
                            <span className="text-muted">Суммарный риск ДО</span>
                            <strong className="text-danger-lg">{formatCurrency(totalRiskBefore)}</strong>
                        </div>
                        <div className="invest-summary__row">
                            <span className="text-muted">Суммарный риск ПОСЛЕ</span>
                            <strong className="text-success-lg">{formatCurrency(totalRiskAfter)}</strong>
                        </div>
                    </div>
                </div>
            )}
        </Card>
    );
};
