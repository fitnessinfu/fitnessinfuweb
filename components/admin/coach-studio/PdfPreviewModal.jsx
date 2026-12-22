'use client';

import { Download, ExternalLink, X, FileText } from 'lucide-react';

export default function PdfPreviewModal({ open, sessionId, sessionName, onClose }) {
  if (!open || !sessionId) return null;

  const previewUrl = `/api/admin/coach-studio/sessions/${sessionId}/pdf`;
  const downloadUrl = `/api/admin/coach-studio/sessions/${sessionId}/pdf?download=1`;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-pdf-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="cs-pdf-modal-box">
        <div
          className="admin-modal-header"
          style={{ padding: '14px 20px', marginBottom: 0, flexWrap: 'wrap', gap: 10 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <FileText size={18} color="#f07c20" />
            <h2
              id="cs-pdf-preview-title"
              className="admin-card-title"
              style={{ fontSize: '1.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              PDF Preview — {sessionName || 'Coaching Session'}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-admin-secondary btn-admin-sm"
            >
              <ExternalLink size={14} />
              Open Tab
            </a>
            <a href={downloadUrl} className="btn-admin-primary btn-admin-sm">
              <Download size={14} />
              Download PDF
            </a>
            <button
              type="button"
              className="cs-icon-btn"
              onClick={onClose}
              aria-label="Close PDF preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <iframe
          src={previewUrl}
          title={`PDF Preview for ${sessionName || 'Coaching Session'}`}
          className="cs-pdf-frame"
        />
      </div>
    </div>
  );
}
