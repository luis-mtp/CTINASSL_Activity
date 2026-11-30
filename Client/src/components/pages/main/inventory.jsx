import { useState } from 'react';
import {
  getInitialInventory,
  getCategoryOptions,
  getInventoryStatus,
  filterInventoryItems,
  formatCurrencyPHP,
  exportInventoryToCsv,
} from '../../../services/inventoryService';
import AddProductModal from '../../widgets/addProductModal';
import '../../styles/inventory.css';

const STATUS_TABS = ['All', 'Healthy', 'Low', 'Out'];

function Inventory() {
  const [items, setItems] = useState(getInitialInventory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const categories = ['All Categories', ...getCategoryOptions()];
  const filteredItems = filterInventoryItems(
    items,
    searchQuery,
    selectedCategory,
    statusFilter
  );

  const handleAddProduct = (newProduct) => {
    setItems((prev) => [...prev, newProduct]);
  };

  const handleDeleteProduct = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleQuickRestockOne = (productId) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  return (
    <div className="inv-container">
      {/* TOP FILTER & ACTION BAR */}
      <div className="inv-toolbar-card">
        <div className="inv-toolbar-left">
          {/* Search Input */}
          <div className="inv-search-wrap">
            <svg
              className="inv-search-icon"
              width="15"
              height="15"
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
              className="inv-search-input"
              placeholder="Search a Product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Dropdown */}
          <div className="inv-select-wrap">
            <select
              className="inv-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <svg
              className="inv-select-chevron"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {/* Status Segmented Tabs */}
          <div className="inv-status-tabs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`inv-tab-btn ${statusFilter === tab ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="inv-toolbar-right">
          <span className="inv-count-text">
            {filteredItems.length} of {items.length} Products
          </span>
          <button
            type="button"
            className="inv-btn-add"
            onClick={() => setIsAddModalOpen(true)}
          >
            + Add Product
          </button>
        </div>
      </div>

      {/* EXPORT CSV BUTTON ROW */}
      <div className="inv-export-row">
        <button
          type="button"
          className="inv-btn-export"
          onClick={() => exportInventoryToCsv(filteredItems)}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Export to CSV</span>
        </button>
      </div>

      {/* INVENTORY TABLE CARD */}
      <div className="inv-table-card">
        <table className="inv-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name &amp; Bin</th>
              <th>Category</th>
              <th>Cost</th>
              <th>Price</th>
              <th>Qty.</th>
              <th>Min.</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan="9" className="inv-empty-row">
                  No products match your current filters.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const status = getInventoryStatus(item.qty, item.minPoint);
                const statusClass =
                  status === 'Out'
                    ? 'status-out'
                    : status === 'Low'
                    ? 'status-low'
                    : 'status-healthy';

                return (
                  <tr key={item.id}>
                    <td className="inv-id-cell" title={item.id}>
                      {item.id}
                    </td>
                    <td>
                      <div className="inv-prod-name">{item.name}</div>
                      <div className="inv-prod-bin">{item.binLocation}</div>
                    </td>
                    <td className="inv-muted">{item.category}</td>
                    <td className="inv-bold">{formatCurrencyPHP(item.cost)}</td>
                    <td className="inv-bold">{formatCurrencyPHP(item.price)}</td>
                    <td className="inv-bold">{item.qty}</td>
                    <td className="inv-muted">{item.minPoint}</td>
                    <td>
                      <span className={`inv-status ${statusClass}`}>{status}</span>
                    </td>
                    <td>
                      <div className="inv-actions">
                        {/* View / Quick Log Icon */}
                        <button
                          type="button"
                          className="inv-action-btn neutral"
                          title="Product Details"
                          onClick={() => alert(`${item.name} (${item.id}) — ${item.qty} ${item.unitLabel}`)}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                        </button>

                        {/* Quick Increment / Edit Icon */}
                        <button
                          type="button"
                          className="inv-action-btn neutral"
                          title="Add +1 Stock"
                          onClick={() => handleQuickRestockOne(item.id)}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>

                        {/* Delete Icon */}
                        <button
                          type="button"
                          className="inv-action-btn danger"
                          title="Delete Product"
                          onClick={() => handleDeleteProduct(item.id)}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ADD PRODUCT MODAL OVERLAY */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreateProduct={handleAddProduct}
      />
    </div>
  );
}

export default Inventory;