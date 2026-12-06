import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/pages/home';
import Login from './components/pages/login';
import Signup from './components/pages/signup';
import DashboardLayout from './components/widgets/dashboardLayout';
import Dashboard from './components/pages/main/dashboard';
import Inventory from './components/pages/main/inventory';
import Sales from './components/pages/main/sales';
import StockActivity from './components/pages/main/activity';
import Account from './components/pages/main/account';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/stock-activity" element={<StockActivity />} />
        <Route path="/account" element={<Account />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;