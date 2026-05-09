import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CostItem } from '../types';

interface CostChartProps {
  items: CostItem[];
  viewType: 'breakdown' | 'capex-opex';
}

export function CostChart({ items, viewType }: CostChartProps) {
  if (viewType === 'breakdown') {
    const data = items.map((item) => ({
      name: item.name,
      value: item.totalAmount,
    }));

    return (
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={150} />
          <Tooltip
            formatter={(value: number) =>
              new Intl.NumberFormat('ru-RU', {
                style: 'currency',
                currency: 'RUB',
                minimumFractionDigits: 0,
              }).format(value)
            }
          />
          <Bar dataKey="value" fill="#3b82f6" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  const capex = items
    .filter((item) => item.type === 'CAPEX')
    .reduce((sum, item) => sum + item.totalAmount, 0);
  const opex = items
    .filter((item) => item.type === 'OPEX')
    .reduce((sum, item) => sum + item.totalAmount, 0);

  const data = [
    { name: 'CAPEX', value: capex },
    { name: 'OPEX', value: opex },
  ];

  const COLORS = ['#f59e0b', '#10b981'];

  return (
    <ResponsiveContainer width="100%" height={400}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={80}
          outerRadius={140}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) =>
            new Intl.NumberFormat('ru-RU', {
              style: 'currency',
              currency: 'RUB',
              minimumFractionDigits: 0,
            }).format(value)
          }
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
