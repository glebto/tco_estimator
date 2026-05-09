import { Calculator, Calendar, TrendingUp, Repeat } from 'lucide-react';

interface MetricsCardProps {
  title: string;
  value: number;
  color: 'blue' | 'purple' | 'orange' | 'green';
  icon: 'calculator' | 'calendar' | 'trending-up' | 'repeat';
}

const iconMap = {
  calculator: Calculator,
  calendar: Calendar,
  'trending-up': TrendingUp,
  repeat: Repeat,
};

const colorMap = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'text-blue-500',
    text: 'text-blue-600',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'text-purple-500',
    text: 'text-purple-600',
  },
  orange: {
    bg: 'bg-orange-50',
    icon: 'text-orange-500',
    text: 'text-orange-600',
  },
  green: {
    bg: 'bg-green-50',
    icon: 'text-green-500',
    text: 'text-green-600',
  },
};

export function MetricsCard({ title, value, color, icon }: MetricsCardProps) {
  const Icon = iconMap[icon];
  const colors = colorMap[color];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] p-6">
      <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${colors.icon}`} />
      </div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className={`text-2xl font-semibold ${colors.text}`}>{formatCurrency(value)}</p>
    </div>
  );
}
