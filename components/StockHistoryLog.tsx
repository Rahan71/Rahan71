import React from 'react';
import { StockHistoryEntry, StockAdjustmentType } from '../types';
import { ArrowDownTrayIcon, ArrowUpTrayIcon, WrenchScrewdriverIcon, SparklesIcon, PencilIcon } from './Icons';

interface StockHistoryLogProps {
  history: StockHistoryEntry[];
}

const typeDetails: Record<StockAdjustmentType, { icon: React.ReactNode; color: string }> = {
  [StockAdjustmentType.InitialStock]: { icon: <SparklesIcon className="w-5 h-5" />, color: 'text-indigo-500 dark:text-indigo-400' },
  [StockAdjustmentType.Sale]: { icon: <ArrowDownTrayIcon className="w-5 h-5" />, color: 'text-red-500 dark:text-red-400' },
  [StockAdjustmentType.ManualEdit]: { icon: <PencilIcon className="w-5 h-5" />, color: 'text-yellow-600 dark:text-yellow-400' },
  [StockAdjustmentType.Restock]: { icon: <ArrowUpTrayIcon className="w-5 h-5" />, color: 'text-green-500 dark:text-green-400' },
  [StockAdjustmentType.StockAdjustment]: { icon: <WrenchScrewdriverIcon className="w-5 h-5" />, color: 'text-blue-500 dark:text-blue-400' },
};

const StockHistoryLog: React.FC<StockHistoryLogProps> = ({ history }) => {
  if (!history || history.length === 0) {
    return (
      <div className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
        No stock history available.
      </div>
    );
  }

  return (
    <div>
      <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-2">Stock History</h4>
      <div className="border border-gray-200 dark:border-gray-700 rounded-md max-h-64 overflow-y-auto bg-gray-50 dark:bg-gray-900">
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {history.map((entry) => {
            const details = typeDetails[entry.type];
            const changeSign = entry.quantityChange > 0 ? '+' : '';
            return (
              <li key={entry.id} className="p-3 flex items-start justify-between text-sm hover:bg-gray-100 dark:hover:bg-gray-800">
                <div className="flex items-start">
                  <span className={`mt-1 ${details.color}`}>{details.icon}</span>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900 dark:text-gray-100">{entry.type}</p>
                    {entry.reason && <p className="text-gray-600 dark:text-gray-400 text-xs italic">"{entry.reason}"</p>}
                    <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">{new Date(entry.date).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                    <p className={`font-semibold ${entry.quantityChange > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {changeSign}{entry.quantityChange}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-xs">New Total: {entry.newQuantity}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default StockHistoryLog;