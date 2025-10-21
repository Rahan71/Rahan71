import React, { useState, useRef } from 'react';
import { XMarkIcon, ArrowUpTrayIcon, ArrowDownTrayIcon } from './Icons';
import { Invoice, InventoryItem } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface SystemBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
  onImport: (inventory: InventoryItem[], sales: Invoice[]) => void;
}

const SystemBackupModal: React.FC<SystemBackupModalProps> = ({ isOpen, onClose, onExport, onImport }) => {
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useFocusTrap(isOpen, onClose);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error("Failed to read file content.");
        }
        const data = JSON.parse(text);
        if (!data.inventory || !data.sales || !Array.isArray(data.inventory) || !Array.isArray(data.sales)) {
            throw new Error("Invalid backup file format. Must contain 'inventory' and 'sales' arrays.");
        }
        onImport(data.inventory, data.sales);
        onClose();
      } catch (err: any) {
        setError(`Error parsing file: ${err.message}`);
      }
    };
    reader.onerror = () => {
        setError("Failed to read the file.");
    };
    reader.readAsText(file);
  };

  const handleImportClick = () => {
    setError(null);
    fileInputRef.current?.click();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div 
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="p-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-700">
            <h3 id="backup-modal-title" className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              System Backup & Restore
            </h3>
            <button onClick={onClose} aria-label="Close backup and restore modal" className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          <div className="mt-6 space-y-6">
            <div>
              <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">Export Data</h4>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Download a JSON file containing all your current inventory and sales data. Keep this file in a safe place as a backup.
              </p>
              <button
                onClick={onExport}
                className="mt-3 inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Export Data
              </button>
            </div>
            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">Import Data</h4>
              <p role="alert" className="mt-1 text-sm text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-gray-700 p-3 rounded-md">
                <strong>Warning:</strong> Importing a file will completely overwrite your existing inventory and sales data. This action cannot be undone.
              </p>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json"
                onChange={handleFileChange}
              />
              <button
                onClick={handleImportClick}
                className="mt-3 inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ArrowUpTrayIcon className="w-5 h-5 mr-2" />
                Import from File
              </button>
              {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemBackupModal;