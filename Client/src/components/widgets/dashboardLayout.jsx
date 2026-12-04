import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_ENDPOINT from '../config/config';
import Sidebar from './sidebar';
import QuickStockModal from './quickStockModal';
import { INITIAL_USER } from '../../data/dashboardData';
import {
  getInitialProducts,
  applyQuickStockCommit,
} from '../../services/dashboardService';
import '../styles/sidebar.css';

function DashboardLayout() {
  // ! Fetch User's ID and pass through different modules
  const navigate = useNavigate();
  const userId = localStorage.getItem('shelflyUserId');

  const [currentUser, setCurrentUser] = useState(INITIAL_USER);
  const [isQuickStockOpen, setIsQuickStockOpen] = useState(false);
  const [products, setProducts] = useState(getInitialProducts);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    let isMounted = true;

    const fetchUserById = async () => {
      try {
        const res = await axios.get(`${API_ENDPOINT}/users/${userId}`);
        if (isMounted && res.data.success) {
          setCurrentUser(res.data.user);
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
        if (error.response?.status === 404) {
          localStorage.removeItem('shelflyUserId');
          navigate('/login');
        }
      }
    };

    fetchUserById();
    return () => {
      isMounted = false;
    };
  }, [userId, navigate]);

  const handleCommitUpdate = (productId, movementType, quantityChanged) => {
    setProducts((prev) =>
      applyQuickStockCommit(prev, productId, movementType, quantityChanged)
    );
  };

  return (
    <div className="app-shell">
      {/* Pass user Id to sidebar */}
      <Sidebar user={currentUser} />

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

        {/* Share userId across Dashboard, Inventory, Sales, and StockActivity */}
        <main className="page-workspace">
          <Outlet context={{ userId, currentUser, products, setProducts }} />
        </main>
      </div>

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