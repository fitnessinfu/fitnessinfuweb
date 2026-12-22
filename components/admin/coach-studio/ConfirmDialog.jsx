'use client';

import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Confirm Action',
  description = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel?.();
      }}
    >
      <div className="admin-modal-box" style={{ maxWidth: 460 }}>
        <div className="admin-modal-header" style={{ padding: '18px 22px', marginBottom: 0 }}>
          <h2
            id="cs-confirm-title"
            className="admin-card-title"
            style={{ fontSize: '1.3rem', gap: 10, color: danger ? '#f87171' : '#ffffff' }}
          >
            {danger && <AlertTriangle size={20} />}
            {title}
          </h2>
          <button
            type="button"
            className="admin-modal-close"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '20px 22px', fontSize: '0.93rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.78)' }}>
          {description}
        </div>

        <div className="admin-modal-actions">
          <button
            type="button"
            className="btn-admin-secondary btn-admin-sm"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? 'btn-admin-danger btn-admin-sm' : 'btn-admin-primary btn-admin-sm'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
