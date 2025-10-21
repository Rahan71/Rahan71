
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import InventoryFormModal from './components/InventoryFormModal';
import ConfirmationModal from './components/ConfirmationModal';
import NotificationContainer from './components/NotificationContainer';
import ItemDetailModal, { StockAdjustmentModal } from './components/ItemDetailModal';
import RestockModal from './components/RestockModal';
import SaleModal from './components/SaleModal';
import InvoiceModal from './components/InvoiceModal';
import SalesHistory from './components/SalesHistory';
import SystemBackupModal from './components/SystemBackupModal';
import DailyStockLog from './components/DailyStockLog';

import { InventoryItem, Invoice, Notification, StockHistoryEntry, StockAdjustmentType, InvoiceItem, Customer, RestockCartItem } from './types';
import { useSortableData } from './hooks/useSortableData';
import { inventoryData, salesData } from './data/mockData';
import { PlusIcon, SearchIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from './components/Icons';

const App: React.FC = () => {
    // Main state
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [activeTab, setActiveTab] = useState<'inventory' | 'sales' | 'dailyLog'>('inventory');

    // Load data from localStorage on mount
    useEffect(() => {
        try {
            const savedInventory = localStorage.getItem('inventory');
            const savedInvoices = localStorage.getItem('invoices');
            if (savedInventory) {
                setInventory(JSON.parse(savedInventory));
            } else {
                setInventory(inventoryData);
            }
            if (savedInvoices) {
                setInvoices(JSON.parse(savedInvoices));
            } else {
                setInvoices(salesData);
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
            setInventory(inventoryData);
            setInvoices(salesData);
        }
    }, []);

    // Save data to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem('inventory', JSON.stringify(inventory));
        } catch (error) {
            console.error("Failed to save inventory to localStorage", error);
        }
    }, [inventory]);

    useEffect(() => {
        try {
            localStorage.setItem('invoices', JSON.stringify(invoices));
        } catch (error) {
            console.error("Failed to save invoices to localStorage", error);
        }
    }, [invoices]);

    // Modals state
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
    const [isAdjustStockModalOpen, setIsAdjustStockModalOpen] = useState(false);
    const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

    // State for items being acted upon
    const [itemToEdit, setItemToEdit] = useState<InventoryItem | null>(null);
    const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
    const [itemToView, setItemToView] = useState<InventoryItem | null>(null);
    const [itemToRestock, setItemToRestock] = useState<InventoryItem | null>(null);
    const [itemToAdjust, setItemToAdjust] = useState<InventoryItem | null>(null);
    const [invoiceToView, setInvoiceToView] = useState<Invoice | null>(null);

    // Notifications state
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const nextNotificationId = React.useRef(1);

    // Search and sort state
    const [searchTerm, setSearchTerm] = useState('');
    const { items: sortedInventory, requestSort: requestInventorySort, sortConfig: inventorySortConfig } = useSortableData(inventory, { key: 'name', direction: 'ascending' });
    
    const filteredInventory = useMemo(() => {
        return sortedInventory.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [sortedInventory, searchTerm]);

    // Sales history filter and sort
    const [salesFilterType, setSalesFilterType] = useState('all');
    const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });

    const filteredInvoices = useMemo(() => {
        const now = new Date();
        let filtered = invoices;
        
        if (salesFilterType === '7days') {
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filtered = invoices.filter(inv => new Date(inv.date) >= sevenDaysAgo);
        } else if (salesFilterType === 'thisMonth') {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            filtered = invoices.filter(inv => new Date(inv.date) >= startOfMonth);
        } else if (salesFilterType === 'custom' && customDateRange.start && customDateRange.end) {
            const startDate = new Date(customDateRange.start);
            const endDate = new Date(customDateRange.end);
            endDate.setHours(23, 59, 59, 999); // Include entire end day
            filtered = invoices.filter(inv => {
                const invDate = new Date(inv.date);
                return invDate >= startDate && invDate <= endDate;
            });
        }
        
        return filtered;
    }, [invoices, salesFilterType, customDateRange]);

    const { items: sortedInvoices, requestSort: requestInvoiceSort, sortConfig: invoiceSortConfig } = useSortableData(filteredInvoices, { key: 'date', direction: 'descending' });

    // Handlers
    const addNotification = (message: string, type: Notification['type'], itemId?: string) => {
        const newNotification: Notification = { id: nextNotificationId.current++, message, type, itemId };
        setNotifications(prev => [...prev, newNotification]);
    };

    const closeNotification = (id: number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    // Item handlers
    const handleAddItemClick = () => {
        setItemToEdit(null);
        setIsFormModalOpen(true);
    };

    const handleEditItem = (item: InventoryItem) => {
        setItemToEdit(item);
        setIsFormModalOpen(true);
    };

    const handleSaveItem = (itemData: InventoryItem) => {
        let isNew = true;
        let originalQuantity = 0;
        const updatedInventory = inventory.map(i => {
            if (i.id === itemData.id) {
                isNew = false;
                originalQuantity = i.quantity;
                return { ...i, ...itemData };
            }
            return i;
        });

        if (isNew) {
            const newItem = {
                ...itemData,
                history: [{
                    id: new Date().toISOString(),
                    date: new Date().toISOString(),
                    type: StockAdjustmentType.InitialStock,
                    quantityChange: itemData.quantity,
                    newQuantity: itemData.quantity,
                    reason: 'Item created'
                }]
            };
            setInventory([...inventory, newItem]);
            addNotification(`Item "${newItem.name}" created successfully.`, 'success');
        } else {
            let history = itemData.history;
            if (itemData.quantity !== originalQuantity) {
                 history = [...history, {
                    id: new Date().toISOString(),
                    date: new Date().toISOString(),
                    type: StockAdjustmentType.ManualEdit,
                    quantityChange: itemData.quantity - originalQuantity,
                    newQuantity: itemData.quantity,
                    reason: 'Manual edit in form'
                }];
            }
            setInventory(updatedInventory.map(i => i.id === itemData.id ? { ...i, ...itemData, history } : i));
            addNotification(`Item "${itemData.name}" updated successfully.`, 'success');
        }
    };
    
    const handleDeleteItem = (item: InventoryItem) => {
        setItemToDelete(item);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (itemToDelete) {
            setInventory(inventory.filter(i => i.id !== itemToDelete.id));
            addNotification(`Item "${itemToDelete.name}" deleted.`, 'info');
            setItemToDelete(null);
        }
        setIsConfirmModalOpen(false);
    };

    const handleViewItem = (item: InventoryItem) => {
        setItemToView(item);
        setIsDetailModalOpen(true);
    };

    const handleEditFromDetails = (item: InventoryItem) => {
        setIsDetailModalOpen(false);
        handleEditItem(item);
    };

    // Restock handlers
    const handleRestockClick = (itemId?: string) => {
        const item = itemId ? inventory.find(i => i.id === itemId) : null;
        setItemToRestock(item || null);
        setIsRestockModalOpen(true);
    };

    const handleCompleteRestock = (restockList: RestockCartItem[], date: string) => {
        const updatedInventory = [...inventory];
        restockList.forEach(restockItem => {
            const itemIndex = updatedInventory.findIndex(i => i.id === restockItem.itemId);
            if (itemIndex > -1) {
                const item = updatedInventory[itemIndex];
                const newQuantity = item.quantity + restockItem.quantityToAdd;
                const newHistoryEntry: StockHistoryEntry = {
                    id: `${new Date().toISOString()}-${item.id}`,
                    date: new Date(date).toISOString(),
                    type: StockAdjustmentType.Restock,
                    quantityChange: restockItem.quantityToAdd,
                    newQuantity,
                    reason: `Stock replenished. Prices updated: Purchase ${restockItem.purchasePrice}, Sell ${restockItem.sellPrice}`
                };
                updatedInventory[itemIndex] = { 
                    ...item, 
                    quantity: newQuantity, 
                    purchasePrice: restockItem.purchasePrice,
                    sellPrice: restockItem.sellPrice,
                    history: [...item.history, newHistoryEntry] 
                };
            }
        });
        setInventory(updatedInventory);
        addNotification(`${restockList.length} item(s) have been restocked.`, 'success');
    };
    
    // Stock Adjustment handlers
    const handleAdjustStock = (item: InventoryItem) => {
        setItemToAdjust(item);
        setIsAdjustStockModalOpen(true);
    };

    const handleConfirmAdjustStock = (newQuantity: number, reason: string) => {
        if (!itemToAdjust) return;
        
        let adjustedItem: InventoryItem | undefined;
        const newInventory = inventory.map(item => {
            if (item.id === itemToAdjust.id) {
                const quantityChange = newQuantity - item.quantity;
                const newHistory: StockHistoryEntry = {
                    id: new Date().toISOString(),
                    date: new Date().toISOString(),
                    type: StockAdjustmentType.StockAdjustment,
                    quantityChange,
                    newQuantity,
                    reason
                };
                adjustedItem = { ...item, quantity: newQuantity, history: [...item.history, newHistory] };
                return adjustedItem;
            }
            return item;
        });

        setInventory(newInventory);
        
        addNotification(`Stock for "${itemToAdjust.name}" adjusted.`, 'info');
        setIsAdjustStockModalOpen(false);
        
        // Also update the detail view if it's open
        if(isDetailModalOpen && itemToView?.id === itemToAdjust.id) {
            if(adjustedItem) {
                 setItemToView(adjustedItem);
            }
        }
        setItemToAdjust(null);
    };
    
    // Sales handlers
    const handleCreateSaleClick = () => {
        setIsSaleModalOpen(true);
    };

    const handleCreateInvoice = (items: Omit<InvoiceItem, 'total'>[], discount: { type: 'percentage' | 'fixed' | 'none', value: number }, customer: Customer) => {
        const invoiceItems: InvoiceItem[] = items.map(item => ({ ...item, total: item.quantity * item.price }));
        const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);

        let discountAmount = 0;
        if (discount.type === 'percentage') {
            discountAmount = subtotal * (discount.value / 100);
        } else if (discount.type === 'fixed') {
            discountAmount = Math.min(subtotal, discount.value);
        }
        
        const totalAfterDiscount = subtotal - discountAmount;
        const tax = totalAfterDiscount * 0.08;
        const total = totalAfterDiscount + tax;

        const newInvoice: Invoice = {
            id: `INV-${new Date().getTime()}`,
            date: new Date().toISOString(),
            customer,
            items: invoiceItems,
            subtotal,
            discountType: discount.type,
            discountValue: discount.value,
            discountAmount,
            tax,
            total,
        };

        setInvoices(prev => [newInvoice, ...prev]);

        // Update inventory stock
        const updatedInventory = [...inventory];
        invoiceItems.forEach(invoiceItem => {
            const itemIndex = updatedInventory.findIndex(i => i.id === invoiceItem.itemId);
            if (itemIndex > -1) {
                const item = updatedInventory[itemIndex];
                const newQuantity = item.quantity - invoiceItem.quantity;
                const newHistoryEntry: StockHistoryEntry = {
                    id: `${new Date().toISOString()}-${item.id}`,
                    date: new Date().toISOString(),
                    type: StockAdjustmentType.Sale,
                    quantityChange: -invoiceItem.quantity,
                    newQuantity,
                    reason: `Sale on Invoice ${newInvoice.id}`
                };
                updatedInventory[itemIndex] = { ...item, quantity: newQuantity, history: [...item.history, newHistoryEntry] };
            }
        });
        setInventory(updatedInventory);

        addNotification(`Invoice ${newInvoice.id} created successfully.`, 'success');
        setIsSaleModalOpen(false);
        setInvoiceToView(newInvoice);
        setIsInvoiceModalOpen(true);
    };

    const handleViewInvoice = (invoiceId: string) => {
        const invoice = invoices.find(inv => inv.id === invoiceId);
        if (invoice) {
            setInvoiceToView(invoice);
            setIsInvoiceModalOpen(true);
        }
    };
    
    // Backup handlers
    const handleBackupClick = () => {
        setIsBackupModalOpen(true);
    };

    const handleExportData = () => {
        const data = {
            inventory,
            sales: invoices,
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addNotification('Data exported successfully.', 'success');
    };

    const handleImportData = (newInventory: InventoryItem[], newSales: Invoice[]) => {
        setInventory(newInventory);
        setInvoices(newSales);
        addNotification('Data imported successfully. The application will now use the new data.', 'success');
    };

    // Check for low stock on inventory change
    useEffect(() => {
        inventory.forEach(item => {
            if (item.quantity > 0 && item.quantity <= (item.lowStockThreshold ?? 10)) {
                // To prevent spamming notifications, we could check if a notification for this item already exists.
                if (!notifications.some(n => n.itemId === item.id && n.type === 'warning')) {
                    addNotification(`"${item.name}" is low on stock (${item.quantity} remaining).`, 'warning', item.id);
                }
            }
        });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inventory]);


    const TabButton: React.FC<{ tabId: 'inventory' | 'sales' | 'dailyLog'; label: string }> = ({ tabId, label }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            role="tab"
            aria-selected={activeTab === tabId}
            className={`px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                activeTab === tabId
                ? 'bg-indigo-100 text-indigo-700 dark:bg-gray-700 dark:text-gray-100'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
        >
            {label}
        </button>
    );
    
    return (
        <div className="bg-gray-100 dark:bg-gray-900 min-h-screen">
            <Header />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <NotificationContainer notifications={notifications} onClose={closeNotification} onRestock={(itemId) => handleRestockClick(itemId)} />
                <Dashboard items={inventory} />

                <div className="mt-8">
                    <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                        <div role="tablist" className="flex items-center space-x-2">
                            <TabButton tabId="inventory" label="Inventory List" />
                            <TabButton tabId="sales" label="Sales History" />
                            <TabButton tabId="dailyLog" label="Daily Stock Log" />
                        </div>
                        {activeTab === 'inventory' && (
                            <div className="flex items-center space-x-3">
                                <button onClick={() => handleRestockClick()} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                   <ArrowUpTrayIcon className="w-5 h-5 mr-2" /> Restock
                                </button>
                                <button onClick={handleCreateSaleClick} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                                   <PlusIcon className="w-5 h-5 mr-2" /> New Sale
                                </button>
                                <button onClick={handleBackupClick} className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                   <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> Backup/Restore
                                </button>
                            </div>
                        )}
                    </div>

                    {activeTab === 'inventory' && (
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                             <div className="flex justify-between items-center mb-4">
                                <div className="relative w-full max-w-xs">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <SearchIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Search items..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                                    />
                                </div>
                                <button onClick={handleAddItemClick} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                    <PlusIcon className="w-5 h-5 mr-2" /> Add New Item
                                </button>
                             </div>
                            <InventoryTable
                                items={filteredInventory}
                                onEdit={handleEditItem}
                                onDelete={handleDeleteItem}
                                onView={handleViewItem}
                                requestSort={requestInventorySort}
                                sortConfig={inventorySortConfig}
                            />
                        </div>
                    )}
                    
                    {activeTab === 'sales' && (
                        <SalesHistory 
                            invoices={sortedInvoices}
                            filterType={salesFilterType}
                            onFilterChange={setSalesFilterType}
                            customDateRange={customDateRange}
                            onDateChange={setCustomDateRange}
                            onViewInvoice={handleViewInvoice}
                            requestSort={requestInvoiceSort}
                            sortConfig={invoiceSortConfig}
                        />
                    )}

                    {activeTab === 'dailyLog' && (
                        <DailyStockLog items={inventory} />
                    )}
                </div>

                {/* Modals */}
                <InventoryFormModal
                    isOpen={isFormModalOpen}
                    onClose={() => setIsFormModalOpen(false)}
                    onSave={handleSaveItem}
                    itemToEdit={itemToEdit}
                />
                <ConfirmationModal
                    isOpen={isConfirmModalOpen}
                    onClose={() => setIsConfirmModalOpen(false)}
                    onConfirm={handleConfirmDelete}
                    title="Delete Item"
                    message={`Are you sure you want to delete "${itemToDelete?.name}"? This action cannot be undone.`}
                />
                <ItemDetailModal
                    isOpen={isDetailModalOpen}
                    onClose={() => setIsDetailModalOpen(false)}
                    onEdit={handleEditFromDetails}
                    onAdjustStock={handleAdjustStock}
                    item={itemToView}
                />
                <StockAdjustmentModal
                    isOpen={isAdjustStockModalOpen}
                    onClose={() => setIsAdjustStockModalOpen(false)}
                    onConfirm={handleConfirmAdjustStock}
                    item={itemToAdjust}
                />
                <RestockModal
                    isOpen={isRestockModalOpen}
                    onClose={() => setIsRestockModalOpen(false)}
                    inventory={inventory}
                    onCompleteRestock={handleCompleteRestock}
                    initialItem={itemToRestock}
                />
                <SaleModal
                    isOpen={isSaleModalOpen}
                    onClose={() => setIsSaleModalOpen(false)}
                    inventory={inventory.filter(i => i.quantity > 0)}
                    onCreateInvoice={handleCreateInvoice}
                />
                <InvoiceModal
                    isOpen={isInvoiceModalOpen}
                    onClose={() => setIsInvoiceModalOpen(false)}
                    invoice={invoiceToView}
                />
                <SystemBackupModal
                    isOpen={isBackupModalOpen}
                    onClose={() => setIsBackupModalOpen(false)}
                    onExport={handleExportData}
                    onImport={handleImportData}
                />
            </main>
        </div>
    );
};

export default App;