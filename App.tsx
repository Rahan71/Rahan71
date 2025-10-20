import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import InventoryFormModal from './components/InventoryFormModal';
import ConfirmationModal from './components/ConfirmationModal';
import ManualInvoiceModal from './components/SaleModal';
import RestockModal from './components/RestockModal';
import ItemDetailModal, { StockAdjustmentModal } from './components/ItemDetailModal';
import InvoiceModal from './components/InvoiceModal';
import NotificationContainer from './components/NotificationContainer';
import SalesHistory from './components/SalesHistory';
import { PlusIcon, SearchIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, SaveDataIcon, LoadDataIcon, DocumentPlusIcon } from './components/Icons';
import { InventoryItem, RestockCartItem, Notification, StockAdjustmentType, StockHistoryEntry, StockStatus, Invoice, InvoiceItem, Customer } from './types';

// Declare Papa from the global scope (loaded via CDN)
declare const Papa: any;

const MOCK_DATA: InventoryItem[] = [
  { id: '1', name: 'Aquafresh Liquigel', sku: 'CHR-001', quantity: 25, purchasePrice: 220, sellPrice: 299.99, category: 'Furniture', description: 'High-back ergonomic chair with lumbar support and adjustable armrests.', imageUrl: 'https://medex.com.bd/storage/images/packaging/aquafresh-liquigel-1-eye-drop-23422686871-i1-xYeaG3WYFBTh5uspLsGN.webp', history: [{id: 'h-1', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 25, newQuantity: 25 }] },
  { id: '2', name: 'Wireless Mechanical Keyboard', sku: 'KBD-002', quantity: 8, purchasePrice: 85, sellPrice: 129.99, category: 'Electronics', description: 'Compact 75% layout mechanical keyboard with Bluetooth and RGB backlighting.', imageUrl: 'https://picsum.photos/id/20/400', history: [{id: 'h-2', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 8, newQuantity: 8 }] },
  { id: '3', name: '4K Ultra HD Monitor', sku: 'MON-003', quantity: 15, purchasePrice: 350, sellPrice: 499.99, category: 'Electronics', description: '27-inch 4K monitor with HDR support and USB-C connectivity.', imageUrl: 'https://picsum.photos/id/30/400', history: [{id: 'h-3', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 15, newQuantity: 15 }] },
  { id: '4', name: 'Leather-bound Notebook', sku: 'STA-004', quantity: 150, purchasePrice: 15, sellPrice: 24.99, category: 'Stationery', description: 'A5 size premium notebook with 200 lined pages.', imageUrl: 'https://picsum.photos/id/40/400', history: [{id: 'h-4', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 150, newQuantity: 150 }] },
  { id: '5', name: 'Stainless Steel Water Bottle', sku: 'ACC-005', quantity: 0, purchasePrice: 20, sellPrice: 30.00, category: 'Accessories', description: '32oz insulated water bottle, keeps drinks cold for 24 hours.', imageUrl: 'https://picsum.photos/id/50/400', history: [{id: 'h-5', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 0, newQuantity: 0 }] }
];

const getMockSales = (): Invoice[] => {
    const today = new Date();
    const mockSales: Invoice[] = [];
    const customer1 = { name: 'John Doe', address: '123 Main St, Anytown, USA', email: 'john.doe@example.com' };
    const customer2 = { name: 'Jane Smith', phone: '555-123-4567' };
    const customer3 = { name: 'Innovate Corp' };


    // Sale from 3 days ago
    const date1 = new Date(today);
    date1.setDate(today.getDate() - 3);
    mockSales.push({ id: 'INV-1700000000001', customer: customer1, date: date1.toISOString(), items: [{ name: 'Ergonomic Office Chair', quantity: 1, price: 299.99, total: 299.99 }], subtotal: 299.99, discountType: 'fixed', discountValue: 20, discountAmount: 20, tax: 22.4, total: 302.39 });

    // Sale from 10 days ago
    const date2 = new Date(today);
    date2.setDate(today.getDate() - 10);
    mockSales.push({ id: 'INV-1700000000002', customer: customer2, date: date2.toISOString(), items: [{ name: 'Wireless Mechanical Keyboard', quantity: 2, price: 129.99, total: 259.98 }], subtotal: 259.98, discountType: 'none', discountValue: 0, discountAmount: 0, tax: 20.8, total: 280.78 });

    // Sale from last month
    const date3 = new Date(today);
    date3.setMonth(today.getMonth() - 1);
    mockSales.push({ id: 'INV-1700000000003', customer: customer3, date: date3.toISOString(), items: [{ name: '4K Ultra HD Monitor', quantity: 1, price: 499.99, total: 499.99 }], subtotal: 499.99, discountType: 'percentage', discountValue: 10, discountAmount: 50, tax: 36, total: 485.99 });
    
    return mockSales;
}


