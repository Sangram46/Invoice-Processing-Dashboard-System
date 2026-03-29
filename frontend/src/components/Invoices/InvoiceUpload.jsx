import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, Loader2, CheckCircle, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import invoiceService from '../../services/invoiceService';
import { useNavigate } from 'react-router-dom';

const formatDateForInput = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

export default function InvoiceUpload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [manualData, setManualData] = useState({
    invoiceNumber: '',
    date: '',
    amount: '',
    vendor: '',
    description: '',
    status: 'pending',
  });

  const parseFile = async (selectedFile) => {
    const parseable = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!parseable.includes(selectedFile.type)) return;
    setParsing(true);
    try {
      const formData = new FormData();
      formData.append('invoice', selectedFile);
      const res = await invoiceService.parse(formData);
      const pd = res.data.parsedData;
      setParsedData(pd);

      // Auto-fill form fields with extracted data
      setManualData((prev) => ({
        invoiceNumber: pd.invoiceNumber || prev.invoiceNumber,
        date: formatDateForInput(pd.date) || prev.date,
        amount: pd.amount ? String(pd.amount) : prev.amount,
        vendor: pd.vendor || prev.vendor,
        description: pd.description || prev.description,
        status: prev.status,
      }));
      toast.success('Data extracted from file!');
    } catch {
      toast('Could not extract data — fill in manually', { icon: 'ℹ️' });
    } finally {
      setParsing(false);
    }
  };

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      setParsedData(null);
      parseFile(selected);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDropRejected: (rejections) => {
      const error = rejections[0]?.errors[0];
      if (error?.code === 'file-too-large') toast.error('File must be under 5MB');
      else toast.error('Only PDF, PNG, JPEG files allowed');
    },
  });

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('invoice', file);
      Object.entries(manualData).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });

      await invoiceService.upload(formData);
      toast.success('Invoice uploaded successfully!');
      setTimeout(() => navigate('/invoices'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setParsedData(null);
    setManualData({ invoiceNumber: '', date: '', amount: '', vendor: '', description: '', status: 'pending' });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Drop Zone */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Invoice</h3>

        {!file ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
              isDragActive
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className={`w-10 h-10 mx-auto mb-4 ${isDragActive ? 'text-primary-500' : 'text-gray-400'}`} />
            <p className="text-sm font-medium text-gray-700">
              {isDragActive ? 'Drop the file here' : 'Drag & drop your invoice here'}
            </p>
            <p className="text-xs text-gray-500 mt-2">PDF, PNG, or JPEG (max 5MB)</p>
            <button type="button" className="btn-primary mt-4 text-sm">Browse Files</button>
          </div>
        ) : (
          <div className="flex items-center gap-4 p-4 bg-primary-50 rounded-xl">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            {parsing && <Loader2 className="w-5 h-5 animate-spin text-primary-600" />}
            <button onClick={removeFile} className="p-1.5 rounded-lg hover:bg-primary-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        )}
      </div>

      {/* Parsed Data Banner */}
      {parsedData && (
        <div className="card p-5 bg-green-50 border-green-200">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-green-600" />
            <h4 className="text-sm font-semibold text-green-800">
              Auto-Extracted from {file?.name?.split('.').pop()?.toUpperCase() || 'file'} — fields pre-filled below
            </h4>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div><span className="text-green-600">Invoice #:</span> <span className="font-medium">{parsedData.invoiceNumber || '—'}</span></div>
            <div><span className="text-green-600">Amount:</span> <span className="font-medium">{parsedData.amount ? `$${parsedData.amount}` : '—'}</span></div>
            <div><span className="text-green-600">Date:</span> <span className="font-medium">{parsedData.date ? new Date(parsedData.date).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-green-600">Vendor:</span> <span className="font-medium">{parsedData.vendor || '—'}</span></div>
            <div className="col-span-2"><span className="text-green-600">Description:</span> <span className="font-medium">{parsedData.description || '—'}</span></div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Invoice Details</h3>
        <p className="text-sm text-gray-500 mb-5">
          {parsedData ? 'Review extracted data — edit any field as needed' : 'Fill in the invoice details manually'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Invoice Number</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. INV-001"
              value={manualData.invoiceNumber}
              onChange={(e) => setManualData({ ...manualData, invoiceNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              type="date"
              className="input-field"
              value={manualData.date}
              onChange={(e) => setManualData({ ...manualData, date: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount ($)</label>
            <input
              type="number"
              className="input-field"
              placeholder="0.00"
              step="0.01"
              value={manualData.amount}
              onChange={(e) => setManualData({ ...manualData, amount: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Vendor</label>
            <input
              type="text"
              className="input-field"
              placeholder="Company name"
              value={manualData.vendor}
              onChange={(e) => setManualData({ ...manualData, vendor: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select
              className="input-field"
              value={manualData.status}
              onChange={(e) => setManualData({ ...manualData, status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <input
              type="text"
              className="input-field"
              placeholder="Optional description"
              value={manualData.description}
              onChange={(e) => setManualData({ ...manualData, description: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleUpload}
            disabled={!file || uploading || parsing}
            className="btn-primary flex-1 sm:flex-none gap-2"
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-4 h-4" /> Upload Invoice</>
            )}
          </button>
          <button onClick={() => navigate('/invoices')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
