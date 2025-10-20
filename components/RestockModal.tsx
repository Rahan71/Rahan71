import React, { useState, useMemo, useEffect } from 'react';
import { InventoryItem, RestockCartItem } from '../types';
import { XMarkIcon, PlusIcon, MinusIcon, TrashIcon, SearchIcon, ArrowUpTrayIcon } from './Icons';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
  onCompleteRestock: (restockList: RestockCartItem[]) => void;
}

const RestockModal: React.FC<RestockModalProps> = ({ isOpen, onClose, inventory, onCompleteRestock }) => {
  const [restockList, setRestockList] = useState<RestockCartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [justAddedItemId, setJustAddedItemId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRestockList([]);
      setSearchTerm('');
    }
  }, [isOpen]);
  
  const searchResults = useMemo(() => {
    if (!searchTerm) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    return inventory.filter(item => 
      !restockList.some(restockItem => restockItem.itemId === item.id) &&
      (item.name.toLowerCase().includes(lowercasedTerm) || item.sku.toLowerCase().includes(lowercasedTerm))
    ).slice(0, 5);
  }, [searchTerm, inventory, restockList]);

  const addToRestockList = (item: InventoryItem) => {
    const newRestockItem: RestockCartItem = {
      itemId: item.id,
      name: item.name,
      quantityToAdd: 1,
      currentQuantity: item.quantity,
      imageUrl: item.imageUrl,
    };
    setRestockList(prev => [...prev, newRestockItem]);
    setSearchTerm('');
    setJustAddedItemId(item.id);
    setTimeout(() => {
        setJustAddedItemId(null);
    }, 1000); // Animation duration is 1s
  };
  
  const updateQuantity = (itemId: string, newQuantity: number) => {
    setRestockList(prev => prev.map(item => {
      if (item.itemId === itemId) {
        const clampedQuantity = Math.max(1, newQuantity);
        return { ...item, quantityToAdd: clampedQuantity };
      }
      return item;
    }));
  };
  
  const removeFromRestockList = (itemId: string) => {
    setRestockList(prev => prev.filter(item => item.itemId !== itemId));
  };
  
  const handleComplete = () => {
    onCompleteRestock(restockList);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-start p-4 pt-16">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col">
        <div className="p-6 border-b">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-900">Restock Inventory</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {searchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white shadow-lg rounded-md border border-gray-200">
                <ul className="py-1">
                  {searchResults.map(item => (
                    <li key={item.id} onClick={() => addToRestockList(item)} className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center text-sm">
                       <img src={item.imageUrl || `https://picsum.photos/seed/${item.id}/200`} alt={item.name} className="h-8 w-8 rounded-full object-cover mr-3 flex-shrink-0" />
                       <div className="flex-grow flex justify-between items-center">
                         <span>{item.name} <span className="text-gray-400">({item.sku})</span></span>
                         <span className="text-gray-500">Current Stock: {item.quantity}</span>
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
            <div className="text-center py-12 text-gray-500">
              <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm">Your restock list is empty.</p>
              <p className="text-xs text-gray-400">Use the search bar above to add products to restock.</p>
            </div>
          ) : (
            <div className="flow-root">
              <ul className="-my-6 divide-y divide-gray-200">
                {restockList.map(item => (
                  <li key={item.itemId} className={`flex py-6 ${item.itemId === justAddedItemId ? 'animate-flash rounded-lg -mx-2 px-2' : ''}`}>
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                      <img src={item.imageUrl || `https://picsum.photos/seed/${item.itemId}/200`} alt={item.name} className="h-full w-full object-cover object-center" />
                    </div>
                    <div className="ml-4 flex flex-1 flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900">
                          <h3>{item.name}</h3>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">Current Stock: {item.currentQuantity}</p>
                      </div>
                      <div className="flex flex-1 items-end justify-between text-sm">
                        <div className="flex items-center">
                           <label htmlFor={`quantity-${item.itemId}`} className="mr-2 font-medium text-gray-700">Quantity to Add:</label>
                           <input 
                            type="number" 
                            id={`quantity-${item.itemId}`}
                            value={item.quantityToAdd} 
                            onChange={e => updateQuantity(item.itemId, parseInt(e.target.value) || 1)} 
                            min="1" 
                            className="w-20 text-center border-gray-300 rounded-md shadow-sm sm:text-sm focus:ring-indigo-500 focus:border-indigo-500"/>
                        </div>
                        <div className="flex">
                          <button type="button" onClick={() => removeFromRestockList(item.itemId)} className="font-medium text-red-600 hover:text-red-500">
                            <TrashIcon className="w-5 h-5"/>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex justify-end space-x-3">
              <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Cancel
              </button>
              <button
                  type="button"
                  onClick={handleComplete}
                  disabled={restockList.length === 0}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                  Confirm Restock
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestockModal;
