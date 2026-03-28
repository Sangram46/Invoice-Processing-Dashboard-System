import { FileText, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function StatsCards({ overview, statusBreakdown }) {
  const cards = [
    {
      label: 'Total Invoices',
      value: overview?.totalInvoices || 0,
      icon: FileText,
      color: 'bg-blue-500',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      label: 'Total Amount',
      value: formatCurrency(overview?.totalAmount),
      icon: DollarSign,
      color: 'bg-emerald-500',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-700',
    },
    {
      label: 'Pending',
      value: statusBreakdown?.pending || 0,
      icon: Clock,
      color: 'bg-amber-500',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-700',
    },
    {
      label: 'Paid',
      value: statusBreakdown?.paid || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgLight: 'bg-green-50',
      textColor: 'text-green-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
      {cards.map((card) => (
        <div key={card.label} className="card p-5 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.label}</p>
              <p className="text-2xl lg:text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
            </div>
            <div className={`${card.bgLight} p-3 rounded-xl`}>
              <card.icon className={`w-6 h-6 ${card.textColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
