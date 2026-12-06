import { useState } from 'react';
import '../styles/deleteConfirmModal.css';

function DeleteConfirmModal({ isOpen, onClose, product, onConfirmDelete }) {
    const [isDeleting, setIsDeleting] = useState(false);

    if (!isOpen || !product) return null;

    const handleConfirm = async () => {
        if (isDeleting) return;
        setIsDeleting(true);
        await onConfirmDelete(product);
        setIsDeleting(false);
        onClose();
    };

    return (
        <div className="dcm-backdrop" onClick={onClose}>
        <div
            className="dcm-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dcm-heading"
        >
            <div className="dcm-header">
            <div className="dcm-icon-badge" aria-hidden="true">
                <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
            </div>
            <div>
                <h2 id="dcm-heading" className="dcm-title">
                Delete Product
                </h2>
                <p className="dcm-subtitle">
                This action cannot be undone.
                </p>
            </div>
            </div>

            <hr className="dcm-divider" />

            <div className="dcm-body">
            <div className="dcm-product-card">
                <div className="dcm-product-top">
                <span className="dcm-sku">{product.sku}</span>
                <span className="dcm-qty">
                    {product.quantity} {product.unitLabel || 'pcs'} on hand
                </span>
                </div>
                <div className="dcm-product-name">{product.name}</div>
                <div className="dcm-product-meta">
                {product.category} &bull; {product.binLocation}
                </div>
            </div>
            </div>

            <div className="dcm-footer">
            <button
                type="button"
                className="dcm-btn-cancel"
                onClick={onClose}
                disabled={isDeleting}
            >
                Cancel
            </button>
            <button
                type="button"
                className="dcm-btn-delete"
                onClick={handleConfirm}
                disabled={isDeleting}
            >
                {isDeleting ? 'Deleting...' : 'Delete Product'}
            </button>
            </div>
        </div>
        </div>
    );
}

export default DeleteConfirmModal;