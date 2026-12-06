import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_ENDPOINT from '../config/config';
import Sidebar from './sidebar';
import QuickStockModal from './quickStockModal';
import { DEFAULT_CATEGORIES } from '../../services/inventoryService';
import '../styles/sidebar.css';

function DashboardLayout() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('shelflyUserId');

  const [currentUser, setCurrentUser] = useState({
    name: 'Loading...',
    email: '',
  });
  const [isQuickStockOpen, setIsQuickStockOpen] = useState(false);
  const [preselectedProductId, setPreselectedProductId] = useState(null);
  const [products, setProducts] = useState([]);
  const [stockLogs, setStockLogs] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const userCategories =
    currentUser?.categories?.length > 0
      ? currentUser.categories
      : DEFAULT_CATEGORIES;

  const updateUserCategories = async (updatedCategories) => {
    try {
      const res = await axios.put(
        `${API_ENDPOINT}/users/${userId}/categories`,
        { categories: updatedCategories }
      );
      if (res.data.success) {
        setCurrentUser((prev) => ({
          ...prev,
          categories: res.data.categories,
        }));
        return true;
      }
      alert(res.data.message);
      return false;
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Unable to update categories.';
      alert(msg);
      return false;
    }
  };

  const openQuickStockForProduct = (productId = null) => {
    setPreselectedProductId(productId);
    setIsQuickStockOpen(true);
  };

  const closeQuickStock = () => {
    setIsQuickStockOpen(false);
    setPreselectedProductId(null);
  };

  const refreshWorkspaceData = useCallback(async () => {
    if (!userId) return;
    try {
      const [productsRes, logsRes] = await Promise.all([
        axios.get(`${API_ENDPOINT}/products/user/${userId}`),
        axios.get(`${API_ENDPOINT}/stock/logs/${userId}`),
      ]);

      if (productsRes.data.success) {
        setProducts(productsRes.data.products);
      }
      if (logsRes.data.success) {
        setStockLogs(logsRes.data.logs);
      }
    } catch (error) {
      console.error('Error syncing workspace data:', error);
    } finally {
      setIsLoadingData(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    const fetchUserAndData = async () => {
      try {
        const userRes = await axios.get(`${API_ENDPOINT}/users/${userId}`);
        if (userRes.data.success) {
          setCurrentUser(userRes.data.user);
        }
        await refreshWorkspaceData();
      } catch (error) {
        console.error('Failed to load user session:', error);
        if (error.response?.status === 404) {
          localStorage.removeItem('shelflyUserId');
          navigate('/login');
        }
      }
    };

    fetchUserAndData();
  }, [userId, navigate, refreshWorkspaceData]);

  const handleCommitUpdate = async (productId, movementType, quantityChanged) => {
    try {
      const res = await axios.post(`${API_ENDPOINT}/stock/log`, {
        userId,
        productId,
        movement: movementType,
        quantityChanged,
      });

      if (res.data.success) {
        await refreshWorkspaceData();
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Unable to log stock movement.';
      alert(msg);
      return { success: false, message: msg };
    }
  };

  return (
    <div className="app-shell">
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
            onClick={() => openQuickStockForProduct(null)}
          >
            Quick Stock Log
          </button>
        </header>

        <main className="page-workspace">
          <Outlet
            context={{
              userId,
              currentUser,
              setCurrentUser,
              userCategories,
              updateUserCategories,
              products,
              stockLogs,
              isLoadingData,
              refreshWorkspaceData,
              openQuickStockForProduct,
            }}
          />
        </main>
      </div>

      {/* Full-Height Right Drawer Overlay */}
      <QuickStockModal
        key={`${isQuickStockOpen}-${preselectedProductId || 'default'}`}
        isOpen={isQuickStockOpen}
        onClose={closeQuickStock}
        products={products}
        initialSelectedId={preselectedProductId}
        onCommitUpdate={handleCommitUpdate}
      />
    </div>
  );
}

export default DashboardLayout;