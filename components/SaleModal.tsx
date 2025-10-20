import React, { useState, useMemo, useEffect } from 'react';
import { InvoiceItem, Customer, InventoryItem } from '../types';
import { XMarkIcon, PlusIcon, TrashIcon, SearchIcon } from './Icons';

interface ManualInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
  onCreateInvoice: (
    items: Omit<InvoiceItem, 'total'>[], 
    discount: { type: 'percentage' | 'fixed' | 'none', value: number },
    customer: Customer
  ) => void;
}

interface LineItem extends Omit<InvoiceItem, 'total'> {
    id: string; // Unique ID for the line item in the UI
}

const DiscountButton: React.FC<{ label: string; value: string; activeValue: string; onClick: (value: any) => void }> = ({ label, value, activeValue, onClick }) => {
    const isActive = value === activeValue;
    return (
        <button
            type="button"
            onClick={() => onClick(value)}
            className={`px-3 py-1 text-sm rounded-md ${isActive ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
            {label}
        </button>
    );
};

const ManualInvoiceModal: React.FC<ManualInvoiceModalProps> = ({ isOpen, onClose, inventory, onCreateInvoice }) => {
    const [lineItems, setLineItems] = useState<LineItem[]>([]);
    const [customer, setCustomer] = useState<Customer>({ name: '', address: '', email: '', phone: '' });
    const [discountType, setDiscountType] = useState<'percentage' | 'fixed' | 'none'>('none');
    const [discountValue, setDiscountValue] = useState(0);

    // State for the new item search functionality
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        if (isOpen) {
            // Reset all state on modal open
            setLineItems([]);
            setCustomer({ name: '', address: '', email: '', phone: '' });
            setDiscountType('none');
            setDiscountValue(0);
            setSearchTerm('');
            setSelectedItem(null);
            setQuantity(1);
        }
    }, [isOpen]);

    const searchResults = useMemo(() => {
        if (!searchTerm) return [];
        const lowercasedTerm = searchTerm.toLowerCase();
        // Exclude items already in the invoice
        const addedItemIds = new Set(lineItems.map(item => item.itemId));
        return inventory.filter(item => 
            !addedItemIds.has(item.id) &&
            (item.name.toLowerCase().includes(lowercasedTerm) || item.sku.toLowerCase().includes(lowercasedTerm))
        ).slice(0, 5);
    }, [searchTerm, inventory, lineItems]);

    const handleSelectProduct = (item: InventoryItem) => {
        setSelectedItem(item);
        setSearchTerm(item.name); // Show selected name in input
    };

    const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCustomer(prev => ({ ...prev, [name]: value }));
    };

    const handleAddLineItem = () => {
        if (!selectedItem) {
            alert("Please select a product from the search results.");
            return;
        }
        if (quantity <= 0) {
            alert("Quantity must be greater than zero.");
            return;
        }
         if (quantity > selectedItem.quantity) {
            alert(`Cannot add more than the available stock (${selectedItem.quantity}).`);
            return;
        }

        const newLineItem: LineItem = {
            id: new Date().toISOString(),
            itemId: selectedItem.id,
            name: selectedItem.name,
            quantity: quantity,
            price: selectedItem.sellPrice,
        };
        
        setLineItems(prev => [...prev, newLineItem]);
        
        // Reset form for next item
        setSelectedItem(null);
        setSearchTerm('');
        setQuantity(1);
    };

    const handleRemoveLineItem = (id: string) => {
        setLineItems(prev => prev.filter(item => item.id !== id));
    };

    const handleDiscountTypeChange = (type: 'percentage' | 'fixed' | 'none') => {
        setDiscountType(type);
        if (type === 'none') setDiscountValue(0);
    };
    
    const handleDiscountValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = parseFloat(e.target.value) || 0;
        if (value < 0) value = 0;
        setDiscountValue(value);
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
    };
    
    const subtotal = useMemo(() => {
        return lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }, [lineItems]);
    
    const discountAmount = useMemo(() => {
        if (discountType === 'percentage') return subtotal * (discountValue / 100);
        if (discountType === 'fixed') return Math.min(subtotal, discountValue);
        return 0;
    }, [subtotal, discountType, discountValue]);

    const totalAfterDiscount = subtotal - discountAmount;
    const tax = totalAfterDiscount * 0.08;
    const total = totalAfterDiscount + tax;

    const handleCreate = () => {
        if (lineItems.length === 0) {
            alert("Cannot create an empty invoice.");
            return;
        }
        if (!customer.name.trim()) {
            alert("Please enter a customer name.");
            return;
        }
        const itemsToSubmit = lineItems.map(({ id, ...rest }) => rest);
        onCreateInvoice(itemsToSubmit, { type: discountType, value: discountValue }, customer);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-start p-4 pt-16">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col">
                <div className="p-6 border-b flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-gray-900">Create New Invoice</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XMarkIcon /></button>
                </div>
                
                <div className="p-6 flex-grow overflow-y-auto">
                    {/* Customer Info */}
                    <div className="mb-6 pb-6 border-b">
                        <h4 className="text-lg font-medium text-gray-800 mb-4">Customer Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                                <input type="text" name="name" value={customer.name} onChange={handleCustomerChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Phone</label>
                                <input type="text" name="phone" value={customer.phone} onChange={handleCustomerChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Address</label>
                                <input type="text" name="address" value={customer.address} onChange={handleCustomerChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input type="email" name="email" value={customer.email} onChange={handleCustomerChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm" />
                            </div>
                        </div>
                    </div>

                    {/* Form to add new item */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end mb-6 pb-6 border-b">
                        <div className="md:col-span-3 relative">
                            <label className="block text-sm font-medium text-gray-700">Search Product</label>
                             <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setSelectedItem(null); }}
                                    placeholder="Type to search..."
                                    className="mt-1 block w-full pl-10 rounded-md border-gray-300 shadow-sm sm:text-sm"
                                    disabled={!!selectedItem}
                                />
                             </div>
                            {searchResults.length > 0 && !selectedItem && (
                                <div className="absolute z-10 w-full mt-1 bg-white shadow-lg rounded-md border border-gray-200">
                                    <ul className="py-1">
                                    {searchResults.map(item => (
                                        <li key={item.id} onClick={() => handleSelectProduct(item)} className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between items-center text-sm">
                                            <span>{item.name} <span className="text-gray-400">({item.sku})</span></span>
                                            <span className="text-gray-500">Stock: {item.quantity}</span>
                                        </li>
                                    ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Quantity</label>
                            <input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
                                min="1"
                                max={selectedItem?.quantity || undefined}
                                disabled={!selectedItem || selectedItem.quantity === 0}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm"
                            />
                        </div>
                        <div className="md:col-span-1">
                            <button onClick={handleAddLineItem} disabled={!selectedItem || selectedItem.quantity === 0} className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300">
                                <PlusIcon className="w-5 h-5 mr-2" /> Add
                            </button>
                        </div>
                    </div>

                    {/* List of items */}
                    <div className="flow-root">
                      {lineItems.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No items added to invoice.</p>
                      ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                           <thead className="bg-gray-50">
                               <tr>
                                   <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                                   <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Qty</th>
                                   <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                                   <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                   <th className="px-4 py-2"></th>
                               </tr>
                           </thead>
                           <tbody className="bg-white divide-y divide-gray-200">
                            {lineItems.map(item => (
                                <tr key={item.id}>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-center">{item.quantity}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-right">{formatCurrency(item.price)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 text-right font-medium">{formatCurrency(item.price * item.quantity)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <button onClick={() => handleRemoveLineItem(item.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))}
                           </tbody>
                        </table>
                      )}
                    </div>
                </div>

                <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <div className="grid grid-cols-2 gap-x-8">
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-2">Discount</label>
                             <div className="flex items-center gap-2">
                                <div className="flex rounded-md shadow-sm">
                                    <DiscountButton label="None" value="none" activeValue={discountType} onClick={handleDiscountTypeChange} />
                                    <DiscountButton label="%" value="percentage" activeValue={discountType} onClick={handleDiscountTypeChange} />
                                    <DiscountButton label="BDT" value="fixed" activeValue={discountType} onClick={handleDiscountTypeChange} />
                                </div>
                                <input
                                    type="number"
                                    value={discountValue}
                                    onChange={handleDiscountValueChange}
                                    disabled={discountType === 'none'}
                                    min="0"
                                    className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm disabled:bg-gray-100"
                                />
                             </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-base font-medium text-gray-900">
                                <p>Subtotal</p><p>{formatCurrency(subtotal)}</p>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between text-sm text-gray-600">
                                    <p>Discount</p><p className="text-red-600">-{formatCurrency(discountAmount)}</p>
                                </div>
                            )}
                            <div className="flex justify-between text-sm text-gray-600">
                                <p>Tax (8%)</p><p>{formatCurrency(tax)}</p>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t mt-2">
                                <p>Total</p><p>{formatCurrency(total)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Cancel</button>
                        <button onClick={handleCreate} disabled={lineItems.length === 0} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300 disabled:cursor-not-allowed">Generate Invoice</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManualInvoiceModal;