import React, { useState, useEffect } from 'react';
import { InventoryItem, StockStatus } from '../types';
import { XMarkIcon, PencilIcon, WrenchScrewdriverIcon } from './Icons';
import StockHistoryLog from './StockHistoryLog';
import { useFocusTrap } from '../hooks/useFocusTrap';

// New Component for Stock Adjustment
interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newQuantity: number, reason: string) => void;
  item: InventoryItem | null;
}

const ADJUSTMENT_REASONS = [
    'Stock Count Correction',
    'Damaged Goods',
    'Returned Item',
    'Lost / Stolen',
    'Found Inventory',
    'Other'
];

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({ isOpen, onClose, onConfirm, item }) => {
    const [newQuantity, setNewQuantity] = useState(0);
    const [reason, setReason] = useState(ADJUSTMENT_REASONS[0]);
    const [otherReason, setOtherReason] = useState('');
    const modalRef = useFocusTrap(isOpen, onClose);

    useEffect(() => {
        if (item) {
            setNewQuantity(item.quantity);
        }
        setReason(ADJUSTMENT_REASONS[0]);
        setOtherReason('');
    }, [item, isOpen]);

    if (!isOpen || !item) return null;

    const quantityChange = newQuantity - item.quantity;
    const isAdjustmentValid = quantityChange !== 0 && newQuantity >= 0;

    const handleConfirm = () => {
        if (!isAdjustmentValid) return;
        const finalReason = reason === 'Other' ? otherReason.trim() : reason;
        if (!finalReason) {
            alert('Please provide a reason for the adjustment.');
            return;
        }
        onConfirm(newQuantity, finalReason);
    };

    const changeSign = quantityChange > 0 ? '+' : '';
    const changeColor = quantityChange > 0 ? 'text-green-600 dark:text-green-400' : quantityChange < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400';

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="adjust-modal-title"
        >
            <div 
                ref={modalRef}
                tabIndex={-1}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
                <div className="p-6">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 id="adjust-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                           <WrenchScrewdriverIcon className="w-6 h-6 mr-3 text-indigo-600 dark:text-indigo-400" />
                           Adjust Stock
                        </h3>
                        <button onClick={onClose} aria-label="Close adjustment modal" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="mt-6 space-y-6">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Item</p>
                            <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">{item.name}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 items-center">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Stock</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{item.quantity}</p>
                            </div>
                             <div className="text-center">
                                <p className={`text-3xl font-bold ${changeColor}`}>{quantityChange === 0 ? '—' : `${changeSign}${quantityChange}`}</p>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Change</p>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="newQuantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Stock Quantity</label>
                            <input
                                type="number"
                                id="newQuantity"
                                value={newQuantity}
                                onChange={(e) => setNewQuantity(parseInt(e.target.value, 10) >= 0 ? parseInt(e.target.value, 10) : 0)}
                                min="0"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-lg text-center font-bold dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>

                        <div>
                             <label htmlFor="reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Reason for Adjustment</label>
                             <select
                                id="reason"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                             >
                                {ADJUSTMENT_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                             </select>
                        </div>

                        {reason === 'Other' && (
                             <div>
                                <label htmlFor="otherReason" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Please Specify</label>
                                <input
                                    type="text"
                                    id="otherReason"
                                    value={otherReason}
                                    onChange={(e) => setOtherReason(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="e.g. Promotional giveaway"
                                    required
                                    aria-required="true"
                                />
                            </div>
                        )}
                        
                    </div>
                    <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-end space-x-3">
                            <button type="button" onClick={onClose} className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirm}
                                disabled={!isAdjustmentValid}
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
                            >
                                Confirm Adjustment
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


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


interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: (item: InventoryItem) => void;
  onAdjustStock: (item: InventoryItem) => void;
  item: InventoryItem | null;
}

const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ isOpen, onClose, onEdit, item, onAdjustStock }) => {
  const modalRef = useFocusTrap(isOpen, onClose);
  
  if (!isOpen || !item) return null;

  const stockStatus = getStatus(item);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div>
            <h3 id="detail-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">{item.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">SKU: {item.sku}</p>
          </div>
          <button onClick={onClose} aria-label="Close item details" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 flex-grow overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <img
                src={item.imageUrl || 'https://picsum.photos/400'}
                alt={item.name}
                className="w-full h-auto object-cover rounded-lg shadow-md"
              />
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Category</p>
                    <p className="text-lg text-gray-900 dark:text-gray-100">{item.category}</p>
                  </div>
                  <StockStatusBadge status={stockStatus} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-center md:text-left">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock Quantity</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{item.quantity}</p>
                    <p className="text-xs text-gray-400">Alert at: {item.lowStockThreshold ?? 10}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Purchase Price</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(item.purchasePrice)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sell Price</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(item.sellPrice)}</p>
                  </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Description</p>
                <p className="text-gray-700 dark:text-gray-300 mt-1">{item.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <StockHistoryLog history={item.history} />
          </div>
        </div>

        <div className="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Close
          </button>
           <button
            type="button"
            onClick={() => onAdjustStock(item)}
            className="inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            <WrenchScrewdriverIcon className="w-4 h-4 mr-2" />
            Adjust Stock
          </button>
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PencilIcon className="w-4 h-4 mr-2" />
            Edit Item
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailModal;