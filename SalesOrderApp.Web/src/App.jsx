import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import OrderList from './pages/OrderList';
import OrderForm from './pages/OrderForm';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<OrderList />} />
            <Route path="/new" element={<OrderForm />} />
            <Route path="/edit/:id" element={<OrderForm />} />
          </Routes>
        </main>
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} SalesPro Management System
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
