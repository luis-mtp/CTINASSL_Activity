import { useState } from 'react';
import {
  formatPHP,
  filterQuickStockProducts,
  calculateStockImpact,
} from '../../services/dashboardService';
import '../styles/quickStock.css';

function QuickStockModal({
  isOpen,
  onClose,
  products,
  initialSelectedId = null,
  onCommitUpdate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [movementType, setMovementType] = useState('Restock'); // 'Sale' | 'Restock'
  const [quantityChanged, setQuantityChanged] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const filteredProducts = filterQuickStockProducts(
    products,
    searchQuery,
    onlyLowStock
  );

  const selectedProduct =
    filteredProducts.find((p) => p._id === selectedId) ||
    filteredProducts[0] ||
    products.find((p) => p._id === selectedId) ||
    products[0];

  const activeUnitRate = selectedProduct
    ? movementType === 'Sale'
      ? selectedProduct.unitPrice
      : selectedProduct.unitCost
    : 0;

  const { projectedQty, totalCost } = selectedProduct
    ? calculateStockImpact(
        selectedProduct.quantity,
        movementType,
        quantityChanged,
        activeUnitRate
      )
    : { projectedQty: 0, totalCost: 0 };

  const handleDecrement = () => {
    setQuantityChanged((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantityChanged((prev) => prev + 1);
  };

  const handleQuantityInput = (e) => {
    const val = parseInt(e.target.value, 10);
    setQuantityChanged(Number.isNaN(val) || val < 1 ? 1 : val);
  };

  const handleCommit = async () => {
    if (!selectedProduct || isSubmitting) return;
    setIsSubmitting(true);

    const result = await onCommitUpdate(
      selectedProduct._id,
      movementType,
      quantityChanged
    );

    setIsSubmitting(false);
    if (result?.success) {
      setQuantityChanged(1);
      onClose();
    }
  };

  const getProductStatus = (item) => {
    if (item.quantity === 0) return { label: 'No Stock', className: 'qsl-status-out' };
    if (item.quantity <= (item.minPoint ?? 5)) {
      return { label: 'Low Stock', className: 'qsl-status-low' };
    }
    return { label: 'In Stock', className: 'qsl-status-ok' };
  };

  return (
    <div className="qsl-backdrop" onClick={onClose}>
      <aside
        className="qsl-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qsl-heading"
      >
        <div className="qsl-header">
          <h2 id="qsl-heading" className="qsl-title">Quick Stock Log</h2>
          <p className="qsl-subtitle">
            Search an SKU and adjust on-hand units in real time
          </p>
        </div>

        <hr className="qsl-divider" />

        <div className="qsl-body">
          {/* 1. SELECT PRODUCT */}
          <div className="qsl-section">
            <div className="qsl-section-top">
              <span className="qsl-step-label">1. Select Product</span>
              <button
                type="button"
                className={`qsl-filter-btn ${onlyLowStock ? 'active' : ''}`}
                onClick={() => setOnlyLowStock(!onlyLowStock)}
              >
                Filter Low Stock
              </button>
            </div>

            <div className="qsl-search-box">
              <svg
                className="qsl-search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="qsl-search-input"
                placeholder="Search a Product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="qsl-product-list">
              {filteredProducts.length === 0 ? (
                <div className="qsl-empty-list">No matching products found.</div>
              ) : (
                filteredProducts.map((item) => {
                  const isSelected = selectedProduct?._id === item._id;
                  const status = getProductStatus(item);
                  return (
                    <div
                      key={item._id}
                      className={`qsl-product-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedId(item._id)}
                    >
                      <div className="qsl-row-meta">
                        <span>
                          <span className="qsl-sku">{item.sku}</span>
                          <span className="qsl-cat">{item.category}</span>
                        </span>
                        <span className="qsl-qty-text">
                          <strong>{item.quantity}</strong> {item.unitLabel || 'pcs'}.
                        </span>
                      </div>

                      <div className="qsl-row-main">
                        <span className="qsl-item-name">{item.name}</span>
                        <span className={`qsl-status-text ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedProduct && (
              <div className="qsl-selected-card">
                <div className="qsl-row-meta">
                  <span>
                    <span className="qsl-sku">{selectedProduct.sku}</span>
                    <span className="qsl-cat">{selectedProduct.category}</span>
                  </span>
                  <span className="qsl-unit-price">
                    <strong>{formatPHP(activeUnitRate)}</strong> /{' '}
                    {selectedProduct.unitLabel || 'pc'}
                  </span>
                </div>

                <div className="qsl-row-main">
                  <span className="qsl-item-name">{selectedProduct.name}</span>
                  <span
                    className={`qsl-status-text ${
                      getProductStatus(selectedProduct).className
                    }`}
                  >
                    {getProductStatus(selectedProduct).label}
                  </span>
                </div>
              </div>
            )}
          </div>

          <hr className="qsl-divider" />

          {/* 2. MOVEMENT TYPE */}
          <div className="qsl-section">
            <span className="qsl-step-label">2. Movement Type</span>
            <div className="qsl-segmented">
              <button
                type="button"
                className={`qsl-seg-btn ${movementType === 'Sale' ? 'active' : ''}`}
                onClick={() => setMovementType('Sale')}
              >
                Sale (-)
              </button>
              <button
                type="button"
                className={`qsl-seg-btn ${movementType === 'Restock' ? 'active' : ''}`}
                onClick={() => setMovementType('Restock')}
              >
                Restock (+)
              </button>
            </div>
          </div>

          <hr className="qsl-divider" />

          {/* 3. QUANTITY CHANGED */}
          <div className="qsl-section">
            <span className="qsl-step-label">3. Quantity Changed</span>

            <div className="qsl-stepper-row">
              <button
                type="button"
                className="qsl-step-btn"
                onClick={handleDecrement}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <input
                type="number"
                min="1"
                className="qsl-step-input"
                value={quantityChanged}
                onChange={handleQuantityInput}
              />
              <button
                type="button"
                className="qsl-step-btn"
                onClick={handleIncrement}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {selectedProduct && (
              <div className="qsl-impact-box">
                <div className="qsl-impact-left">
                  <span className="qsl-impact-label">Stock Impact</span>
                  <div className="qsl-impact-numbers">
                    <span>{selectedProduct.quantity}</span>
                    <span className="qsl-arrow">→</span>
                    <span>{projectedQty}</span>
                  </div>
                </div>

                <div className="qsl-impact-right">
                  <span className="qsl-impact-label">
                    {movementType === 'Sale' ? 'Revenue' : 'Cost'}
                  </span>
                  <div className="qsl-impact-cost">{formatPHP(totalCost)}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="qsl-footer">
          <button type="button" className="qsl-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="qsl-btn-commit"
            onClick={handleCommit}
            disabled={!selectedProduct || isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Commit Update'}
          </button>
        </div>
      </aside>
    </div>
  );
}

export default QuickStockModal;