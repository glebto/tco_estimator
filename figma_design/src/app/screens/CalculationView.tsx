import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { Edit, FileDown, Trash2, Plus } from 'lucide-react';
import { mockCalculations } from '../data/mockData';
import { MetricsCard } from '../components/MetricsCard';
import { CostChart } from '../components/CostChart';
import { CostItemsTable } from '../components/CostItemsTable';
import { ThreatsSection } from '../components/ThreatsSection';
import { InvestmentMetrics } from '../components/InvestmentMetrics';

export function CalculationView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chartView, setChartView] = useState<'breakdown' | 'capex-opex'>('breakdown');

  const calculation = mockCalculations.find((c) => c.id === id);

  if (!calculation) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-600">Расчет не найден</p>
      </div>
    );
  }

  const totalTCO = calculation.items.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalCAPEX = calculation.items
    .filter((item) => item.type === 'CAPEX')
    .reduce((sum, item) => sum + item.totalAmount, 0);
  const totalOPEX = calculation.items
    .filter((item) => item.type === 'OPEX')
    .reduce((sum, item) => sum + item.totalAmount, 0);
  const averageAnnual = totalTCO / calculation.period;

  const totalRiskBefore = calculation.threats.reduce((sum, t) => sum + t.riskBefore, 0);
  const totalRiskAfter = calculation.threats.reduce((sum, t) => sum + t.riskAfter, 0);
  const riskReduction = totalRiskBefore - totalRiskAfter;
  const rosi = ((riskReduction - totalTCO) / totalTCO) * 100;

  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить этот расчет?')) {
      navigate('/');
    }
  };

  const handleExport = () => {
    alert('Экспорт в CSV будет реализован');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">{calculation.name}</h1>
            <p className="text-gray-600">
              Создано: {new Date(calculation.date).toLocaleDateString('ru-RU')} • Период:{' '}
              {calculation.period} лет
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/calculation/${id}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-[10px] hover:bg-blue-600 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Редактировать</span>
            </Link>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-[10px] hover:bg-green-600 transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>Экспорт CSV</span>
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-[10px] hover:bg-red-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Удалить</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <MetricsCard
          title="Общий TCO"
          value={totalTCO}
          color="blue"
          icon="calculator"
        />
        <MetricsCard
          title="Среднегодовой"
          value={averageAnnual}
          color="purple"
          icon="calendar"
        />
        <MetricsCard
          title="CAPEX"
          value={totalCAPEX}
          color="orange"
          icon="trending-up"
        />
        <MetricsCard
          title="OPEX"
          value={totalOPEX}
          color="green"
          icon="repeat"
        />
      </div>

      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Графики</h2>
          <div className="flex gap-2 bg-gray-100 p-1 rounded-[10px]">
            <button
              onClick={() => setChartView('breakdown')}
              className={`px-4 py-2 rounded-[8px] transition-colors ${
                chartView === 'breakdown'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Детализация затрат
            </button>
            <button
              onClick={() => setChartView('capex-opex')}
              className={`px-4 py-2 rounded-[8px] transition-colors ${
                chartView === 'capex-opex'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              CAPEX/OPEX
            </button>
          </div>
        </div>
        <CostChart items={calculation.items} viewType={chartView} />
      </div>

      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Статьи затрат</h2>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-[10px] hover:bg-blue-600 transition-colors">
            <Plus className="w-4 h-4" />
            <span>Добавить статью</span>
          </button>
        </div>
        <CostItemsTable items={calculation.items} />
      </div>

      <ThreatsSection threats={calculation.threats} />

      <InvestmentMetrics
        totalRiskBefore={totalRiskBefore}
        totalRiskAfter={totalRiskAfter}
        riskReduction={riskReduction}
        rosi={rosi}
      />
    </div>
  );
}
