import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import invoiceService from '../services/invoiceService';
import { formatCurrency, formatDate, formatDateInput, getStatusColor } from '../utils/formatters';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ConfirmModal from '../components/Common/ConfirmModal';
import { ArrowLeft, Edit3, Save, X, Download, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [confirmModal, setConfirmModal] = useState({ isOpen: false });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await invoiceService.getById(id);
        setInvoice(res.data.invoice);
        setForm({
          invoiceNumber: res.data.invoice.invoiceNumber,
          date: formatDateInput(res.data.invoice.date),
          amount: res.data.invoice.amount,
          vendor: res.data.invoice.vendor,
          description: res.data.invoice.description,
          status: res.data.invoice.status,
        });
      } catch {
        toast.error('Invoice not found');
        navigate('/invoices');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleSave = async () => {
    try {
      const res = await invoiceService.update(id, form);
      setInvoice(res.data.invoice);
      setEditing(false);
      toast.success('Invoice updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Invoice?',
      message: `This will permanently delete invoice "${invoice?.invoiceNumber}". The uploaded file or Image will also be removed. This action cannot be undone.`,
      confirmText: 'Delete Invoice',
      variant: 'danger',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await invoiceService.delete(id);
          toast.success('Invoice deleted');
          navigate('/invoices');
        } catch (err) {
          toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
          setActionLoading(false);
          setConfirmModal({ isOpen: false });
        }
      },
    });
  };

  const apiBase = import.meta.env.VITE_API_URL || '';

  if (loading) return <LoadingSpinner size="lg" />;
  if (!invoice) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/invoices')} className="p-2 rounded-lg hover:bg-gray-200 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
            <p className="text-sm text-gray-500">{invoice.vendor}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!editing ? (
            <>
              <button onClick={() => setEditing(true)} className="btn-secondary gap-1.5 text-sm">
                <Edit3 className="w-4 h-4" /> Edit
              </button>
              {isAdmin && (
                <button onClick={handleDelete} className="btn-danger gap-1.5 text-sm">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              )}
            </>
          ) : (
            <>
              <button onClick={handleSave} className="btn-primary gap-1.5 text-sm">
                <Save className="w-4 h-4" /> Save
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary gap-1.5 text-sm">
                <X className="w-4 h-4" /> Cancel
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-5">Invoice Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Invoice Number" editing={editing}>
              {editing ? (
                <input className="input-field" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
              ) : (
                <p className="text-sm font-semibold text-primary-600">{invoice.invoiceNumber}</p>
              )}
            </Field>
            <Field label="Date" editing={editing}>
              {editing ? (
                <input type="date" className="input-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              ) : (
                <p className="text-sm text-gray-900">{formatDate(invoice.date)}</p>
              )}
            </Field>
            <Field label="Amount" editing={editing}>
              {editing ? (
                <input type="number" step="0.01" className="input-field" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              ) : (
                <p className="text-xl font-bold text-gray-900">{formatCurrency(invoice.amount)}</p>
              )}
            </Field>
            <Field label="Status" editing={editing}>
              {editing ? (
                <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              ) : (
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(invoice.status)}`}>
                  {invoice.status}
                </span>
              )}
            </Field>
            <Field label="Vendor" editing={editing}>
              {editing ? (
                <input className="input-field" value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
              ) : (
                <p className="text-sm text-gray-900">{invoice.vendor}</p>
              )}
            </Field>
            <Field label="Description" editing={editing}>
              {editing ? (
                <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              ) : (
                <p className="text-sm text-gray-600">{invoice.description || 'No description'}</p>
              )}
            </Field>
          </div>
        </div>

        {/* Side Info */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">File Info</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-500">File Name</p>
                <p className="text-sm text-gray-900 mt-0.5 break-all">{invoice.fileName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">File Type</p>
                <p className="text-sm text-gray-900 mt-0.5">{invoice.fileType}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Uploaded</p>
                <p className="text-sm text-gray-900 mt-0.5">{formatDate(invoice.createdAt)}</p>
              </div>
              {invoice.filePath && (
                <a
                  href={`${apiBase}${invoice.filePath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full justify-center gap-2 text-sm mt-2"
                >
                  <Download className="w-4 h-4" /> Download File
                </a>
              )}
            </div>
          </div>

          {invoice.userId && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded By</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-700">
                    {invoice.userId.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{invoice.userId.name}</p>
                  <p className="text-xs text-gray-500">{invoice.userId.email}</p>
                </div>
              </div>
            </div>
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

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 mb-1.5">{label}</p>
      {children}
    </div>
  );
}
