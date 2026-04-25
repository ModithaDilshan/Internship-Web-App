import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCustomers, fetchItems, saveOrder } from '../features/salesOrderSlice';
import api from '../api/axios';
import { Save, X, Plus, Trash2, ArrowLeft } from 'lucide-react';

const OrderForm = () => {
  const { id } = useParams(); // Get the ID from the URL if we are in Edit mode
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { customers, items } = useSelector((state) => state.salesOrder);

  // Main state holding the full Sales Order object
  const [order, setOrder] = useState({
    customerId: '',
    customerAddress1: '',
    customerSuburb: '',
    customerState: '',
    customerPostCode: '',
    invoiceNo: `INV-${Math.floor(1000 + Math.random() * 9000)}`, // Auto-generate random invoice no
    invoiceDate: new Date().toISOString().split('T')[0], // Default to today
    referenceNo: '',
    note: '',
    details: [] // Holds the line items
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Run once on mount to fetch dropdown data and existing order (if editing)
  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchItems());

    if (id) {
      api.get(`/salesorders/${id}`).then((res) => {
        const data = res.data;
        setOrder({
          ...data,
          invoiceDate: data.invoiceDate.split('T')[0],
          customerAddress1: customers.find(c => c.id === data.customerId)?.address1 || '',
          customerSuburb: customers.find(c => c.id === data.customerId)?.suburb || '',
          customerState: customers.find(c => c.id === data.customerId)?.state || '',
          customerPostCode: customers.find(c => c.id === data.customerId)?.postCode || ''
        });
        setSelectedCustomer(customers.find(c => c.id === data.customerId));
      });
    }
  }, [dispatch, id]);

  // When a user selects a different customer, auto-fill the address fields
  const handleCustomerChange = (e) => {
    const custId = parseInt(e.target.value);
    const customer = customers.find(c => c.id === custId);
    
    // Copy the customer's database address into the order's local state so they can be freely edited
    setOrder({ 
      ...order, 
      customerId: custId,
      customerAddress1: customer?.address1 || '',
      customerSuburb: customer?.suburb || '',
      customerState: customer?.state || '',
      customerPostCode: customer?.postCode || ''
    });
    setSelectedCustomer(customer);
  };

  // Adds a blank new line item row to the grid
  const addItemRow = () => {
    setOrder({
      ...order,
      details: [
        ...order.details,
        { itemId: '', note: '', quantity: 1, price: 0, tax: 0, exclAmount: 0, taxAmount: 0, inclAmount: 0 }
      ]
    });
  };

  // Removes a specific line item row based on its array index
  const removeRow = (index) => {
    const newDetails = [...order.details];
    newDetails.splice(index, 1);
    setOrder({ ...order, details: newDetails });
  };

  // Handles edits to any field within a specific line item row
  const handleDetailChange = (index, field, value) => {
    const newDetails = [...order.details];
    const detail = { ...newDetails[index], [field]: value };

    // If the user selected an Item Code or Description, auto-fill the price and tax rate
    if (field === 'itemId') {
      const item = items.find(i => i.id === parseInt(value));
      if (item) {
        detail.price = item.price;
        detail.tax = item.taxRate;
      }
    }

    // Mathematical Calculations for the row
    const qty = parseInt(detail.quantity) || 0;
    const price = parseFloat(detail.price) || 0;
    const taxRate = parseFloat(detail.tax) || 0;

    detail.exclAmount = qty * price;
    detail.taxAmount = detail.exclAmount * (taxRate / 100); // e.g. 10% tax = * 0.10
    detail.inclAmount = detail.exclAmount + detail.taxAmount;

    newDetails[index] = detail;
    setOrder({ ...order, details: newDetails }); // Update the massive order state
  };

  // Memoized hook: Automatically re-calculates the grand totals whenever the details array changes
  const totals = useMemo(() => {
    return order.details.reduce((acc, curr) => ({
      excl: acc.excl + curr.exclAmount,
      tax: acc.tax + curr.taxAmount,
      incl: acc.incl + curr.inclAmount
    }), { excl: 0, tax: 0, incl: 0 });
  }, [order.details]);

  // Validates the form and dispatches the save action to the Redux store
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!order.customerId || order.details.length === 0) {
      alert('Please select a customer and add at least one item.');
      return;
    }

    // Assemble the final payload matching the SalesOrderDto
    const payload = {
      ...order,
      totalExcl: totals.excl,
      totalTax: totals.tax,
      totalIncl: totals.incl
    };

    dispatch(saveOrder(payload)).then(() => {
      navigate('/'); // Redirect to dashboard on success
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button type="button" onClick={() => navigate('/')} className="p-2 hover:bg-slate-100 rounded-full">
              <ArrowLeft className="h-5 w-5 text-slate-500" />
            </button>
            <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit' : 'New'} Sales Order</h1>
          </div>
          <div className="flex space-x-3">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary flex items-center space-x-2">
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
            <button type="submit" className="btn-primary flex items-center space-x-2">
              <Save className="h-4 w-4" />
              <span>Save Order</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
            <h2 className="text-lg font-semibold border-b pb-2">Customer Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label>Customer Name</label>
                <select value={order.customerId} onChange={handleCustomerChange} required>
                  <option value="">Select Customer</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3">
                  <label>Address</label>
                  <input type="text" value={order.customerAddress1} onChange={e => setOrder({...order, customerAddress1: e.target.value})} placeholder="Address Line 1" />
                </div>
                <div>
                  <label>Suburb</label>
                  <input type="text" value={order.customerSuburb} onChange={e => setOrder({...order, customerSuburb: e.target.value})} />
                </div>
                <div>
                  <label>State</label>
                  <input type="text" value={order.customerState} onChange={e => setOrder({...order, customerState: e.target.value})} />
                </div>
                <div>
                  <label>Post Code</label>
                  <input type="text" value={order.customerPostCode} onChange={e => setOrder({...order, customerPostCode: e.target.value})} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Order Info</h2>
            <div>
              <label>Invoice No</label>
              <input type="text" value={order.invoiceNo} onChange={e => setOrder({...order, invoiceNo: e.target.value})} required />
            </div>
            <div>
              <label>Invoice Date</label>
              <input type="date" value={order.invoiceDate} onChange={e => setOrder({...order, invoiceDate: e.target.value})} required />
            </div>
            <div>
              <label>Reference No</label>
              <input type="text" value={order.referenceNo || ''} onChange={e => setOrder({...order, referenceNo: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
            <h2 className="font-semibold text-slate-700">Order Items</h2>
            <button type="button" onClick={addItemRow} className="text-primary-600 hover:text-primary-700 flex items-center space-x-1 text-sm font-medium">
              <Plus className="h-4 w-4" />
              <span>Add Item</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="w-1/6">Item Code</th>
                  <th className="w-1/6">Description</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Tax %</th>
                  <th>Total</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.details.map((detail, index) => (
                  <tr key={index}>
                    <td>
                      <select value={detail.itemId} onChange={e => handleDetailChange(index, 'itemId', e.target.value)} required>
                        <option value="">Code</option>
                        {items.map(i => <option key={i.id} value={i.id}>{i.code}</option>)}
                      </select>
                      <input 
                        type="text" 
                        placeholder="Note" 
                        className="mt-2 text-xs" 
                        value={detail.note || ''} 
                        onChange={e => handleDetailChange(index, 'note', e.target.value)} 
                      />
                    </td>
                    <td>
                      <select value={detail.itemId} onChange={e => handleDetailChange(index, 'itemId', e.target.value)} required>
                        <option value="">Description</option>
                        {items.map(i => <option key={i.id} value={i.id}>{i.description}</option>)}
                      </select>
                    </td>
                    <td>
                      <input type="number" min="1" value={detail.quantity} onChange={e => handleDetailChange(index, 'quantity', e.target.value)} />
                    </td>
                    <td>
                      <input type="number" step="0.01" value={detail.price} onChange={e => handleDetailChange(index, 'price', e.target.value)} />
                    </td>
                    <td>
                      <input type="number" value={detail.tax} disabled className="bg-slate-50" />
                    </td>
                    <td className="font-semibold text-slate-700">
                      ${detail.inclAmount.toFixed(2)}
                    </td>
                    <td>
                      <button type="button" onClick={() => removeRow(index)} className="text-slate-300 hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-slate-50 flex justify-end">
            <div className="w-64 space-y-3">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal (Excl)</span>
                <span>${totals.excl.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Total Tax</span>
                <span>${totals.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-slate-900 border-t pt-3">
                <span>Total Incl</span>
                <span>${totals.incl.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
