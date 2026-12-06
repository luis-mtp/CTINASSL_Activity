import { useState } from 'react';
import { DEFAULT_CATEGORIES } from '../../services/inventoryService';
import '../styles/addProductModal.css';

function AddProductModal({
  isOpen,
  onClose,
  onSaveProduct,
  productToEdit = null,
  availableCategories = DEFAULT_CATEGORIES,
}) {
  const isEditMode = Boolean(productToEdit);

  const categories =
    productToEdit?.category &&
    !availableCategories.includes(productToEdit.category)
      ? [productToEdit.category, ...availableCategories]
      : availableCategories;

  const [formData, setFormData] = useState({
    sku: productToEdit?.sku || '',
    binLocation: productToEdit?.binLocation || '',
    name: productToEdit?.name || '',
    category: productToEdit?.category || categories[0] || '',
    unitLabel: productToEdit?.unitLabel || 'pcs',
    unitCost: productToEdit?.unitCost ?? '',
    unitPrice: productToEdit?.unitPrice ?? '',
    quantity: productToEdit?.quantity ?? '',
    minPoint: productToEdit?.minPoint ?? '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const payload = {
      sku: formData.sku.trim().toUpperCase(),
      binLocation: formData.binLocation.trim() || 'Shelf 1',
      name: formData.name.trim(),
      category: formData.category,
      unitLabel: formData.unitLabel.trim() || 'pcs',
      unitCost: parseFloat(formData.unitCost) || 0,
      unitPrice: parseFloat(formData.unitPrice) || 0,
      quantity: parseInt(formData.quantity, 10) || 0,
      minPoint: parseInt(formData.minPoint, 10) || 0,
    };

    const success = await onSaveProduct(payload, productToEdit?._id || null);
    setIsSubmitting(false);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="apm-backdrop" onClick={onClose}>
      <div
        className="apm-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="apm-heading"
      >
        <div className="apm-header">
          <h2 id="apm-heading" className="apm-title">
            {isEditMode ? 'Edit Product' : 'Add Products'}
          </h2>
          <p className="apm-subtitle">
            {isEditMode
              ? 'Update product specifications, pricing, or reorder threshold'
              : 'Add a new SKU and initial on-hand stock to your catalog'}
          </p>
        </div>

        <hr className="apm-divider" />

        <form className="apm-form" onSubmit={handleSubmit}>
          <div className="apm-grid-2">
            <div className="apm-field">
              <label htmlFor="prod-sku">Product ID</label>
              <input
                id="prod-sku"
                name="sku"
                type="text"
                placeholder="XXX-XXX-XXX"
                value={formData.sku}
                onChange={handleChange}
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-bin">Bin Location</label>
              <input
                id="prod-bin"
                name="binLocation"
                type="text"
                placeholder="Bin Location"
                value={formData.binLocation}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="apm-field">
            <label htmlFor="prod-name">Product Name</label>
            <input
              id="prod-name"
              name="name"
              type="text"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="apm-grid-2">
            <div className="apm-field">
              <label htmlFor="prod-cat">Category</label>
              <div className="apm-select-wrap">
                <select
                  id="prod-cat"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <svg
                  className="apm-select-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className="apm-field">
              <label htmlFor="prod-unit">Unit Label</label>
              <input
                id="prod-unit"
                name="unitLabel"
                type="text"
                placeholder="pcs"
                value={formData.unitLabel}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="apm-grid-4">
            <div className="apm-field">
              <label htmlFor="prod-cost">Unit Cost (₱)</label>
              <input
                id="prod-cost"
                name="unitCost"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.unitCost}
                onChange={handleChange}
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-price">Unit Price (₱)</label>
              <input
                id="prod-price"
                name="unitPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.unitPrice}
                onChange={handleChange}
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-qty">On-Hand Qty.</label>
              <input
                id="prod-qty"
                name="quantity"
                type="number"
                min="0"
                placeholder="0"
                value={formData.quantity}
                onChange={handleChange}
                disabled={isEditMode}
                title={
                  isEditMode
                    ? 'Adjust stock quantities via Quick Stock Log'
                    : 'Initial starting stock'
                }
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-min">Min. Point</label>
              <input
                id="prod-min"
                name="minPoint"
                type="number"
                min="0"
                placeholder="0"
                value={formData.minPoint}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="apm-footer">
            <button type="button" className="apm-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="apm-btn-create"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                ? 'Save Changes'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductModal;