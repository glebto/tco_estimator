import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface InvestmentMetricsProps {
  totalRiskBefore: number;
  totalRiskAfter: number;
  riskReduction: number;
  rosi: number;
}

export function InvestmentMetrics({
  totalRiskBefore,
  totalRiskAfter,
  riskReduction,
  rosi,
}: InvestmentMetricsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getROSIColor = (value: number) => {
    if (value > 100) return { bg: 'bg-green-50', text: 'text-green-600', icon: 'text-green-500' };
    if (value > 0) return { bg: 'bg-yellow-50', text: 'text-yellow-600', icon: 'text-yellow-500' };
    return { bg: 'bg-red-50', text: 'text-red-600', icon: 'text-red-500' };
  };

  const rosiColor = getROSIColor(rosi);

  const getRecommendation = (value: number) => {
    if (value > 100) {
      return {
        text: 'Отличная инвестиция! Снижение рисков превышает затраты на внедрение.',
        icon: TrendingUp,
        color: 'text-green-600',
      };
    }
    if (value > 0) {
      return {
        text: 'Положительный эффект. Инвестиции окупаются частично за счет снижения рисков.',
        icon: TrendingUp,
        color: 'text-yellow-600',
      };
    }
    return {
      text: 'Требуется пересмотр стратегии. Затраты превышают прогнозируемое снижение рисков.',
      icon: TrendingDown,
      color: 'text-red-600',
    };
  };

  const recommendation = getRecommendation(rosi);
  const RecommendationIcon = recommendation.icon;

  return (
    <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Эффективность инвестиций</h2>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-red-50 rounded-[12px] p-4">
          <p className="text-sm text-gray-600 mb-1">Суммарный риск до</p>
          <p className="text-xl font-semibold text-red-600">{formatCurrency(totalRiskBefore)}</p>
        </div>

        <div className="bg-green-50 rounded-[12px] p-4">
          <p className="text-sm text-gray-600 mb-1">Суммарный риск после</p>
          <p className="text-xl font-semibold text-green-600">{formatCurrency(totalRiskAfter)}</p>
        </div>

        <div className="bg-blue-50 rounded-[12px] p-4">
          <p className="text-sm text-gray-600 mb-1">Снижение риска</p>
          <p className="text-xl font-semibold text-blue-600">{formatCurrency(riskReduction)}</p>
        </div>

        <div className={`${rosiColor.bg} rounded-[12px] p-4`}>
          <p className="text-sm text-gray-600 mb-1">ROSI</p>
          <p className={`text-xl font-semibold ${rosiColor.text}`}>{rosi.toFixed(1)}%</p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-[12px] p-4 flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg ${rosiColor.bg} flex items-center justify-center flex-shrink-0`}>
          <RecommendationIcon className={`w-5 h-5 ${rosiColor.icon}`} />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 mb-1">Рекомендация</h3>
          <p className={`text-sm ${recommendation.color}`}>{recommendation.text}</p>
        </div>
      </div>
    </div>
  );
}
