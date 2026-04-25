import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchOrders, deleteOrder } from '../features/salesOrderSlice';
import { Plus, Edit, Trash2, Printer, Search } from 'lucide-react';
import { format } from 'date-fns';

const OrderList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders } = useSelector((state) => state.salesOrder);
  
  // Local state for the Date Range filters
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Fetch all orders when the component mounts
  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // Handles deleting an order with a confirmation prompt
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      dispatch(deleteOrder(id));
    }
  };

  // Filter the orders based on the selected Date Range
  const filteredOrders = orders.filter(order => {
    let isValid = true;
    const orderDate = new Date(order.invoiceDate);
    
    // Check if order is strictly after the "From Date"
    if (fromDate) {
      isValid = isValid && orderDate >= new Date(fromDate);
    }
    // Check if order is strictly before the "To Date"
    if (toDate) {
      isValid = isValid && orderDate <= new Date(toDate);
    }
    
    return isValid;
  });

  // Triggers the native browser print dialogue
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales Orders</h1>
          <p className="text-slate-500">Manage your sales and invoices</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-200">
            <span className="text-sm text-slate-500">From:</span>
            <input 
              type="date" 
              className="border-none p-0 focus:ring-0 text-sm w-32"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <span className="text-sm text-slate-500">To:</span>
            <input 
              type="date" 
              className="border-none p-0 focus:ring-0 text-sm w-32"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <Link to="/new" className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th>Invoice No</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total Incl</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredOrders.length > 0 ? filteredOrders.map((order) => (
              <tr 
                key={order.id} 
                className="hover:bg-slate-50 transition-colors cursor-pointer"
                onDoubleClick={() => navigate(`/edit/${order.id}`)}
              >
                <td className="font-medium text-primary-600">{order.invoiceNo}</td>
                <td>{order.customerName}</td>
                <td>{format(new Date(order.invoiceDate), 'dd MMM yyyy')}</td>
                <td className="font-semibold">${order.totalIncl.toFixed(2)}</td>
                <td className="text-right space-x-2">
                  <Link to={`/edit/${order.id}`} className="p-2 text-slate-400 hover:text-primary-600 inline-block">
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button onClick={() => handleDelete(order.id)} className="p-2 text-slate-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button onClick={handlePrint} className="p-2 text-slate-400 hover:text-slate-600">
                    <Printer className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" className="text-center py-12 text-slate-400">
                  No orders found. Click "Add New" to create your first order.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;
