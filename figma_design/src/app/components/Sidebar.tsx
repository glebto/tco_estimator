import { Link, useNavigate, useParams } from 'react-router';
import { Plus, Trash2, Calculator } from 'lucide-react';
import { mockCalculations } from '../data/mockData';

export function Sidebar() {
  const navigate = useNavigate();
  const { id } = useParams();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const calculateTotalTCO = (calculation: any) => {
    return calculation.items.reduce((sum: number, item: any) => sum + item.totalAmount, 0);
  };

  const handleDelete = (calcId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Вы уверены, что хотите удалить этот расчет?')) {
      if (id === calcId) {
        navigate('/');
      }
    }
  };

  return (
    <aside className="w-[280px] bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
            <Calculator className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">TCO Estimator</h1>
        </div>

        <Link
          to="/new"
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-[10px] hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Новый расчет</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {mockCalculations.map((calc) => (
            <Link
              key={calc.id}
              to={`/calculation/${calc.id}`}
              className={`block p-4 rounded-[10px] transition-all hover:bg-gray-50 ${
                id === calc.id ? 'bg-blue-50 ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium text-gray-900 text-sm">{calc.name}</h3>
                <button
                  onClick={(e) => handleDelete(calc.id, e)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mb-2">
                {new Date(calc.date).toLocaleDateString('ru-RU')}
              </p>
              <p className="text-sm font-semibold text-blue-600">
                {formatCurrency(calculateTotalTCO(calc))}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
