import React from 'react';
import { InventoryItem, StockStatus } from '../types';
import { PencilIcon, TrashIcon, ChevronUpIcon, ChevronDownIcon, ChevronUpDownIcon } from './Icons';
import { SortConfig } from '../hooks/useSortableData';

interface InventoryTableProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onView: (item: InventoryItem) => void;
  requestSort: (key: keyof InventoryItem) => void;
  sortConfig: SortConfig<InventoryItem> | null;
}

const getStatus = (item: InventoryItem): StockStatus => {
  if (item.quantity === 0) return StockStatus.OutOfStock;
  if (item.quantity <= (item.lowStockThreshold ?? 10)) return StockStatus.LowStock;
  return StockStatus.InStock;
};

const statusColors: Record<StockStatus, string> = {
  [StockStatus.InStock]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  [StockStatus.LowStock]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [StockStatus.OutOfStock]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const StockStatusBadge: React.FC<{ status: StockStatus }> = ({ status }) => (
  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[status]}`}>
    {status}
  </span>
);

const StockProgressBar: React.FC<{ item: InventoryItem }> = ({ item }) => {
  const { quantity, lowStockThreshold = 10 } = item;
  const status = getStatus(item);

  const maxStock = Math.max(30, (lowStockThreshold * 3));
  const percentage = Math.min((quantity / maxStock) * 100, 100);

  const progressBarColor = {
    [StockStatus.InStock]: 'bg-green-500',
    [StockStatus.LowStock]: 'bg-yellow-500',
    [StockStatus.OutOfStock]: 'bg-red-500',
  }[status];

  return (
    <div className="flex items-center">
      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-8 text-right mr-3">{quantity}</span>
      <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5" title={`Stock: ${quantity}`}>
        <div 
          className={`${progressBarColor} h-2.5 rounded-full`} 
          style={{ width: `${percentage}%` }}
          aria-valuenow={quantity}
          aria-valuemin={0}
          aria-valuemax={maxStock}
          role="progressbar"
          aria-label={`Stock level: ${quantity}`}
        ></div>
      </div>
    </div>
  );
};

const SortableHeader: React.FC<{
    columnKey: keyof InventoryItem;
    title: string;
    requestSort: (key: keyof InventoryItem) => void;
    sortConfig: SortConfig<InventoryItem> | null;
}> = ({ columnKey, title, requestSort, sortConfig }) => {
    const isSorted = sortConfig?.key === columnKey;
    const direction = sortConfig?.direction;
    const sortState = isSorted ? direction : 'none';

    const Icon = isSorted
        ? (direction === 'ascending' ? ChevronUpIcon : ChevronDownIcon)
        : ChevronUpDownIcon;

    return (
        <th
            scope="col"
            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
            aria-sort={sortState}
        >
            <button onClick={() => requestSort(columnKey)} className="flex items-center space-x-1 group">
                <span>{title}</span>
                <Icon className={`w-4 h-4 ${isSorted ? 'text-gray-700 dark:text-gray-200' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
            </button>
        </th>
    );
};


const InventoryTable: React.FC<InventoryTableProps> = ({ items, onEdit, onDelete, onView, requestSort, sortConfig }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <SortableHeader columnKey="name" title="Item" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader columnKey="sku" title="SKU" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader columnKey="category" title="Category" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader columnKey="quantity" title="Stock" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader columnKey="sellPrice" title="Sell Price" requestSort={requestSort} sortConfig={sortConfig} />
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {items.length === 0 ? (
                <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        No items found. Try adjusting your search or add a new item.
                    </td>
                </tr>
            ) : (
                items.map((item) => {
                  const status = getStatus(item);
                  const rowClasses = {
                    [StockStatus.InStock]: 'hover:bg-gray-50 dark:hover:bg-gray-700',
                    [StockStatus.LowStock]: 'bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/20 dark:hover:bg-yellow-900/40',
                    [StockStatus.OutOfStock]: 'bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40',
                  }[status];

                  return (
                    <tr key={item.id} className={`cursor-pointer ${rowClasses}`} onClick={() => onView(item)} aria-label={`View details for ${item.name}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-full object-cover" src={item.imageUrl || 'https://picsum.photos/200'} alt={item.name} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.sku}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.category}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StockProgressBar item={item} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{formatCurrency(item.sellPrice)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StockStatusBadge status={status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-4">
                          <button onClick={(e) => { e.stopPropagation(); onEdit(item); }} aria-label={`Edit ${item.name}`} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300">
                            <PencilIcon />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); onDelete(item); }} aria-label={`Delete ${item.name}`} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;