import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <ShoppingCart className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-slate-800">SalesPro</span>
          </Link>
          <div className="flex space-x-4">
            <Link to="/" className="text-slate-600 hover:text-primary-600 px-3 py-2 rounded-md font-medium">Dashboard</Link>
            <Link to="/new" className="btn-primary">Create Order</Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
