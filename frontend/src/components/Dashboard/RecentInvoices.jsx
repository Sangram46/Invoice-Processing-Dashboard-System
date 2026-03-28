import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/formatters';
import { Eye } from 'lucide-react';

export default function RecentInvoices({ invoices }) {
  const navigate = useNavigate();

  if (!invoices || invoices.length === 0) {
    return <p className="text-sm text-gray-500 text-center py-8">No invoices yet</p>;
  }

  return (
    <div className="overflow-x-auto">
      {/* Desktop table */}
      <table className="w-full hidden sm:table">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Invoice</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Action</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
              <td className="py-3 px-4">
                <p className="text-sm font-medium text-gray-900">{inv.invoiceNumber}</p>
                <p className="text-xs text-gray-500">{inv.vendor}</p>
              </td>
              <td className="py-3 px-4 text-sm text-gray-600">{formatDate(inv.date)}</td>
              <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                {formatCurrency(inv.amount)}
              </td>
              <td className="py-3 px-4">
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(inv.status)}`}>
                  {inv.status}
                </span>
              </td>
              <td className="py-3 px-4 text-right">
                <button
                  onClick={() => navigate(`/invoices/${inv._id}`)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Eye className="w-4 h-4 text-gray-500" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile cards */}
      <div className="sm:hidden space-y-3">
        {invoices.map((inv) => (
          <div
            key={inv._id}
            onClick={() => navigate(`/invoices/${inv._id}`)}
            className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-900">{inv.invoiceNumber}</p>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(inv.status)}`}>
                {inv.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">{formatDate(inv.date)}</p>
              <p className="text-sm font-semibold text-gray-900">{formatCurrency(inv.amount)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
