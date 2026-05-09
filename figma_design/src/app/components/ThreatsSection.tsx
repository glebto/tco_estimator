import { AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { Threat } from '../types';
import { Plus } from 'lucide-react';

interface ThreatsSectionProps {
  threats: Threat[];
}

export function ThreatsSection({ threats }: ThreatsSectionProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(0)}%`;
  };

  return (
    <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Угрозы безопасности</h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-[10px] hover:bg-blue-600 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Добавить угрозу</span>
        </button>
      </div>

      <div className="space-y-4">
        {threats.map((threat) => {
          const reduction = ((threat.riskBefore - threat.riskAfter) / threat.riskBefore) * 100;

          return (
            <div
              key={threat.id}
              className="border border-gray-200 rounded-[12px] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{threat.name}</h3>
                    <p className="text-sm text-gray-600">
                      Потенциальный ущерб: {formatCurrency(threat.damage)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Вероятность до</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatPercent(threat.probabilityBefore)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 rounded-full"
                      style={{ width: `${threat.probabilityBefore * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Риск: {formatCurrency(threat.riskBefore)}
                  </p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Вероятность после</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatPercent(threat.probabilityAfter)}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${threat.probabilityAfter * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Риск: {formatCurrency(threat.riskAfter)}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Снижение риска</span>
                  <span className="text-sm font-semibold text-green-600">
                    {reduction.toFixed(1)}% ({formatCurrency(threat.riskBefore - threat.riskAfter)})
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
