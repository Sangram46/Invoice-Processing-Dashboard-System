import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/formatters';
import { Eye, Trash2, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function InvoiceTable({ invoices, onDelete }) {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  if (!invoices || invoices.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No invoices found</p>
        <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or upload a new invoice</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice #</th>
              <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vendor</th>
              <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
              <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoices.map((inv) => (
              <tr key={inv._id} className="hover:bg-gray-50/70 transition-colors">
                <td className="py-3.5 px-4">
                  <span className="text-sm font-semibold text-primary-600">{inv.invoiceNumber}</span>
                </td>
                <td className="py-3.5 px-4">
                  <p className="text-sm text-gray-900">{inv.vendor}</p>
                  <p className="text-xs text-gray-500 truncate max-w-[200px]">{inv.description}</p>
                </td>
                <td className="py-3.5 px-4 text-sm text-gray-600">{formatDate(inv.date)}</td>
                <td className="py-3.5 px-4 text-sm font-semibold text-gray-900">{formatCurrency(inv.amount)}</td>
                <td className="py-3.5 px-4">
                  <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(inv.status)}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => navigate(`/invoices/${inv._id}`)}
                      className="p-2 rounded-lg hover:bg-blue-50 transition-colors group"
                      title="View"
                    >
                      <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                    </button>
                    {isAdmin && onDelete && (
                      <button
                        onClick={() => onDelete(inv._id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {invoices.map((inv) => (
          <div
            key={inv._id}
            className="p-4 bg-white border border-gray-200 rounded-xl hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-primary-600">{inv.invoiceNumber}</p>
                <p className="text-sm text-gray-700 mt-0.5">{inv.vendor}</p>
              </div>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(inv.status)}`}>
                {inv.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">{formatDate(inv.date)}</p>
              <p className="text-base font-bold text-gray-900">{formatCurrency(inv.amount)}</p>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
              <button
                onClick={() => navigate(`/invoices/${inv._id}`)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                <Eye className="w-3.5 h-3.5 mr-1" /> View
              </button>
              {isAdmin && onDelete && (
                <button
                  onClick={() => onDelete(inv._id)}
                  className="btn-danger text-xs py-1.5 px-3"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
