import React from 'react';
import { Invoice } from '../types';
import { EyeIcon, ChevronUpIcon, ChevronDownIcon, ChevronUpDownIcon } from './Icons';
import { SortConfig } from '../hooks/useSortableData';

interface SalesHistoryProps {
  invoices: Invoice[];
  filterType: string;
  onFilterChange: (type: string) => void;
  customDateRange: { start: string; end: string };
  onDateChange: (range: { start: string; end: string }) => void;
  onViewInvoice: (invoiceId: string) => void;
  requestSort: (key: keyof Invoice) => void;
  sortConfig: SortConfig<Invoice> | null;
}

const FilterButton: React.FC<{ label: string; value: string; activeValue: string; onClick: (value: string) => void }> = ({ label, value, activeValue, onClick }) => {
    const isActive = value === activeValue;
    const baseClasses = "px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500";
    const activeClasses = "bg-indigo-600 text-white";
    const inactiveClasses = "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 dark:border-gray-600";
    return (
        <button role="radio" aria-checked={isActive} onClick={() => onClick(value)} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            {label}
        </button>
    );
};

const SortableHeader: React.FC<{
    columnKey: keyof Invoice;
    title: string;
    requestSort: (key: keyof Invoice) => void;
    sortConfig: SortConfig<Invoice> | null;
    className?: string;
}> = ({ columnKey, title, requestSort, sortConfig, className = '' }) => {
    const isSorted = sortConfig?.key === columnKey;
    const direction = sortConfig?.direction;
    const sortState = isSorted ? direction : 'none';

    const Icon = isSorted
        ? (direction === 'ascending' ? ChevronUpIcon : ChevronDownIcon)
        : ChevronUpDownIcon;

    return (
        <th
            scope="col"
            className={`px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider ${className}`}
            aria-sort={sortState}
        >
            <button onClick={() => requestSort(columnKey)} className="flex items-center space-x-1 group">
                <span>{title}</span>
                <Icon className={`w-4 h-4 ${isSorted ? 'text-gray-700 dark:text-gray-200' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
            </button>
        </th>
    );
};

const SalesHistory: React.FC<SalesHistoryProps> = ({ invoices, filterType, onFilterChange, customDateRange, onDateChange, onViewInvoice, requestSort, sortConfig }) => {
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
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Sales History</h2>
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div
            role="radiogroup"
            aria-labelledby="sales-filter-label"
            className="flex items-center gap-2 flex-wrap"
        >
            <span id="sales-filter-label" className="sr-only">Sales Period Filter</span>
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
            <label htmlFor="start-date" className="sr-only">Start Date</label>
            <input
              type="date"
              id="start-date"
              name="start"
              value={customDateRange.start}
              onChange={handleDateInputChange}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
            />
            <span className="text-gray-500 dark:text-gray-400">to</span>
            <label htmlFor="end-date" className="sr-only">End Date</label>
            <input
              type="date"
              id="end-date"
              name="end"
              value={customDateRange.end}
              onChange={handleDateInputChange}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
            />
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <SortableHeader columnKey="id" title="Invoice ID" requestSort={requestSort} sortConfig={sortConfig} className="text-left" />
              <SortableHeader columnKey="date" title="Date" requestSort={requestSort} sortConfig={sortConfig} className="text-left" />
              <SortableHeader columnKey="total" title="Total Amount" requestSort={requestSort} sortConfig={sortConfig} className="text-right" />
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  No sales found for the selected period.
                </td>
              </tr>
            ) : (
              invoices.map(invoice => (
                <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(invoice.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 text-right font-semibold">{formatCurrency(invoice.total)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => onViewInvoice(invoice.id)} aria-label={`View invoice ${invoice.id}`} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center">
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