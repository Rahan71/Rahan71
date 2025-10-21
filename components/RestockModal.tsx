import React, { useState, useMemo, useEffect } from 'react';
import { InventoryItem, RestockCartItem } from '../types';
import { XMarkIcon, PlusIcon, MinusIcon, TrashIcon, SearchIcon, ArrowUpTrayIcon } from './Icons';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
  onCompleteRestock: (restockList: RestockCartItem[], date: string) => void;
  initialItem?: InventoryItem | null;
}

interface RestockListItem extends RestockCartItem {
  error?: string;
}

const RestockModal: React.FC<RestockModalProps> = ({ isOpen, onClose, inventory, onCompleteRestock, initialItem }) => {
  const [restockList, setRestockList] = useState<RestockListItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [justAddedItemId, setJustAddedItemId] = useState<string | null>(null);
  const [restockDate, setRestockDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const modalRef = useFocusTrap(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      const initialList: RestockListItem[] = [];
      if (initialItem) {
        initialList.push({
          itemId: initialItem.id,
          name: initialItem.name,
          quantityToAdd: 1,
          currentQuantity: initialItem.quantity,
          imageUrl: initialItem.imageUrl,
          purchasePrice: initialItem.purchasePrice,
          sellPrice: initialItem.sellPrice,
        });
        setJustAddedItemId(initialItem.id);
        setTimeout(() => {
            setJustAddedItemId(null);
        }, 1000);
      }
      setRestockList(initialList);
      setSearchTerm('');
      setRestockDate(new Date().toISOString().slice(0, 10));
    }
  }, [isOpen, initialItem]);
  
  const searchResults = useMemo(() => {
    if (!searchTerm) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    return inventory.filter(item => 
      !restockList.some(restockItem => restockItem.itemId === item.id) &&
      (item.name.toLowerCase().includes(lowercasedTerm) || item.sku.toLowerCase().includes(lowercasedTerm))
    ).slice(0, 5);
  }, [searchTerm, inventory, restockList]);

  const addToRestockList = (item: InventoryItem) => {
    const newRestockItem: RestockListItem = {
      itemId: item.id,
      name: item.name,
      quantityToAdd: 1,
      currentQuantity: item.quantity,
      imageUrl: item.imageUrl,
      purchasePrice: item.purchasePrice,
      sellPrice: item.sellPrice,
    };
    setRestockList(prev => [...prev, newRestockItem]);
    setSearchTerm('');
    setJustAddedItemId(item.id);
    setTimeout(() => {
        setJustAddedItemId(null);
    }, 1000); // Animation duration is 1s
  };
  
    const updateQuantity = (itemId: string, value: string) => {
    setRestockList(prev => prev.map(item => {
      if (item.itemId === itemId) {
        if (value === '') {
          return { ...item, quantityToAdd: 0, error: 'Quantity is required.' };
        }
        const numValue = parseInt(value, 10);
        if (isNaN(numValue) || numValue <= 0) {
          return { ...item, quantityToAdd: numValue || 0, error: 'Quantity must be a positive number.' };
        }
        return { ...item, quantityToAdd: numValue, error: undefined };
      }
      return item;
    }));
  };
  
  const updatePrice = (itemId: string, field: 'purchasePrice' | 'sellPrice', value: string) => {
    setRestockList(prev => prev.map(item => {
        if (item.itemId === itemId) {
            const numValue = parseFloat(value) || 0;
            if (numValue < 0) {
                 return { ...item, [field]: 0 };
            }
            return { ...item, [field]: numValue };
        }
        return item;
    }));
  };

  const removeFromRestockList = (itemId: string) => {
    setRestockList(prev => prev.filter(item => item.itemId !== itemId));
  };
  
  const handleComplete = () => {
    const hasErrors = restockList.some(item => !!item.error || item.quantityToAdd <= 0);
    if (hasErrors) {
        alert("Please fix the errors in the restock list before confirming.");
        return;
    }
    const listToSubmit: RestockCartItem[] = restockList.map(({error, ...rest}) => rest);
    onCompleteRestock(listToSubmit, restockDate);
    onClose();
  };

  const hasErrors = useMemo(() => {
    return restockList.some(item => !!item.error || item.quantityToAdd <= 0);
  }, [restockList]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-start p-4 pt-16"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restock-modal-title"
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h3 id="restock-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">Restock Inventory</h3>
            <button onClick={onClose} aria-label="Close restock modal" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <div className="relative mt-4">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for products to restock..."
              aria-label="Search for products to restock"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            />
            {searchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 shadow-lg rounded-md border border-gray-200 dark:border-gray-600">
                <ul role="listbox" className="py-1">
                  {searchResults.map(item => (
                    <li key={item.id} role="option" aria-selected="false" onClick={() => addToRestockList(item)} className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer flex items-center text-sm">
                       <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/200`} alt={item.name} className="h-8 w-8 rounded-full object-cover mr-3 flex-shrink-0" />
                       <div className="flex-grow flex justify-between items-center">
                         <span>{item.name} <span className="text-gray-400">({item.sku})</span></span>
                         <span className="text-gray-500 dark:text-gray-400">Current Stock: {item.quantity}</span>
                       </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="p-6 flex-grow overflow-y-auto">
          {restockList.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm">Your restock list is empty.</p>
              <p className="text-xs text-gray-400">Use the search bar above to add products to restock.</p>
            </div>
          ) : (
            <div className="flow-root">
              <ul className="-my-6 divide-y divide-gray-200 dark:divide-gray-700">
                {restockList.map(item => (
                  <li key={item.itemId} className={`flex py-4 ${item.itemId === justAddedItemId ? 'animate-flash rounded-lg -mx-2 px-2' : ''}`}>
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 dark:border-gray-700">
                      <img src={item.imageUrl || `https://picsum.photos/seed/${item.itemId}/200`} alt={item.name} className="h-full w-full object-cover object-center" />
                    </div>
                    <div className="ml-4 flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900 dark:text-gray-100">
                          <h3>{item.name}</h3>
                           <button type="button" onClick={() => removeFromRestockList(item.itemId)} aria-label={`Remove ${item.name} from restock list`} className="font-medium text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300">
                            <TrashIcon className="w-5 h-5"/>
                          </button>
                        </div>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Current Stock: {item.currentQuantity}</p>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                            <div className="flex items-center">
                                <label htmlFor={`quantity-${item.itemId}`} className="mr-2 font-medium text-gray-700 dark:text-gray-300">Qty:</label>
                                <input 
                                type="number" 
                                id={`quantity-${item.itemId}`}
                                value={item.quantityToAdd || ''} 
                                onChange={e => updateQuantity(item.itemId, e.target.value)}
                                min="1" 
                                className={`w-20 text-center rounded-md shadow-sm sm:text-sm dark:bg-gray-700 dark:text-gray-100 ${item.error ? 'border-red-500 text-red-900 focus:outline-none focus:ring-red-500 focus:border-red-500' : 'border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500'}`}
                                aria-invalid={!!item.error}
                                aria-describedby={item.error ? `quantity-error-${item.itemId}` : undefined}
                                />
                            </div>
                            <div className="flex items-center">
                                <label htmlFor={`purchasePrice-${item.itemId}`} className="mr-2 font-medium text-gray-700 dark:text-gray-300">Buy Price:</label>
                                <input 
                                    type="number" 
                                    id={`purchasePrice-${item.itemId}`}
                                    value={item.purchasePrice} 
                                    onChange={e => updatePrice(item.itemId, 'purchasePrice', e.target.value)}
                                    min="0"
                                    step="0.01"
                                    className="w-24 text-center rounded-md shadow-sm sm:text-sm dark:bg-gray-700 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div className="flex items-center">
                                <label htmlFor={`sellPrice-${item.itemId}`} className="mr-2 font-medium text-gray-700 dark:text-gray-300">Sell Price:</label>
                                <input 
                                    type="number" 
                                    id={`sellPrice-${item.itemId}`}
                                    value={item.sellPrice} 
                                    onChange={e => updatePrice(item.itemId, 'sellPrice', e.target.value)}
                                    min="0"
                                    step="0.01"
                                    className="w-24 text-center rounded-md shadow-sm sm:text-sm dark:bg-gray-700 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>
                        {item.error && <p id={`quantity-error-${item.itemId}`} className="mt-2 text-xs text-red-600 dark:text-red-400">{item.error}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-900">
          <div className="flex justify-between items-end">
            <div>
                <label htmlFor="restockDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Restock Date</label>
                <input
                    type="date"
                    id="restockDate"
                    value={restockDate}
                    onChange={e => setRestockDate(e.target.value)}
                    className="mt-1 block rounded-md border-gray-300 shadow-sm sm:text-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                />
            </div>
            <div className="flex space-x-3">
                <button type="button" onClick={onClose} className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={handleComplete}
                    disabled={restockList.length === 0 || hasErrors}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                    Confirm Restock
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestockModal;