
import React from 'react';
import ThemeToggle from './ThemeToggle';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          <span className="text-indigo-600">Momota Eye Hospital</span>
          <span className="text-gray-500 dark:text-gray-400 font-normal"> | Inventory Solution</span>
        </h1>
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Header;