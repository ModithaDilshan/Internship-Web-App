import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api', // Updated port
});

export default api;
