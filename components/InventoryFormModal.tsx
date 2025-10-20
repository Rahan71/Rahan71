import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types';
import { generateDescription } from '../services/geminiService';
import { SparklesIcon, XMarkIcon } from './Icons';
import StockHistoryLog from './StockHistoryLog';

interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
  itemToEdit: InventoryItem | null;
}

const InventoryFormModal: React.FC<InventoryFormModalProps> = ({ isOpen, onClose, onSave, itemToEdit }) => {
  const [item, setItem] = useState<Omit<InventoryItem, 'id' | 'history'>>({
    name: '', sku: '', quantity: 0, purchasePrice: 0, sellPrice: 0, category: '', description: '', imageUrl: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (itemToEdit) {
      const { id, history, ...editableProps } = itemToEdit;
      setItem(editableProps);
    } else {
      setItem({ name: '', sku: '', quantity: 0, purchasePrice: 0, sellPrice: 0, category: '', description: '', imageUrl: 'https://picsum.photos/200' });
    }
  }, [itemToEdit, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setItem(prev => ({ ...prev, [name]: name === 'quantity' || name === 'purchasePrice' || name === 'sellPrice' ? parseFloat(value) || 0 : value }));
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
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center pb-4 border-b">
            <h3 className="text-xl font-semibold text-gray-900">{itemToEdit ? 'Edit Item' : 'Add New Item'}</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Item Name</label>
                <input type="text" name="name" id="name" value={item.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="sku" className="block text-sm font-medium text-gray-700">SKU</label>
                <input type="text" name="sku" id="sku" value={item.sku} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                <input type="text" name="category" id="category" value={item.category} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                <input type="number" name="quantity" id="quantity" value={item.quantity} onChange={handleChange} required min="0" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700">Purchase Price (BDT)</label>
                <input type="number" name="purchasePrice" id="purchasePrice" value={item.purchasePrice} onChange={handleChange} required min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="sellPrice" className="block text-sm font-medium text-gray-700">Sell Price (BDT)</label>
                <input type="number" name="sellPrice" id="sellPrice" value={item.sellPrice} onChange={handleChange} required min="0" step="0.01" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
            </div>
             <div>
                <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">Image URL</label>
                <input type="text" name="imageUrl" id="imageUrl" value={item.imageUrl} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
              </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
              <textarea name="description" id="description" value={item.description} onChange={handleChange} rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"></textarea>
               <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300">
                <SparklesIcon className="w-4 h-4 mr-2" />
                {isGenerating ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>
            
            {itemToEdit && itemToEdit.history && (
              <StockHistoryLog history={itemToEdit.history} />
            )}

            <div className="pt-5 border-t">
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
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
    </div>
  );
};

export default InventoryFormModal;