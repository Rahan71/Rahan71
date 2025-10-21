import React, { useMemo } from 'react';
import { InventoryItem } from '../types';

interface DashboardProps {
  items: InventoryItem[];
}

const DashboardCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; alertType?: 'low' | 'out' }> = ({ title, value, icon, alertType }) => {
  const alertClass = (alertType === 'low' && Number(value) > 0)
    ? 'border-l-4 border-yellow-500 dark:border-yellow-400'
    : (alertType === 'out' && Number(value) > 0)
    ? 'border-l-4 border-red-500 dark:border-red-400'
    : '';

  return (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md flex items-center space-x-4 ${alertClass}`}>
      <div className="bg-indigo-100 dark:bg-gray-700 p-3 rounded-full">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ items }) => {
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => sum + item.purchasePrice * item.quantity, 0);
    const lowStockItems = items.filter(item => item.quantity > 0 && item.quantity <= (item.lowStockThreshold ?? 10)).length;
    const outOfStockItems = items.filter(item => item.quantity === 0).length;
    return { totalItems, totalValue, lowStockItems, outOfStockItems };
  }, [items]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <DashboardCard title="Total Products" value={stats.totalItems} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>} />
      <DashboardCard title="Total Inventory Value" value={formatCurrency(stats.totalValue)} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
      <DashboardCard title="Low Stock Items" value={stats.lowStockItems} alertType="low" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>} />
      <DashboardCard title="Out of Stock" value={stats.outOfStockItems} alertType="out" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>} />
    </div>
  );
};

export default Dashboard;