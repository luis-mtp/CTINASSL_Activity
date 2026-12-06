import { useState } from 'react';
import '../styles/modifyCategoriesModal.css';

function ModifyCategoriesModal({
  isOpen,
  onClose,
  categories,
  products = [],
  onUpdateCategories,
}) {
  const [newCategory, setNewCategory] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const getUsageCount = (categoryName) =>
    products.filter(
      (p) => p.category?.toLowerCase() === categoryName.toLowerCase()
    ).length;

  const handleAddCategory = (e) => {
    e.preventDefault();
    setError('');

    const trimmed = newCategory.trim();
    if (!trimmed) return;

    const alreadyExists = categories.some(
      (cat) => cat.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      setError(`"${trimmed}" is already in your category list.`);
      return;
    }

    onUpdateCategories([...categories, trimmed]);
    setNewCategory('');
  };

  const handleDeleteCategory = (categoryToRemove) => {
    setError('');
    if (categories.length <= 1) {
      setError('You must keep at least one category available.');
      return;
    }

    const updated = categories.filter((cat) => cat !== categoryToRemove);
    onUpdateCategories(updated);
  };

  return (
    <div className="mcm-backdrop" onClick={onClose}>
      <div
        className="mcm-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcm-heading"
      >
        <div className="mcm-header">
          <h2 id="mcm-heading" className="mcm-title">
            Modify Categories
          </h2>
          <p className="mcm-subtitle">
            Manage available categories for adding and organizing products
          </p>
        </div>

        <hr className="mcm-divider" />

        {/* Add Category Input Form */}
        <form className="mcm-add-form" onSubmit={handleAddCategory}>
          <input
            type="text"
            className="mcm-input"
            placeholder="New category name (e.g., Monitors)..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <button type="submit" className="mcm-btn-add">
            + Add
          </button>
        </form>

        {error && <p className="mcm-error">{error}</p>}

        {/* Category List */}
        <div className="mcm-list">
          {categories.map((cat) => {
            const count = getUsageCount(cat);
            return (
              <div key={cat} className="mcm-item">
                <div className="mcm-item-info">
                  <span className="mcm-item-name">{cat}</span>
                  <span className="mcm-item-badge">
                    {count} {count === 1 ? 'product' : 'products'}
                  </span>
                </div>

                <button
                  type="button"
                  className="mcm-btn-delete"
                  title={`Remove ${cat}`}
                  onClick={() => handleDeleteCategory(cat)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>

        <div className="mcm-footer">
          <button type="button" className="mcm-btn-done" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModifyCategoriesModal;