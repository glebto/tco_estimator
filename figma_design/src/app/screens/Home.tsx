import { FolderOpen } from 'lucide-react';

export function Home() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-100 flex items-center justify-center">
          <FolderOpen className="w-12 h-12 text-blue-500" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Добро пожаловать в TCO Estimator
        </h2>
        <p className="text-gray-600 max-w-md">
          Выберите расчет из списка или создайте новый для оценки стоимости владения системами
          защиты информации
        </p>
      </div>
    </div>
  );
}
