import React from 'react';
import { Invoice } from '../types';
import { EyeIcon } from './Icons';

interface SalesHistoryProps {
  invoices: Invoice[];
  filterType: string;
  onFilterChange: (type: string) => void;
  customDateRange: { start: string; end: string };
  onDateChange: (range: { start: string; end: string }) => void;
  onViewInvoice: (invoiceId: string) => void;
}

const FilterButton: React.FC<{ label: string; value: string; activeValue: string; onClick: (value: string) => void }> = ({ label, value, activeValue, onClick }) => {
    const isActive = value === activeValue;
    const baseClasses = "px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500";
    const activeClasses = "bg-indigo-600 text-white";
    const inactiveClasses = "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300";
    return (
        <button onClick={() => onClick(value)} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            {label}
        </button>
    );
};


const SalesHistory: React.FC<SalesHistoryProps> = ({ invoices, filterType, onFilterChange, customDateRange, onDateChange, onViewInvoice }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };
  
  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onDateChange({ ...customDateRange, [name]: value });
  };

  const filters = [
    { label: 'All Time', value: 'all' },
    { label: 'Last 7 Days', value: '7days' },
    { label: 'This Month', value: 'thisMonth' },
    { label: 'Custom Range', value: 'custom' },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Sales History</h2>
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
            {filters.map(filter => (
                <FilterButton 
                    key={filter.value}
                    label={filter.label}
                    value={filter.value}
                    activeValue={filterType}
                    onClick={onFilterChange}
                />
            ))}
        </div>

        {filterType === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              name="start"
              value={customDateRange.start}
              onChange={handleDateInputChange}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              name="end"
              value={customDateRange.end}
              onChange={handleDateInputChange}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice ID</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                  No sales found for the selected period.
                </td>
              </tr>
            ) : (
              invoices.map(invoice => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{invoice.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(invoice.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 text-right font-semibold">{formatCurrency(invoice.total)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => onViewInvoice(invoice.id)} className="text-indigo-600 hover:text-indigo-900 inline-flex items-center">
                        <EyeIcon className="w-5 h-5 mr-1" /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesHistory;