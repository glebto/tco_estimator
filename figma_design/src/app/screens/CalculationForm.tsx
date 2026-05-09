import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { X } from 'lucide-react';
import { mockCalculations } from '../data/mockData';

export function CalculationForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const existingCalc = id ? mockCalculations.find((c) => c.id === id) : null;

  const [formData, setFormData] = useState({
    name: existingCalc?.name || '',
    period: existingCalc?.period || 5,
    notes: existingCalc?.notes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/calculation/1');
  };

  const handleCancel = () => {
    if (id) {
      navigate(`/calculation/${id}`);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">
            {id ? 'Редактирование расчета' : 'Новый расчет'}
          </h2>
          <button
            onClick={handleCancel}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Название расчета
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-[10px] focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Введите название"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Период оценки (лет)
            </label>
            <input
              type="number"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: parseInt(e.target.value) })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-[10px] focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              min="1"
              max="20"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Заметки
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-[10px] focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              rows={4}
              placeholder="Дополнительная информация о расчете"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-[10px] hover:bg-gray-200 transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-500 text-white rounded-[10px] hover:bg-blue-600 transition-colors"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