const LOW_STOCK_THRESHOLD = 10;
const TAX_RATE = 0.08; // 8%

const App: React.FC = () => {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(MOCK_DATA);
  const [filteredItems, setFilteredItems] = useState<InventoryItem[]>(MOCK_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<InventoryItem | null>(null);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);

  const [isManualInvoiceModalOpen, setIsManualInvoiceModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [itemToView, setItemToView] = useState<InventoryItem | null>(null);

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);
  const [salesHistory, setSalesHistory] = useState<Invoice[]>(getMockSales());
  
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [isLoadConfirmOpen, setIsLoadConfirmOpen] = useState(false);
  const [backupToLoad, setBackupToLoad] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [filterType, setFilterType] = useState('all'); // 'all', '7days', 'thisMonth', 'custom'
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  const [filteredSales, setFilteredSales] = useState<Invoice[]>([]);
  
  const [isStockAdjustmentModalOpen, setIsStockAdjustmentModalOpen] = useState(false);
  const [itemToAdjust, setItemToAdjust] = useState<InventoryItem | null>(null);

  // Effect for inventory search filtering
  useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    const filtered = inventoryItems.filter(item =>
      item.name.toLowerCase().includes(lowercasedQuery) ||
      item.sku.toLowerCase().includes(lowercasedQuery) ||
      item.category.toLowerCase().includes(lowercasedQuery)
    );
    setFilteredItems(filtered);
  }, [searchQuery, inventoryItems]);

  // Effect for sales history filtering
  useEffect(() => {
    let filtered = [...salesHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const now = new Date();

    if (filterType === '7days') {
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0); // Start of the day
        filtered = salesHistory.filter(s => new Date(s.date) >= sevenDaysAgo);
    } else if (filterType === 'thisMonth') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        filtered = salesHistory.filter(s => new Date(s.date) >= startOfMonth);
    } else if (filterType === 'custom' && customDateRange.start && customDateRange.end) {
        const startDate = new Date(customDateRange.start);
        startDate.setHours(0,0,0,0);
        const endDate = new Date(customDateRange.end);
        endDate.setHours(23, 59, 59, 999);
        filtered = salesHistory.filter(s => {
            const saleDate = new Date(s.date);
            return saleDate >= startDate && saleDate <= endDate;
        });
    }
    
    setFilteredSales(filtered);
  }, [salesHistory, filterType, customDateRange]);

  const addNotification = useCallback((message: string, type: Notification['type'] = 'info') => {
    const id = new Date().getTime();
    setNotifications(prev => [...prev, { id, message, type }]);
  }, []);

  const removeNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleOpenAddModal = () => {
    setItemToEdit(null);
    setIsFormModalOpen(true);
  };
  
  const handleOpenManualInvoiceModal = () => {
    setIsManualInvoiceModalOpen(true);
  };

  const handleOpenRestockModal = () => {
    setIsRestockModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setItemToEdit(item);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteModal = (item: InventoryItem) => {
    setItemToDelete(item);
    setIsConfirmModalOpen(true);
  };

  const handleOpenDetailModal = (item: InventoryItem) => {
    setItemToView(item);
    setIsDetailModalOpen(true);
  };
  
  const handleViewInvoice = (invoiceId: string) => {
    const invoiceToView = salesHistory.find(inv => inv.id === invoiceId);
    if (invoiceToView) {
        setCurrentInvoice(invoiceToView);
        setIsInvoiceModalOpen(true);
    }
  };

  const handleOpenStockAdjustmentModal = (item: InventoryItem) => {
    setItemToAdjust(item);
    setIsDetailModalOpen(false); // Close detail modal first
    setIsStockAdjustmentModalOpen(true);
  };
  
  const handleEditFromDetail = (item: InventoryItem) => {
    setIsDetailModalOpen(false);
    handleOpenEditModal(item);
  };

  const handleCloseModals = () => {
    setIsFormModalOpen(false);
    setIsConfirmModalOpen(false);
    setIsManualInvoiceModalOpen(false);
    setIsRestockModalOpen(false);
    setIsDetailModalOpen(false);
    setIsInvoiceModalOpen(false);
    setIsLoadConfirmOpen(false);
    setIsStockAdjustmentModalOpen(false);
    setItemToEdit(null);
    setItemToDelete(null);
    setItemToView(null);
    setCurrentInvoice(null);
    setBackupToLoad(null);
    setItemToAdjust(null);
  };

  const handleSaveItem = useCallback((item: InventoryItem) => {
    setInventoryItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(i => i.id === item.id);
      
      const oldItem = existingItemIndex > -1 ? prevItems[existingItemIndex] : null;
      const oldQuantity = oldItem ? oldItem.quantity : Infinity;
      if (item.quantity <= LOW_STOCK_THRESHOLD && oldQuantity > LOW_STOCK_THRESHOLD) {
        addNotification(`'${item.name}' is running low (${item.quantity} left).`, 'warning');
      }

      if (existingItemIndex > -1) {
        const newItems = [...prevItems];
        const oldItem = newItems[existingItemIndex];
        const quantityChange = item.quantity - oldItem.quantity;
        
        let updatedHistory = oldItem.history;
        if (quantityChange !== 0) {
            const newHistoryEntry: StockHistoryEntry = {
                id: `hist-${new Date().toISOString()}`,
                date: new Date().toISOString(),
                type: StockAdjustmentType.ManualEdit,
                quantityChange: quantityChange,
                newQuantity: item.quantity,
            };
            updatedHistory = [newHistoryEntry, ...oldItem.history];
        }

        newItems[existingItemIndex] = { ...item, history: updatedHistory };
        return newItems;

      } else {
        const newHistoryEntry: StockHistoryEntry = {
            id: `hist-${new Date().toISOString()}`,
            date: new Date().toISOString(),
            type: StockAdjustmentType.InitialStock,
            quantityChange: item.quantity,
            newQuantity: item.quantity,
        };
        const newItemWithHistory = { ...item, history: [newHistoryEntry] };
        return [newItemWithHistory, ...prevItems];
      }
    });
  }, [addNotification]);

  const handleDeleteItem = useCallback(() => {
    if (itemToDelete) {
      setInventoryItems(prevItems => prevItems.filter(item => item.id !== itemToDelete.id));
    }
  }, [itemToDelete]);

  const handleCreateInvoice = useCallback((
    items: Omit<InvoiceItem, 'total'>[], 
    discount: { type: 'percentage' | 'fixed' | 'none', value: number },
    customer: Customer
  ) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discountAmount = 0;
    if (discount.type === 'percentage') {
      discountAmount = subtotal * (discount.value / 100);
    } else if (discount.type === 'fixed') {
      discountAmount = Math.min(subtotal, discount.value);
    }
    
    const totalAfterDiscount = subtotal - discountAmount;
    const taxAmount = totalAfterDiscount * TAX_RATE;
    const total = totalAfterDiscount + taxAmount;

    const newInvoice: Invoice = {
      id: `INV-${new Date().getTime()}`,
      date: new Date().toISOString(),
      customer,
      items: items.map(item => ({
        ...item,
        total: item.price * item.quantity,
      })),
      subtotal,
      discountType: discount.type,
      discountValue: discount.value,
      discountAmount: discountAmount,
      tax: taxAmount,
      total,
    };

    setInventoryItems(prevItems => {
        const itemsMap: Map<string, InventoryItem> = new Map(prevItems.map(item => [item.id, { ...item }]));

        newInvoice.items.forEach(soldItem => {
            if (soldItem.itemId) {
                const existingItem = itemsMap.get(soldItem.itemId);
                if (existingItem) {
                    const oldQuantity = existingItem.quantity;
                    const newQuantity = Math.max(0, oldQuantity - soldItem.quantity);

                    const newHistoryEntry: StockHistoryEntry = {
                        id: `hist-${new Date().toISOString()}-${existingItem.id}`,
                        date: new Date().toISOString(),
                        type: StockAdjustmentType.Sale,
                        quantityChange: -soldItem.quantity,
                        newQuantity: newQuantity,
                    };
                    
                    existingItem.quantity = newQuantity;
                    existingItem.history = [newHistoryEntry, ...(existingItem.history || [])];

                    if (newQuantity <= LOW_STOCK_THRESHOLD && oldQuantity > LOW_STOCK_THRESHOLD) {
                        addNotification(`'${existingItem.name}' is running low (${newQuantity} left).`, 'warning');
                    }
                    if (newQuantity === 0 && oldQuantity > 0) {
                        addNotification(`'${existingItem.name}' is now out of stock.`, 'warning');
                    }

                    itemsMap.set(existingItem.id, existingItem);
                }
            }
        });

        return Array.from(itemsMap.values());
    });

    setSalesHistory(prev => [newInvoice, ...prev]);
    setCurrentInvoice(newInvoice);
    setIsManualInvoiceModalOpen(false);
    setIsInvoiceModalOpen(true);
    addNotification('Invoice created successfully!', 'success');
  }, [addNotification]);

  const handleCompleteRestock = useCallback((restockList: RestockCartItem[]) => {
    setInventoryItems(prevItems => {
      const itemsMap: Map<string, InventoryItem> = new Map(prevItems.map(item => [item.id, { ...item }]));
      
      restockList.forEach(restockItem => {
        const existingItem = itemsMap.get(restockItem.itemId);
        if (existingItem) {
          const newQuantity = existingItem.quantity + restockItem.quantityToAdd;

          const newHistoryEntry: StockHistoryEntry = {
            id: `hist-${new Date().toISOString()}-${restockItem.itemId}`,
            date: new Date().toISOString(),
            type: StockAdjustmentType.Restock,
            quantityChange: restockItem.quantityToAdd,
            newQuantity: newQuantity,
          };

          existingItem.quantity = newQuantity;
          existingItem.history = [newHistoryEntry, ...(existingItem.history || [])];

          itemsMap.set(restockItem.itemId, existingItem);
        }
      });
      return Array.from(itemsMap.values());
    });
    addNotification('Items restocked successfully!', 'success');
  }, [addNotification]);

  const handleConfirmStockAdjustment = useCallback((newQuantity: number, reason: string) => {
    if (!itemToAdjust) return;
    setInventoryItems(prevItems => {
        return prevItems.map(item => {
            if (item.id === itemToAdjust.id) {
                const quantityChange = newQuantity - item.quantity;
                const newHistoryEntry: StockHistoryEntry = {
                    id: `hist-${new Date().toISOString()}`,
                    date: new Date().toISOString(),
                    type: StockAdjustmentType.StockAdjustment,
                    quantityChange: quantityChange,
                    newQuantity: newQuantity,
                    reason: reason,
                };
                return {
                    ...item,
                    quantity: newQuantity,
                    history: [newHistoryEntry, ...item.history],
                };
            }
            return item;
        });
    });
    addNotification(`Stock for '${itemToAdjust.name}' adjusted.`, 'success');
    handleCloseModals();
  }, [itemToAdjust, addNotification]);

  const handleExportCSV = useCallback(() => {
    if (!filteredItems.length) {
      addNotification('No data to export.', 'info');
      return;
    }

    const getStatus = (quantity: number): StockStatus => {
      if (quantity === 0) return StockStatus.OutOfStock;
      if (quantity <= LOW_STOCK_THRESHOLD) return StockStatus.LowStock;
      return StockStatus.InStock;
    };

    const dataToExport = filteredItems.map(item => ({
      'Name': item.name,
      'SKU': item.sku,
      'Category': item.category,
      'Stock': item.quantity,
      'Purchase Price': item.purchasePrice.toFixed(2),
      'Sell Price': item.sellPrice.toFixed(2),
      'Status': getStatus(item.quantity),
      'Description': item.description,
      'Image URL': item.imageUrl,
    }));

    const csv = Papa.unparse(dataToExport);
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      const date = new Date().toISOString().slice(0, 10);
      link.setAttribute('href', url);
      link.setAttribute('download', `inventory-export-${date}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addNotification('Inventory data exported successfully.', 'success');
    }
  }, [filteredItems, addNotification]);

  const handleSaveSystem = useCallback(() => {
    try {
      const backupData = {
        inventoryItems,
        salesHistory,
      };
      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      link.setAttribute('href', url);
      link.setAttribute('download', `biznify-backup-${date}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addNotification('System data saved successfully.', 'success');
    } catch (error) {
      console.error("Failed to save system data:", error);
      addNotification('An error occurred while saving data.', 'warning');
    }
  }, [inventoryItems, salesHistory, addNotification]);

  const handleTriggerLoad = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        setBackupToLoad(content);
        setIsLoadConfirmOpen(true);
      }
    };
    reader.onerror = () => {
      addNotification('Failed to read the backup file.', 'warning');
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input to allow loading same file again
  };

  const handleConfirmLoad = useCallback(() => {
    if (!backupToLoad) return;

    try {
      const parsedData = JSON.parse(backupToLoad);
      if (Array.isArray(parsedData.inventoryItems) && Array.isArray(parsedData.salesHistory)) {
        setInventoryItems(parsedData.inventoryItems);
        setSalesHistory(parsedData.salesHistory);
        addNotification('System data loaded successfully!', 'success');
      } else {
        throw new Error('Invalid file structure.');
      }
    } catch (error) {
      console.error("Failed to load backup:", error);
      addNotification('Failed to load backup. The file may be corrupt or in the wrong format.', 'warning');
    }
  }, [backupToLoad, addNotification]);


  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-8">
          <Dashboard items={inventoryItems} />

          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="relative w-full md:w-1/3">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by name, SKU, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto flex-wrap justify-end">
                  <button
                    onClick={handleSaveSystem}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  >
                    <SaveDataIcon className="w-5 h-5 mr-2" />
                    Save Data
                  </button>
                  <button
                    onClick={handleTriggerLoad}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                  >
                    <LoadDataIcon className="w-5 h-5 mr-2" />
                    Load Data
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleFileSelected} style={{ display: 'none' }} accept=".json,application/json" />

                  <button
                    onClick={handleExportCSV}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                    Export CSV
                  </button>
                 <button
                    onClick={handleOpenAddModal}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Add New Item
                  </button>
                  <button
                    onClick={handleOpenRestockModal}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <ArrowUpTrayIcon className="w-5 h-5 mr-2" />
                    Restock
                  </button>
                  <button
                    onClick={handleOpenManualInvoiceModal}
                    className="w-full sm:w-auto grow sm:grow-0 inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <DocumentPlusIcon className="w-5 h-5 mr-2" />
                    Create Invoice
                  </button>
              </div>
            </div>
          </div>
          
          <InventoryTable 
            items={filteredItems} 
            onView={handleOpenDetailModal}
            onEdit={handleOpenEditModal} 
            onDelete={handleOpenDeleteModal} 
          />
          
          <SalesHistory
            invoices={filteredSales}
            filterType={filterType}
            onFilterChange={setFilterType}
            customDateRange={customDateRange}
            onDateChange={setCustomDateRange}
            onViewInvoice={handleViewInvoice}
          />

        </div>
      </main>

      <InventoryFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveItem}
        itemToEdit={itemToEdit}
      />

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={handleCloseModals}
        onConfirm={handleDeleteItem}
        title="Delete Item"
        message={`Are you sure you want to delete "${itemToDelete?.name}"? This action cannot be undone.`}
      />
      
      <ConfirmationModal
        isOpen={isLoadConfirmOpen}
        onClose={handleCloseModals}
        onConfirm={handleConfirmLoad}
        title="Load System Data"
        message="This will overwrite all current inventory and sales data. This action cannot be undone. Are you sure you want to proceed?"
      />

      <ManualInvoiceModal
        isOpen={isManualInvoiceModalOpen}
        onClose={handleCloseModals}
        onCreateInvoice={handleCreateInvoice}
        inventory={inventoryItems}
      />

      <RestockModal
        isOpen={isRestockModalOpen}
        onClose={handleCloseModals}
        inventory={inventoryItems}
        onCompleteRestock={handleCompleteRestock}
      />

      <ItemDetailModal
        isOpen={isDetailModalOpen}
        onClose={handleCloseModals}
        item={itemToView}
        onEdit={handleEditFromDetail}
        onAdjustStock={handleOpenStockAdjustmentModal}
      />

      <StockAdjustmentModal
        isOpen={isStockAdjustmentModalOpen}
        onClose={handleCloseModals}
        item={itemToAdjust}
        onConfirm={handleConfirmStockAdjustment}
      />
      
      <InvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={handleCloseModals}
        invoice={currentInvoice}
      />

      <NotificationContainer notifications={notifications} onClose={removeNotification} />
    </div>
  );
};

export default App;