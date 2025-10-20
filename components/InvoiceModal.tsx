import React from 'react';
import { Invoice } from '../types';
import { XMarkIcon, PrinterIcon } from './Icons';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, invoice }) => {
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
      {/* Print-specific styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .invoice-container, .invoice-container * {
            visibility: visible;
          }
          .invoice-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            border: none;
            box-shadow: none;
            border-radius: 0;
          }
          .no-print {
            display: none;
          }
        }
      `}</style>
      
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b flex justify-between items-center no-print">
          <h3 className="text-xl font-semibold text-gray-900">Sale Invoice</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 flex-grow overflow-y-auto invoice-container">
          <header className="flex justify-between items-start pb-6 border-b">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">INVOICE</h1>
              <p className="text-gray-500 mt-1">Invoice #: {invoice.id}</p>
              <p className="text-gray-500">Date: {new Date(invoice.date).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
                <h2 className="text-xl font-semibold text-indigo-600">Biznify Inc.</h2>
                <p className="text-sm text-gray-500">123 Inventory Lane</p>
                <p className="text-sm text-gray-500">Suite 456</p>
                <p className="text-sm text-gray-500">Stockholm, USA 78901</p>
            </div>
          </header>

          <section className="mt-8">
            <h3 className="text-md font-semibold text-gray-500 uppercase tracking-wider">Bill To</h3>
            <div className="mt-2 text-gray-800">
                <p className="font-medium">{invoice.customer.name}</p>
                {invoice.customer.address && <p className="text-sm text-gray-600">{invoice.customer.address}</p>}
                {invoice.customer.email && <p className="text-sm text-gray-600">{invoice.customer.email}</p>}
                {invoice.customer.phone && <p className="text-sm text-gray-600">{invoice.customer.phone}</p>}
            </div>
          </section>

          <section className="mt-8">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                  <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
                  <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {invoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 text-center">{item.quantity}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{formatCurrency(item.price)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 text-right font-medium">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          
          <section className="mt-8 flex justify-end">
            <div className="w-full max-w-xs">
              <div className="flex justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Subtotal</span>
                <span className="text-sm text-gray-800">{formatCurrency(invoice.subtotal)}</span>
              </div>
               {invoice.discountAmount > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm text-gray-600">
                    Discount {invoice.discountType === 'percentage' ? `(${invoice.discountValue}%)` : ''}
                  </span>
                  <span className="text-sm text-red-600 font-medium">-{formatCurrency(invoice.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b">
                <span className="text-sm text-gray-600">Tax (8.0%)</span>
                <span className="text-sm text-gray-800">{formatCurrency(invoice.tax)}</span>
              </div>
              <div className="flex justify-between py-3 bg-gray-50 -mx-4 px-4 rounded-b-md">
                <span className="text-md font-bold text-gray-900">Total</span>
                <span className="text-md font-bold text-gray-900">{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </section>

          <footer className="mt-12 pt-6 border-t">
            <p className="text-sm text-center text-gray-500">Thank you for your business!</p>
          </footer>
        </div>

        <div className="p-6 bg-gray-50 border-t flex justify-end space-x-3 no-print">
          <button
            type="button"
            onClick={onClose}
            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PrinterIcon className="w-4 h-4 mr-2" />
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;