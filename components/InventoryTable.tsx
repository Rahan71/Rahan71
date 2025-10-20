import React from 'react';
import { InventoryItem, StockStatus } from '../types';
import { PencilIcon, TrashIcon } from './Icons';

interface InventoryTableProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onView: (item: InventoryItem) => void;
}

const getStatus = (quantity: number): StockStatus => {
  if (quantity === 0) return StockStatus.OutOfStock;
  if (quantity <= 10) return StockStatus.LowStock;
  return StockStatus.InStock;
};

const statusColors: Record<StockStatus, string> = {
  [StockStatus.InStock]: 'bg-green-100 text-green-800',
  [StockStatus.LowStock]: 'bg-yellow-100 text-yellow-800',
  [StockStatus.OutOfStock]: 'bg-red-100 text-red-800',
};

const StockStatusBadge: React.FC<{ status: StockStatus }> = ({ status }) => (
  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[status]}`}>
    {status}
  </span>
);

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onEdit, onDelete, onView }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };
  
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sell Price</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.length === 0 ? (
                <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        No items found. Try adjusting your search or add a new item.
                    </td>
                </tr>
            ) : (
                items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onView(item)}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <img className="h-10 w-10 rounded-full object-cover" src={item.imageUrl || 'https://picsum.photos/200'} alt={item.name} />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.sku}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(item.sellPrice)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StockStatusBadge status={getStatus(item.quantity)} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-4">
                    <button onClick={(e) => { e.stopPropagation(); onEdit(item); }} className="text-indigo-600 hover:text-indigo-900">
                      <PencilIcon />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(item); }} className="text-red-600 hover:text-red-900">
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;