import { useEffect, useRef } from 'react';
import { AlertTriangle, Trash2, ShieldAlert, X } from 'lucide-react';

const variants = {
  danger: {
    icon: Trash2,
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    confirmBtn: 'bg-red-600 hover:bg-red-700 focus:ring-red-200',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    confirmBtn: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-200',
  },
  info: {
    icon: ShieldAlert,
    iconBg: 'bg-primary-100',
    iconColor: 'text-primary-600',
    confirmBtn: 'bg-primary-600 hover:bg-primary-700 focus:ring-primary-200',
  },
};

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = '',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const overlayRef = useRef(null);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      cancelBtnRef.current?.focus();
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const v = variants[variant] || variants.danger;
  const Icon = v.icon;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-modal-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Icon */}
          <div className={`w-14 h-14 ${v.iconBg} rounded-full flex items-center justify-center mx-auto`}>
            <Icon className={`w-7 h-7 ${v.iconColor}`} />
          </div>

          {/* Content */}
          <div className="mt-5 text-center">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {message && (
              <p className="mt-2 text-sm text-gray-500 leading-relaxed">{message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col-reverse sm:flex-row gap-3">
            <button
              ref={cancelBtnRef}
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-white text-gray-700 font-medium rounded-xl border border-gray-300
                         hover:bg-gray-50 focus:ring-4 focus:ring-gray-100 transition-all duration-200 text-sm"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className={`flex-1 px-4 py-2.5 text-white font-medium rounded-xl focus:ring-4
                         transition-all duration-200 text-sm disabled:opacity-50 flex items-center justify-center gap-2
                         ${v.confirmBtn}`}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
