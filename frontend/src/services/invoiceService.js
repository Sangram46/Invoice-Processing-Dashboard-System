import api from './api';

const invoiceService = {
  parse: (formData) =>
    api.post('/invoices/parse', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  upload: (formData) =>
    api.post('/invoices/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
};

export default invoiceService;
