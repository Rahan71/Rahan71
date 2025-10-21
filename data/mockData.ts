import { InventoryItem, Invoice, StockAdjustmentType } from '../types';

export const inventoryData: InventoryItem[] = [
  {
    id: 'item-1',
    name: 'Disposable Contact Lenses (30 pack)',
    sku: 'CON-DIS-30',
    quantity: 50,
    purchasePrice: 800,
    sellPrice: 1500,
    category: 'Contact Lenses',
    description: 'Daily disposable contact lenses, providing comfort and clear vision. 30 lenses per box.',
    imageUrl: `https://picsum.photos/seed/item-1/200`,
    lowStockThreshold: 10,
    history: [
      { id: 'h1', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 50, newQuantity: 50 }
    ]
  },
  {
    id: 'item-2',
    name: 'Designer Eyeglasses Frames',
    sku: 'FRAME-DES-01',
    quantity: 25,
    purchasePrice: 2500,
    sellPrice: 5500,
    category: 'Eyewear',
    description: 'Stylish and durable designer frames for prescription lenses.',
    imageUrl: `https://picsum.photos/seed/item-2/200`,
    lowStockThreshold: 5,
    history: [
      { id: 'h2', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 25, newQuantity: 25 }
    ]
  },
  {
    id: 'item-3',
    name: 'Lubricating Eye Drops (15ml)',
    sku: 'MED-DROP-15',
    quantity: 120,
    purchasePrice: 150,
    sellPrice: 350,
    category: 'Medication',
    description: 'Sterile eye drops for relieving dry and irritated eyes.',
    imageUrl: `https://picsum.photos/seed/item-3/200`,
    lowStockThreshold: 20,
    history: [
      { id: 'h3', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 120, newQuantity: 120 }
    ]
  },
  {
    id: 'item-4',
    name: 'Sterile Surgical Blades (100 pack)',
    sku: 'SURG-BLADE-100',
    quantity: 15,
    purchasePrice: 1200,
    sellPrice: 2000,
    category: 'Surgical Supplies',
    description: 'High-quality, sterile surgical blades for ophthalmic procedures.',
    imageUrl: `https://picsum.photos/seed/item-4/200`,
    lowStockThreshold: 10,
    history: [
      { id: 'h4', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 15, newQuantity: 15 }
    ]
  },
  {
    id: 'item-5',
    name: 'Saline Solution (500ml)',
    sku: 'GEN-SALINE-500',
    quantity: 80,
    purchasePrice: 80,
    sellPrice: 200,
    category: 'General Supplies',
    description: 'Sterile saline solution for rinsing and cleaning.',
    imageUrl: `https://picsum.photos/seed/item-5/200`,
    lowStockThreshold: 15,
    history: [
       { id: 'h5', date: new Date().toISOString(), type: StockAdjustmentType.InitialStock, quantityChange: 80, newQuantity: 80 }
    ]
  },
];

export const salesData: Invoice[] = [
  {
    id: 'INV-1001',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    customer: { name: 'Anika Rahman', address: 'Dhaka, Bangladesh' },
    items: [
      { itemId: 'item-1', name: 'Disposable Contact Lenses (30 pack)', quantity: 1, price: 1500, purchasePrice: 800, total: 1500 },
      { itemId: 'item-3', name: 'Lubricating Eye Drops (15ml)', quantity: 2, price: 350, purchasePrice: 150, total: 700 }
    ],
    subtotal: 2200,
    discountType: 'none',
    discountValue: 0,
    discountAmount: 0,
    tax: 176,
    total: 2376,
  },
  {
    id: 'INV-1002',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    customer: { name: 'Kamal Hasan', address: 'Chittagong, Bangladesh' },
    items: [
      { itemId: 'item-2', name: 'Designer Eyeglasses Frames', quantity: 1, price: 5500, purchasePrice: 2500, total: 5500 }
    ],
    subtotal: 5500,
    discountType: 'fixed',
    discountValue: 500,
    discountAmount: 500,
    tax: 400,
    total: 5400,
  }
];