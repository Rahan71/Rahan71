
import React, { useState, useMemo } from 'react';
import { InventoryItem, StockHistoryEntry, StockAdjustmentType } from '../types';
import { ArrowDownTrayIcon, ArrowUpTrayIcon, WrenchScrewdriverIcon, SparklesIcon, PencilIcon } from './Icons';

interface DailyLogEntry extends StockHistoryEntry {
    itemName: string;
    itemId: string;
}

const typeDetails: Record<StockAdjustmentType, { icon: React.ReactNode; color: string }> = {
  [StockAdjustmentType.InitialStock]: { icon: <SparklesIcon className="w-5 h-5" />, color: 'text-indigo-500 dark:text-indigo-400' },
  [StockAdjustmentType.Sale]: { icon: <ArrowDownTrayIcon className="w-5 h-5" />, color: 'text-red-500 dark:text-red-400' },
  [StockAdjustmentType.ManualEdit]: { icon: <PencilIcon className="w-5 h-5" />, color: 'text-yellow-600 dark:text-yellow-400' },
  [StockAdjustmentType.Restock]: { icon: <ArrowUpTrayIcon className="w-5 h-5" />, color: 'text-green-500 dark:text-green-400' },
  [StockAdjustmentType.StockAdjustment]: { icon: <WrenchScrewdriverIcon className="w-5 h-5" />, color: 'text-blue-500 dark:text-blue-400' },
};

const DailyStockLog: React.FC<{ items: InventoryItem[] }> = ({ items }) => {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

    const dailyLogEntries = useMemo(() => {
        const log: DailyLogEntry[] = [];
        
        // Use UTC date parts to avoid timezone issues
        const targetDate = new Date(selectedDate + 'T00:00:00Z');
        const targetDay = targetDate.getUTCFullYear() + '-' + (targetDate.getUTCMonth() + 1).toString().padStart(2, '0') + '-' + targetDate.getUTCDate().toString().padStart(2, '0');

        items.forEach(item => {
            if (item.history) {
              item.history.forEach(entry => {
                  const entryDate = new Date(entry.date);
                  const entryDay = entryDate.getFullYear() + '-' + (entryDate.getMonth() + 1).toString().padStart(2, '0') + '-' + entryDate.getDate().toString().padStart(2, '0');
                  
                  // Compare date strings directly to avoid timezone mismatches
                  if (entryDay === selectedDate) {
                      log.push({ ...entry, itemName: item.name, itemId: item.id });
                  }
              });
            }
        });
        
        // Sort entries by date, most recent first
        return log.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    }, [items, selectedDate]);

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Daily Stock Activity Log</h2>
                <div className="flex items-center gap-2">
                    <label htmlFor="log-date" className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Date:</label>
                    <input
                        type="date"
                        id="log-date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Activity</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Change</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">New Quantity</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {dailyLogEntries.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                    No stock activity recorded on this date.
                                </td>
                            </tr>
                        ) : (
                            dailyLogEntries.map(entry => {
                                const details = typeDetails[entry.type];
                                const changeSign = entry.quantityChange > 0 ? '+' : '';
                                return (
                                    <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(entry.date).toLocaleTimeString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {entry.itemName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            <div className="flex items-center">
                                                <span className={`mr-2 ${details.color}`}>{details.icon}</span>
                                                <div>
                                                  <p>{entry.type}</p>
                                                  {entry.reason && <p className="text-xs italic text-gray-400">"{entry.reason}"</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold text-right ${entry.quantityChange > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                            {changeSign}{entry.quantityChange}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 text-right font-medium">
                                            {entry.newQuantity}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DailyStockLog;
