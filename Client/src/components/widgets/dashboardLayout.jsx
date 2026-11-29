import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from './sidebar';
import QuickStockModal from './quickStockModal';
import {
  getInitialProducts,
  applyQuickStockCommit,
} from '../../services/dashboardService';
import '../styles/sidebar.css';

function DashboardLayout() {
  const [isQuickStockOpen, setIsQuickStockOpen] = useState(false);
  const [products, setProducts] = useState(getInitialProducts);

  const handleCommitUpdate = (productId, movementType, quantityChanged) => {
    setProducts((prev) =>
      applyQuickStockCommit(prev, productId, movementType, quantityChanged)
    );
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main-area">
        <header className="topbar">
          <Link to="/dashboard" className="topbar-logo">
            <span className="logo-green">SHELF</span>
            <span className="logo-dark">LY.</span>
          </Link>

          <button
            type="button"
            className="btn-quick-stock"
            onClick={() => setIsQuickStockOpen(true)}
          >
            Quick Stock Log
          </button>
        </header>

        <main className="page-workspace">
          <Outlet context={{ products, setProducts }} />
        </main>
      </div>

      {/* Full-Height Right Drawer Overlay */}
      <QuickStockModal
        isOpen={isQuickStockOpen}
        onClose={() => setIsQuickStockOpen(false)}
        products={products}
        onCommitUpdate={handleCommitUpdate}
      />
    </div>
  );
}

export default DashboardLayout;