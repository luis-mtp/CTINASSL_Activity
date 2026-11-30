import { useState } from 'react';
import { getCategoryOptions, createInventoryRecord } from '../../services/inventoryService';
import '../styles/addProductModal.css';

function AddProductModal({ isOpen, onClose, onCreateProduct }) {
  const categories = getCategoryOptions();

  const [formData, setFormData] = useState({
    id: '',
    binLocation: '',
    name: '',
    category: categories[1] || 'Peripherals',
    unitLabel: 'pcs',
    cost: '',
    price: '',
    qty: '',
    minPoint: '',
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newProduct = createInventoryRecord(formData);
    onCreateProduct(newProduct);

    // Reset form & close
    setFormData({
      id: '',
      binLocation: '',
      name: '',
      category: categories[1] || 'Peripherals',
      unitLabel: 'pcs',
      cost: '',
      price: '',
      qty: '',
      minPoint: '',
    });
    onClose();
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
          <h2 id="apm-heading" className="apm-title">Add Products</h2>
          <p className="apm-subtitle">
            Search an SKU and adjust on-hand units in real time
          </p>
        </div>

        <hr className="apm-divider" />

        <form className="apm-form" onSubmit={handleSubmit}>
          {/* Row 1: Product ID & Bin Location */}
          <div className="apm-grid-2">
            <div className="apm-field">
              <label htmlFor="prod-id">Product ID</label>
              <input
                id="prod-id"
                name="id"
                type="text"
                placeholder="ASR-MSE-001"
                value={formData.id}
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
                placeholder="Shelf 3"
                value={formData.binLocation}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 2: Product Name */}
          <div className="apm-field">
            <label htmlFor="prod-name">Product Name</label>
            <input
              id="prod-name"
              name="name"
              type="text"
              placeholder="Asus Rog Wireless Mouse"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Row 3: Category & Unit Label */}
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

          {/* Row 4: Unit Cost, Unit Price, On-Hand Qty, Min. Point */}
          <div className="apm-grid-4">
            <div className="apm-field">
              <label htmlFor="prod-cost">Unit Cost (₱)</label>
              <input
                id="prod-cost"
                name="cost"
                type="number"
                step="0.01"
                min="0"
                placeholder="1250.00"
                value={formData.cost}
                onChange={handleChange}
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-price">Unit Price (₱)</label>
              <input
                id="prod-price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="1200.00"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="apm-field">
              <label htmlFor="prod-qty">On-Hand Qty.</label>
              <input
                id="prod-qty"
                name="qty"
                type="number"
                min="0"
                placeholder="20"
                value={formData.qty}
                onChange={handleChange}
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
                placeholder="10"
                value={formData.minPoint}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="apm-footer">
            <button type="button" className="apm-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="apm-btn-create">
              Create Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductModal;