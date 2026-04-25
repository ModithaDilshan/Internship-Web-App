import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

// --- ASYNC THUNKS ---
// These handle all the API calls to our backend and dispatch actions based on the promise state.

// Fetch all sales orders for the dashboard grid
export const fetchOrders = createAsyncThunk('salesOrder/fetchOrders', async () => {
  const response = await api.get('/salesorders');
  return response.data;
});

// Fetch all customers for the dropdown
export const fetchCustomers = createAsyncThunk('salesOrder/fetchCustomers', async () => {
  const response = await api.get('/customers');
  return response.data;
});

// Fetch all items for the item code/description dropdowns
export const fetchItems = createAsyncThunk('salesOrder/fetchItems', async () => {
  const response = await api.get('/items');
  return response.data;
});

// Save a sales order (handles both CREATE and UPDATE)
export const saveOrder = createAsyncThunk('salesOrder/saveOrder', async (order) => {
  if (order.id) {
    // If we have an ID, it's an existing order -> PUT request
    await api.put(`/salesorders/${order.id}`, order);
    return order;
  } else {
    // No ID means it's a new order -> POST request
    const response = await api.post('/salesorders', order);
    return response.data;
  }
});

// Delete a sales order from the database
export const deleteOrder = createAsyncThunk('salesOrder/deleteOrder', async (id) => {
  await api.delete(`/salesorders/${id}`);
  return id; // Return the ID so we can remove it from our local state
});

// --- REDUX SLICE ---
const salesOrderSlice = createSlice({
  name: 'salesOrder',
  initialState: {
    orders: [], // Holds all orders for the dashboard
    customers: [], // Holds customers for dropdowns
    items: [], // Holds items for dropdowns
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    // When fetch promises resolve successfully (fulfilled), update our state
    builder
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.customers = action.payload;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        // Filter out the deleted order from our local array to update the UI instantly
        state.orders = state.orders.filter(o => o.id !== action.payload);
      });
  },
});

export default salesOrderSlice.reducer;
