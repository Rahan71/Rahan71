export interface StockHistoryEntry {
  id: string;
  date: string;
  type: StockAdjustmentType;
  quantityChange: number;
  newQuantity: number;
  reason?: string;
}

export enum StockAdjustmentType {
  InitialStock = 'Initial Stock',
  Sale = 'Sale',
  ManualEdit = 'Manual Edit',
  Restock = 'Restock',
  StockAdjustment = 'Stock Adjustment',
}

export interface InventoryItem {
  id:string;
  name: string;
  sku: string;
  quantity: number;
  purchasePrice: number;
  sellPrice: number;
  category: string;
  description: string;
  imageUrl?: string;
  history: StockHistoryEntry[];
  lowStockThreshold?: number;
}

export enum StockStatus {
  InStock = 'In Stock',
  LowStock = 'Low Stock',
  OutOfStock = 'Out of Stock',
}

export interface RestockCartItem {
  itemId: string;
  name: string;
  quantityToAdd: number;
  currentQuantity: number;
  imageUrl?: string;
  purchasePrice: number;
  sellPrice: number;
}

export interface Notification {
  id: number;
  message: string;
  type: 'warning' | 'info' | 'success';
  itemId?: string;
}

export interface InvoiceItem {
  itemId?: string;
  name: string;
  quantity: number;
  price: number;
  purchasePrice?: number;

  total: number;
}

export interface Customer {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
}

export interface Invoice {
  id: string;
  date: string;
  customer: Customer;
  items: InvoiceItem[];
  subtotal: number;
  discountType: 'percentage' | 'fixed' | 'none';
  discountValue: number;

  discountAmount: number;
  tax: number;
  total: number;
}