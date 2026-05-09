import React, { useState } from 'react';
import type { CostItem, CostPeriod } from '../types';
import { formatCurrency, formatCostPeriodLabel } from '../utils/calculations';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Coins, Plus, Pencil, Trash2 } from 'lucide-react';

interface CostItemsManagerProps {
    items: CostItem[];
    onAddItem: (item: Omit<CostItem, 'id'>) => void;
    onUpdateItem: (id: string, updates: Partial<CostItem>) => void;
    onDeleteItem: (id: string) => void;
}

export const CostItemsManager: React.FC<CostItemsManagerProps> = ({
    items,
    onAddItem,
    onUpdateItem,
    onDeleteItem
}) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [newItem, setNewItem] = useState({
        name: '',
        amount: 0,
        isOneTime: true,
        period: 'total' as CostPeriod,
        notes: ''
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        name: '',
        amount: 0,
        isOneTime: true,
        period: 'total' as CostPeriod,
        notes: ''
    });

    const capexItems = items.filter((i) => i.isOneTime);
    const opexItems = items.filter((i) => !i.isOneTime);

    const handleAdd = () => {
        if (!newItem.name.trim()) return;
        onAddItem({
            name: newItem.name.trim(),
            amount: newItem.amount,
            isOneTime: newItem.isOneTime,
            period: newItem.isOneTime ? 'total' : newItem.period,
            notes: newItem.notes || undefined
        });
        setNewItem({ name: '', amount: 0, isOneTime: true, period: 'total', notes: '' });
        setShowAddForm(false);
    };

    const startEdit = (item: CostItem) => {
        setEditingId(item.id);
        setEditForm({
            name: item.name,
            amount: item.amount,
            isOneTime: item.isOneTime,
            period: item.isOneTime ? 'total' : item.period,
            notes: item.notes || ''
        });
    };

    const handleUpdate = (itemId: string) => {
        if (!editForm.name.trim()) return;
        onUpdateItem(itemId, {
            name: editForm.name.trim(),
            amount: editForm.amount,
            isOneTime: editForm.isOneTime,
            period: editForm.isOneTime ? 'total' : editForm.period,
            notes: editForm.notes || undefined
        });
        setEditingId(null);
    };

    const renderItemRow = (item: CostItem) => {
        const isEditing = editingId === item.id;

        if (isEditing) {
            return (
                <tr key={item.id} className="is-editing">
                    <td colSpan={6}>
                        <div className="cost-edit-grid panel-form panel-form--inline">
                            <input
                                type="text"
                                className="input"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                placeholder="Название"
                            />
                            <input
                                type="number"
                                className="input text-right"
                                value={editForm.amount}
                                onChange={(e) => setEditForm({ ...editForm, amount: parseFloat(e.target.value) || 0 })}
                            />
                            <select
                                className="select"
                                value={editForm.isOneTime ? 'capex' : 'opex'}
                                onChange={(e) => {
                                    const isCapex = e.target.value === 'capex';
                                    setEditForm({
                                        ...editForm,
                                        isOneTime: isCapex,
                                        period: isCapex ? 'total' : !editForm.isOneTime ? editForm.period : 'year'
                                    });
                                }}
                            >
                                <option value="capex">CAPEX</option>
                                <option value="opex">OPEX</option>
                            </select>
                            {!editForm.isOneTime ? (
                                <select
                                    className="select select--compact"
                                    value={editForm.period}
                                    onChange={(e) =>
                                        setEditForm({ ...editForm, period: e.target.value as CostPeriod })
                                    }
                                >
                                    <option value="month">За месяц</option>
                                    <option value="year">За год</option>
                                    <option value="total">За весь период</option>
                                </select>
                            ) : (
                                <span className="period-placeholder">За весь период</span>
                            )}
                            <input
                                type="text"
                                className="input"
                                value={editForm.notes}
                                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                placeholder="Заметки"
                            />
                            <div className="form-actions form-actions--start">
                                <Button type="button" variant="success" size="sm" onClick={() => handleUpdate(item.id)}>
                                    Сохранить
                                </Button>
                                <Button type="button" variant="secondary" size="sm" onClick={() => setEditingId(null)}>
                                    Отмена
                                </Button>
                            </div>
                        </div>
                    </td>
                </tr>
            );
        }

        return (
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
                <td className="text-center table-actions">
                    <button
                        type="button"
                        className="table-icon-btn"
                        onClick={() => startEdit(item)}
                        aria-label="Редактировать"
                    >
                        <Pencil size={16} />
                    </button>
                    <button
                        type="button"
                        className="table-icon-btn table-icon-btn--danger"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label="Удалить"
                    >
                        <Trash2 size={16} />
                    </button>
                </td>
            </tr>
        );
    };

    const renderTable = (title: string, titleModifier: 'capex' | 'opex', subset: CostItem[], amountLabel: string) => {
        if (subset.length === 0) return null;
        const titleClass =
            titleModifier === 'capex' ? 'table-section-title table-section-title--capex' : 'table-section-title table-section-title--opex';
        return (
            <div className="table-section-block">
                <h3 className={titleClass}>{title}</h3>
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Название</th>
                                <th className="text-right">{amountLabel}</th>
                                <th className="text-center">Тип</th>
                                <th>Период</th>
                                <th>Заметки</th>
                                <th className="text-center table-actions-col">Действия</th>
                            </tr>
                        </thead>
                        <tbody>{subset.map((item) => renderItemRow(item))}</tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <Card className="app-section" title="Статьи затрат" icon={<Coins size={20} aria-hidden />}>
            <div className={['form-actions', showAddForm ? 'app-mb-16' : ''].filter(Boolean).join(' ')}>
                <Button type="button" variant="primary" size="md" onClick={() => setShowAddForm(!showAddForm)}>
                    {showAddForm ? (
                        'Закрыть форму'
                    ) : (
                        <>
                            <Plus size={18} aria-hidden />
                            Добавить статью
                        </>
                    )}
                </Button>
            </div>

            {showAddForm && (
                <div className="panel-form app-mb-24">
                    <h3 className="panel-form__title">Новая статья</h3>
                    <div className="form-grid">
                        <div>
                            <label className="form-label-sm">Название</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="Название"
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="form-label-sm">Сумма, ₽</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="0"
                                value={newItem.amount}
                                onChange={(e) => setNewItem({ ...newItem, amount: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                        <div>
                            <label className="form-label-sm">Тип</label>
                            <select
                                className="select"
                                value={newItem.isOneTime ? 'capex' : 'opex'}
                                onChange={(e) => {
                                    const isCapex = e.target.value === 'capex';
                                    setNewItem({
                                        ...newItem,
                                        isOneTime: isCapex,
                                        period: isCapex ? 'total' : !newItem.isOneTime ? newItem.period : 'year'
                                    });
                                }}
                            >
                                <option value="capex">CAPEX (разовые)</option>
                                <option value="opex">OPEX (периодические)</option>
                            </select>
                        </div>
                        {!newItem.isOneTime && (
                            <div>
                                <label className="form-label-sm">Период суммы</label>
                                <select
                                    className="select"
                                    value={newItem.period}
                                    onChange={(e) => setNewItem({ ...newItem, period: e.target.value as CostPeriod })}
                                >
                                    <option value="month">За месяц</option>
                                    <option value="year">За год</option>
                                    <option value="total">За весь период</option>
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="form-label-sm">Заметки</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="Опционально"
                                value={newItem.notes}
                                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                            />
                        </div>
                        <div className="form-actions">
                            <Button type="button" variant="success" onClick={handleAdd}>
                                Добавить
                            </Button>
                            <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                                Отмена
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {renderTable('CAPEX — разовые затраты', 'capex', capexItems, 'Сумма')}
            {renderTable('OPEX — периодические затраты', 'opex', opexItems, 'Сумма (указанного периода)')}

            {items.length === 0 && (
                <div className="empty-hint">Нет статей затрат. Нажмите «Добавить статью», чтобы начать.</div>
            )}
        </Card>
    );
};
