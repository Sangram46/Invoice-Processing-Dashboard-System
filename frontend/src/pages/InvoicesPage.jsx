import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import invoiceService from '../services/invoiceService';
import InvoiceTable from '../components/Invoices/InvoiceTable';
import InvoiceFilters from '../components/Invoices/InvoiceFilters';
import Pagination from '../components/Common/Pagination';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ConfirmModal from '../components/Common/ConfirmModal';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      Object.keys(params).forEach((k) => {
        if (!params[k]) delete params[k];
      });
      const res = await invoiceService.getAll(params);
      setInvoices(res.data.invoices);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleFilter = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleDelete = (id) => {
    const inv = invoices.find((i) => i._id === id);
    setConfirmModal({
      isOpen: true,
      title: 'Delete Invoice?',
      message: `This will permanently delete invoice "${inv?.invoiceNumber || id}". The uploaded file or Image will also be removed. This action cannot be undone.`,
      confirmText: 'Delete Invoice',
      variant: 'danger',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await invoiceService.delete(id);
          toast.success('Invoice deleted');
          fetchInvoices();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to delete');
        } finally {
          setActionLoading(false);
          setConfirmModal({ isOpen: false });
        }
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500 mt-1">
            {pagination ? `${pagination.total} total invoices` : 'Manage your invoices'}
          </p>
        </div>
        <button onClick={() => navigate('/upload')} className="btn-primary gap-2">
          <Plus className="w-4 h-4" /> Upload Invoice
        </button>
      </div>

      <div className="card p-4 lg:p-6">
        <InvoiceFilters onFilter={handleFilter} />

        <div className="mt-5">
          {loading ? (
            <LoadingSpinner size="md" />
          ) : (
            <>
              <InvoiceTable invoices={invoices} onDelete={handleDelete} />
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        variant={confirmModal.variant}
        loading={actionLoading}
      />
    </div>
  );
}
