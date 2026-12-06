import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import API_ENDPOINT from '../../config/config';
import {
  DEFAULT_CATEGORIES,
  getProductFilterCategories,
  getInventoryStatus,
  filterInventoryItems,
  formatCurrencyPHP,
  exportInventoryToCsv,
} from '../../../services/inventoryService';
import AddProductModal from '../../widgets/addProductModal';
import ModifyCategoriesModal from '../../widgets/modifyCategoriesModal';
import DeleteConfirmModal from '../../widgets/deleteConfirmModal';
import '../../styles/inventory.css';

const STATUS_TABS = ['All', 'Healthy', 'Low', 'Out'];

function Inventory() {
  const {
    userId,
    userCategories = DEFAULT_CATEGORIES,
    updateUserCategories,
    products = [],
    isLoadingData,
    refreshWorkspaceData,
    openQuickStockForProduct,
  } = useOutletContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  // Filter dropdown reflects only categories currently present in products
  const filterCategories = getProductFilterCategories(products);
  const activeCategoryFilter = filterCategories.includes(selectedCategory)
    ? selectedCategory
    : 'All Categories';

  const filteredItems = filterInventoryItems(
    products,
    searchQuery,
    activeCategoryFilter,
    statusFilter
  );

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (payload, productId = null) => {
    try {
      if (productId) {
        const res = await axios.put(
          `${API_ENDPOINT}/products/update/${productId}`,
          { userId, ...payload }
        );
        if (res.data.success) {
          await refreshWorkspaceData();
          return true;
        }
        alert(res.data.message);
        return false;
      } else {
        const res = await axios.post(`${API_ENDPOINT}/products/create`, {
          userId,
          ...payload,
        });
        if (res.data.success) {
          await refreshWorkspaceData();
          return true;
        }
        alert(res.data.message);
        return false;
      }
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Unable to save product.';
      alert(msg);
      return false;
    }
  };

  const handleConfirmDelete = async (item) => {
    try {
      const res = await axios.delete(
        `${API_ENDPOINT}/products/delete/${item._id}`,
        {
          params: { userId },
          data: { userId },
        }
      );
      if (res.data.success) {
        await refreshWorkspaceData();
      } else {
        alert(res.data.message);
      }
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Unable to delete product.';
      alert(msg);
    }
  };

  return (
    <div className="inv-container">
      {/* TOP FILTER & ACTION BAR */}
      <div className="inv-toolbar-card">
        <div className="inv-toolbar-left">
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

          {/* Category Filter + Modify Categories Button */}
          <div className="inv-category-group">
            <div className="inv-select-wrap">
              <select
                className="inv-category-select"
                value={activeCategoryFilter}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                {filterCategories.map((cat) => (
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

            <button
              type="button"
              className="inv-btn-cat-manage"
              title="Modify Categories"
              onClick={() => setIsCategoryModalOpen(true)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              <span>Categories</span>
            </button>
          </div>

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
            {filteredItems.length} of {products.length} Products
          </span>
          <button
            type="button"
            className="inv-btn-add"
            onClick={handleOpenAddModal}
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
              <th className="inv-num-col">Cost</th>
              <th className="inv-num-col">Price</th>
              <th className="inv-num-col">Qty.</th>
              <th className="inv-num-col">Min.</th>
              <th>Status</th>
              <th className="inv-actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingData ? (
              <tr>
                <td colSpan="9" className="inv-empty-row">
                  Loading inventory catalog...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan="9" className="inv-empty-row">
                  No products found. Click &quot;+ Add Product&quot; to get started.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const status = getInventoryStatus(item.quantity, item.minPoint);
                const statusClass =
                  status === 'Out'
                    ? 'status-out'
                    : status === 'Low'
                    ? 'status-low'
                    : 'status-healthy';

                return (
                  <tr key={item._id} className="inv-row">
                    <td className="inv-id-cell" title={item.sku}>
                      {item.sku}
                    </td>
                    <td>
                      <div className="inv-prod-name">{item.name}</div>
                      <div className="inv-prod-bin">{item.binLocation}</div>
                    </td>
                    <td>
                      <span className="inv-cat-badge">{item.category}</span>
                    </td>
                    <td className="inv-bold inv-num-col">
                      {formatCurrencyPHP(item.unitCost)}
                    </td>
                    <td className="inv-bold inv-num-col">
                      {formatCurrencyPHP(item.unitPrice)}
                    </td>
                    <td className="inv-bold inv-num-col">
                      {item.quantity} <span className="inv-unit">{item.unitLabel}</span>
                    </td>
                    <td className="inv-muted inv-num-col">{item.minPoint}</td>
                    <td>
                      <span className={`inv-status-pill ${statusClass}`}>
                        {status}
                      </span>
                    </td>
                    <td className="inv-actions-col">
                      <div className="inv-actions">
                        <button
                          type="button"
                          className="inv-text-btn log"
                          onClick={() => openQuickStockForProduct(item._id)}
                        >
                          Log Stock
                        </button>

                        <button
                          type="button"
                          className="inv-text-btn edit"
                          onClick={() => handleOpenEditModal(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="inv-text-btn delete"
                          onClick={() => setProductToDelete(item)}
                        >
                          Delete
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

      {/* ADD / EDIT PRODUCT MODAL OVERLAY */}
      <AddProductModal
        key={`${isProductModalOpen}-${editingProduct?._id || 'new'}`}
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSaveProduct={handleSaveProduct}
        productToEdit={editingProduct}
        availableCategories={userCategories}
      />

      {/* MODIFY CATEGORIES MODAL OVERLAY */}
      <ModifyCategoriesModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={userCategories}
        products={products}
        onUpdateCategories={updateUserCategories}
      />

      {/* DELETE CONFIRMATION MODAL OVERLAY */}
      <DeleteConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        product={productToDelete}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}

export default Inventory;