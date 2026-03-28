import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

export default function InvoiceFilters({ onFilter }) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
  });

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    if (key === 'search' || key === 'status') {
      onFilter(updated);
    }
  };

  const applyFilters = () => {
    onFilter(filters);
    setIsOpen(false);
  };

  const clearFilters = () => {
    const empty = { search: '', status: '', startDate: '', endDate: '', minAmount: '', maxAmount: '' };
    setFilters(empty);
    onFilter(empty);
    setIsOpen(false);
  };

  const hasActiveFilters = filters.startDate || filters.endDate || filters.minAmount || filters.maxAmount;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search invoices..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Status */}
        <select
          value={filters.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="input-field w-full sm:w-44"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
          <option value="cancelled">Cancelled</option>
        </select>

        {/* Filter Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`btn-secondary gap-2 ${hasActiveFilters ? 'ring-2 ring-primary-200' : ''}`}
        >
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-primary-500 rounded-full" />
          )}
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {isOpen && (
        <div className="card p-4 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Start Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">End Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Min Amount ($)</label>
              <input
                type="number"
                placeholder="0"
                value={filters.minAmount}
                onChange={(e) => handleChange('minAmount', e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Max Amount ($)</label>
              <input
                type="number"
                placeholder="99999"
                value={filters.maxAmount}
                onChange={(e) => handleChange('maxAmount', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-4">
            <button onClick={clearFilters} className="btn-secondary text-sm gap-1.5">
              <X className="w-3.5 h-3.5" /> Clear
            </button>
            <button onClick={applyFilters} className="btn-primary text-sm">
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
