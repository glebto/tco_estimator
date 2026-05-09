import { Edit, Trash2 } from 'lucide-react';
import { CostItem } from '../types';

interface CostItemsTableProps {
  items: CostItem[];
}

export function CostItemsTable({ items }: CostItemsTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Название</th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Тип</th>
            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Период</th>
            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">Сумма</th>
            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">
              Итоговая сумма
            </th>
            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-900">Действия</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr
              key={item.id}
              className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
              }`}
            >
              <td className="py-3 px-4 text-sm text-gray-900">{item.name}</td>
              <td className="py-3 px-4">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                    item.type === 'CAPEX'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {item.type}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-gray-600">{item.period}</td>
              <td className="py-3 px-4 text-sm text-gray-900 text-right">
                {formatCurrency(item.amount)}
              </td>
              <td className="py-3 px-4 text-sm font-semibold text-gray-900 text-right">
                {formatCurrency(item.totalAmount)}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center justify-center gap-2">
                  <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
