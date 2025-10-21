import React, { useState } from 'react';
import { Invoice } from '../types';
import { XMarkIcon, PrinterIcon } from './Icons';
import { useFocusTrap } from '../hooks/useFocusTrap';

// TypeScript declarations for CDN libraries
declare var html2canvas: any;
declare global {
  interface Window {
    jspdf: any;
  }
}


interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, invoice }) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const modalRef = useFocusTrap(isOpen, onClose);
  
  if (!isOpen || !invoice) return null;

  const handlePrint = async () => {
    const { jsPDF } = window.jspdf;
    const invoiceElement = document.querySelector('.invoice-container') as HTMLElement;

    if (!invoiceElement) {
        console.error("Invoice element not found!");
        return;
    }

    setIsPrinting(true);

    // Temporarily adjust styles for full capture, even with scrolling content
    const parent = invoiceElement.parentElement as HTMLElement;
    const originalParentStyle = parent ? { overflow: parent.style.overflow } : { overflow: '' };
    if (parent) {
      parent.style.overflow = 'visible';
    }

    try {
        const canvas = await html2canvas(invoiceElement, {
            scale: 2, // Higher scale for better quality
            useCORS: true,
            logging: false,
            height: invoiceElement.scrollHeight, // Ensure full height is captured
            windowHeight: invoiceElement.scrollHeight
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4',
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const canvasAspectRatio = canvasWidth / canvasHeight;

        let finalImgWidth = pdfWidth;
        let finalImgHeight = finalImgWidth / canvasAspectRatio;
        
        // If the content is too tall, scale it down to fit the page height
        if (finalImgHeight > pdfHeight) {
            finalImgHeight = pdfHeight;
            finalImgWidth = pdfHeight * canvasAspectRatio;
        }
        
        const x = (pdfWidth - finalImgWidth) / 2;
        const y = 0;

        pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
        pdf.save(`Invoice-${invoice.id}.pdf`);
    } catch (err) {
        console.error("Failed to generate PDF", err);
        window.print(); // Fallback to old print method on error
    } finally {
        // Restore original styles
        if (parent) {
            parent.style.overflow = originalParentStyle.overflow;
        }
        setIsPrinting(false);
    }
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BDT' }).format(value);
  };
  
  const totalCost = invoice.items.reduce((sum, item) => sum + (item.purchasePrice || 0) * item.quantity, 0);
  const profit = (invoice.subtotal - invoice.discountAmount) - totalCost;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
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
            padding: 2rem;
            border: none;
            box-shadow: none;
            border-radius: 0;
            background-color: white;
            color: black;
          }
          .invoice-container * {
            color: black !important;
            background-color: transparent !important;
          }
          .no-print {
            display: none;
          }
        }
      `}</style>
      
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center no-print">
          <h3 id="invoice-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">Sale Invoice</h3>
          <button onClick={onClose} aria-label="Close invoice" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 flex-grow overflow-y-auto invoice-container">
          <header className="flex justify-between items-start pb-6 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">INVOICE</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Invoice #: {invoice.id}</p>
              <p className="text-gray-500 dark:text-gray-400">Date: {new Date(invoice.date).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
                <h2 className="text-xl font-semibold text-indigo-600">Momota Eye Hospital</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">123 Inventory Lane</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Suite 456</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Stockholm, USA 78901</p>
            </div>
          </header>

          <section className="mt-8">
            <h3 className="text-md font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bill To</h3>
            <div className="mt-2 text-gray-800 dark:text-gray-200">
                <p className="font-medium">{invoice.customer.name}</p>
                {invoice.customer.address && <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.customer.address}</p>}
                {invoice.customer.email && <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.customer.email}</p>}
                {invoice.customer.phone && <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.customer.phone}</p>}
            </div>
          </section>

          <section className="mt-8">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Item</th>
                  <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Qty</th>
                  <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price</th>
                  <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Cost</th>
                  <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {invoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 text-center">{item.quantity}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 text-right">{formatCurrency(item.price)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400 dark:text-gray-500 text-right">{formatCurrency(item.purchasePrice || 0)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-right font-medium">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          
          <section className="mt-8 flex justify-end">
            <div className="w-full max-w-sm">
              <div className="flex justify-between py-2 border-b dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="text-sm text-gray-800 dark:text-gray-200">{formatCurrency(invoice.subtotal)}</span>
              </div>
               {invoice.discountAmount > 0 && (
                <div className="flex justify-between py-2 border-b dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Discount {invoice.discountType === 'percentage' ? `(${invoice.discountValue}%)` : ''}
                  </span>
                  <span className="text-sm text-red-600 font-medium">-{formatCurrency(invoice.discountAmount)}</span>
                </div>
              )}
               <div className="flex justify-between py-2 border-b dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total Cost</span>
                <span className="text-sm text-gray-800 dark:text-gray-200">({formatCurrency(totalCost)})</span>
              </div>
               <div className="flex justify-between py-2 border-b dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">Profit</span>
                <span className={`text-sm font-medium ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(profit)}</span>
              </div>
              <div className="flex justify-between py-2 border-b dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">Tax (8.0%)</span>
                <span className="text-sm text-gray-800 dark:text-gray-200">{formatCurrency(invoice.tax)}</span>
              </div>
              <div className="flex justify-between py-3 bg-gray-50 dark:bg-gray-700 -mx-4 px-4 rounded-b-md">
                <span className="text-md font-bold text-gray-900 dark:text-gray-100">Total</span>
                <span className="text-md font-bold text-gray-900 dark:text-gray-100">{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </section>

          <footer className="mt-12 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-center text-gray-500 dark:text-gray-400">Thank you for your business!</p>
          </footer>
        </div>

        <div className="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 no-print">
          <button
            type="button"
            onClick={onClose}
            className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Close
          </button>
          <button
            id="print-button"
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
          >
            <PrinterIcon className="w-4 h-4 mr-2" />
            {isPrinting ? 'Generating PDF...' : 'Print Invoice'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;