



// FIX: Import `useMemo` from React to resolve the "Cannot find name" error.
import React, { useState, useEffect, useMemo } from 'react';
import { InventoryItem } from '../types';
import { generateDescription } from '../services/geminiService';
import { SparklesIcon, XMarkIcon } from './Icons';
import StockHistoryLog from './StockHistoryLog';
import ConfirmationModal from './ConfirmationModal';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
  itemToEdit: InventoryItem | null;
}

const InventoryFormModal: React.FC<InventoryFormModalProps> = ({ isOpen, onClose, onSave, itemToEdit }) => {
  const [item, setItem] = useState<Omit<InventoryItem, 'id' | 'history'>>({
    name: '', sku: '', quantity: 0, purchasePrice: 0, sellPrice: 0, category: '', description: '', imageUrl: '', lowStockThreshold: 10
  });
  const [initialState, setInitialState] = useState<typeof item | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
        const initialState = itemToEdit
            ? { ...itemToEdit }
            : { name: '', sku: '', quantity: 0, purchasePrice: 0, sellPrice: 0, category: '', description: '', imageUrl: 'https://picsum.photos/200', lowStockThreshold: 10 };
        
        const { id, history, ...editableState } = initialState;
        setItem(editableState);
        setInitialState(editableState);
    }
  }, [itemToEdit, isOpen]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(item) !== JSON.stringify(initialState);
  }, [item, initialState]);

  const handleAttemptClose = () => {
    if (hasUnsavedChanges) {
      setIsCloseConfirmOpen(true);
    } else {
      onClose();
    }
  };

  const modalRef = useFocusTrap(isOpen, handleAttemptClose);

  const handleConfirmClose = () => {
    setIsCloseConfirmOpen(false);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setItem(prev => ({ ...prev, [name]: name === 'quantity' || name === 'purchasePrice' || name === 'sellPrice' || name === 'lowStockThreshold' ? parseFloat(value) || 0 : value }));
  };

  const handleGenerateDescription = async () => {
    if (!item.name) {
        alert("Please enter an item name first.");
        return;
    }
    setIsGenerating(true);
    const description = await generateDescription(item.name);
    setItem(prev => ({ ...prev, description }));
    setIsGenerating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalItem: InventoryItem = itemToEdit
      ? { ...item, id: itemToEdit.id, history: itemToEdit.history || [] }
      : { ...item, id: new Date().toISOString(), history: [] };
    onSave(finalItem);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <form onSubmit={handleSubmit} className="flex flex-col flex-grow min-h-0">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h3 id="form-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">{itemToEdit ? 'Edit Item' : 'Add New Item'}</h3>
              <button type="button" onClick={handleAttemptClose} aria-label="Close modal" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 flex-grow overflow-y-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Item Name</label>
                <input type="text" name="name" id="name" value={item.name} onChange={handleChange} required aria-required="true" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
              <div>
                <label htmlFor="sku" className="block text-sm font-medium text-gray-700 dark:text-gray-300">SKU</label>
                <input type="text" name="sku" id="sku" value={item.sku} onChange={handleChange} required aria-required="true" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <input type="text" name="category" id="category" value={item.category} onChange={handleChange} required aria-required="true" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
               <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stock Quantity</label>
                <input type="number" name="quantity" id="quantity" value={item.quantity} onChange={handleChange} required aria-required="true" min="0" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
               <div>
                <label htmlFor="lowStockThreshold" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Low Stock Threshold</label>
                <input type="number" name="lowStockThreshold" id="lowStockThreshold" value={item.lowStockThreshold} onChange={handleChange} required aria-required="true" min="0" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
              <div>
                <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Purchase Price (BDT)</label>
                <input type="number" name="purchasePrice" id="purchasePrice" value={item.purchasePrice} onChange={handleChange} required aria-required="true" min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="sellPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Sell Price (BDT)</label>
                <input type="number" name="sellPrice" id="sellPrice" value={item.sellPrice} onChange={handleChange} required aria-required="true" min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
            </div>
             <div>
                <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image URL</label>
                <input type="text" name="imageUrl" id="imageUrl" value={item.imageUrl} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100" />
              </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea name="description" id="description" value={item.description} onChange={handleChange} rows={4} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-gray-100"></textarea>
               <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} aria-disabled={isGenerating} className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300">
                <SparklesIcon className="w-4 h-4 mr-2" />
                {isGenerating ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>
            
            {itemToEdit && itemToEdit.history && (
              <StockHistoryLog history={itemToEdit.history} />
            )}
          </div>

          <div className="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-end space-x-3">
              <button type="button" onClick={handleAttemptClose} className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Cancel
              </button>
              <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <ConfirmationModal
      isOpen={isCloseConfirmOpen}
      onClose={() => setIsCloseConfirmOpen(false)}
      onConfirm={handleConfirmClose}
      title="Discard Changes?"
      message="You have unsaved changes. Are you sure you want to discard them?"
    />
    </>
  );
};

export default InventoryFormModal;