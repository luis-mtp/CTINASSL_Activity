import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getDashboardSnapshot,
  getChartSeriesByPeriod,
  formatPHP,
  restockQueueItem,
  recalculateStockStats,
  exportCategoryCsv,
  buildSmoothChartGeometry,
} from '../../../services/dashboardService';
import '../../styles/dashboard.css';

const Y_TICKS = [180000, 160000, 140000, 120000, 100000, 80000, 60000, 40000, 20000];

function Dashboard() {
  const initial = getDashboardSnapshot();

  const [stats, setStats] = useState(initial.stats);
  const [lowStockQueue, setLowStockQueue] = useState(initial.lowStockQueue);
  const [topProducts] = useState(initial.topProducts);
  const [categorySales] = useState(initial.categorySales);
  const [chartPeriod, setChartPeriod] = useState('Monthly');

  const activeSeries = getChartSeriesByPeriod(chartPeriod);
  const salesGeo = buildSmoothChartGeometry(activeSeries, 'sales');
  const profitGeo = buildSmoothChartGeometry(activeSeries, 'profit');

  const handleRestock = (itemId) => {
    const updatedQueue = restockQueueItem(lowStockQueue, itemId, 10);
    setLowStockQueue(updatedQueue);
    setStats(recalculateStockStats(stats, updatedQueue));
  };

  return (
    <div className="dashboard-container">
      {/* ROW 1: 4 KPI STAT CARDS */}
      <div className="kpi-grid">
        <div className="dash-card kpi-card">
          <span className="kpi-title">Total Products</span>
          <span className="kpi-value text-dark">{stats.totalProducts}</span>
        </div>

        <div className="dash-card kpi-card">
          <span className="kpi-title">Orders</span>
          <span className="kpi-value text-dark">{stats.orders}</span>
        </div>

        <div className="dash-card kpi-card">
          <span className="kpi-title">Low Stock</span>
          <span className="kpi-value text-amber">{stats.lowStock}</span>
        </div>

        <div className="dash-card kpi-card">
          <span className="kpi-title">Out of Stock</span>
          <span className="kpi-value text-crimson">{stats.outOfStock}</span>
        </div>
      </div>

      {/* ROW 2: SALES VS PROFIT CHART + LOW-STOCK QUEUE */}
      <div className="middle-grid">
        <div className="dash-card chart-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Sales vs Profit</h2>
              <p className="card-subtitle">
                Comparison of outgoing revenue against incoming restock.
              </p>
            </div>

            <div className="period-toggle">
              {['Weekly', 'Monthly', 'Yearly'].map((period) => (
                <button
                  key={period}
                  type="button"
                  className={`period-btn ${chartPeriod === period ? 'active' : ''}`}
                  onClick={() => setChartPeriod(period)}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-box sales"></span> Sales
            </span>
            <span className="legend-item">
              <span className="legend-box profit"></span> profit
            </span>
          </div>

          <div className="chart-svg-wrapper">
            <svg viewBox="0 0 560 215" className="line-chart-svg">
              {/* Horizontal Grid Lines & Y-Axis Labels */}
              {Y_TICKS.map((tick, idx) => {
                const y = 14 + (idx / (Y_TICKS.length - 1)) * 168;
                return (
                  <g key={tick}>
                    <text x="44" y={y + 3} textAnchor="end" className="chart-axis-text">
                      {tick.toLocaleString()}
                    </text>
                    <line
                      x1="52"
                      y1={y}
                      x2="536"
                      y2={y}
                      className="chart-grid-line"
                    />
                  </g>
                );
              })}

              {/* Vertical Grid Lines & X-Axis Labels */}
              {salesGeo.points.map((pt) => (
                <g key={pt.label}>
                  <line
                    x1={pt.x}
                    y1="14"
                    x2={pt.x}
                    y2="182"
                    className="chart-grid-line"
                  />
                  <text
                    x={pt.x}
                    y="202"
                    textAnchor="middle"
                    className="chart-axis-text"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}

              {/* Smooth Lines */}
              <path d={salesGeo.pathD} fill="none" stroke="#e64565" strokeWidth="2.2" />
              <path d={profitGeo.pathD} fill="none" stroke="#f09235" strokeWidth="2.2" />

              {/* Data Dots */}
              {salesGeo.points.map((pt) => (
                <circle key={`s-${pt.label}`} cx={pt.x} cy={pt.y} r="3.5" fill="#e64565" />
              ))}
              {profitGeo.points.map((pt) => (
                <circle key={`p-${pt.label}`} cx={pt.x} cy={pt.y} r="3.5" fill="#f09235" />
              ))}
            </svg>
          </div>
        </div>

        {/* LOW-STOCK QUEUE */}
        <div className="dash-card queue-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Low-Stock Queue</h2>
              <p className="card-subtitle">Automated Stock Monitoring</p>
            </div>
            <Link to="/inventory" className="card-action-link">
              View All
            </Link>
          </div>

          <div className="queue-list">
            {lowStockQueue.map((item) => (
              <div key={item.id} className="queue-item">
                <div className="queue-item-info">
                  <div className="queue-item-top">
                    <span className="item-name">{item.name}</span>
                    <span
                      className={`status-tag ${
                        item.quantity === 0
                          ? 'status-out'
                          : item.quantity <= 5
                          ? 'status-low'
                          : 'status-ok'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="item-desc">{item.description}</p>
                  <p className="item-qty">{item.quantity} pcs</p>
                </div>

                <button
                  type="button"
                  className="btn-restock"
                  onClick={() => handleRestock(item.id)}
                >
                  Restock
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 3: TOP SELLING PRODUCTS + STOCK SOLD BY CATEGORY */}
      <div className="bottom-grid">
        <div className="dash-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Top Selling Products</h2>
              <p className="card-subtitle">Highest sold products based on sales</p>
            </div>
          </div>

          <div className="top-products-list">
            {topProducts.map((prod) => (
              <div key={prod.id} className="top-product-item">
                <div className="top-product-row">
                  <div>
                    <div className="item-name">{prod.name}</div>
                    <div className="item-desc">{prod.description}</div>
                  </div>
                  <div className="item-price">{formatPHP(prod.revenue)}</div>
                </div>

                <div className="progress-row">
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${prod.progressPercent}%` }}
                    ></div>
                  </div>
                  <span className="sold-count">{prod.soldCount} pieces</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Stock Sold by Category</h2>
              <p className="card-subtitle">Sales monitoring based on category</p>
            </div>
            <button
              type="button"
              className="card-action-btn"
              onClick={() => exportCategoryCsv(categorySales)}
            >
              Export CSV Report
            </button>
          </div>

          <table className="category-table">
            <thead>
              <tr>
                <th>Category</th>
                <th className="text-right">Products</th>
                <th className="text-right">Stock Value</th>
                <th className="text-right">Sold</th>
              </tr>
            </thead>
            <tbody>
              {categorySales.map((row) => (
                <tr key={row.id}>
                  <td>{row.category}</td>
                  <td className="text-right">{row.productsCount}</td>
                  <td className="text-right">{formatPHP(row.stockValue)}</td>
                  <td className="text-right">{row.sold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;