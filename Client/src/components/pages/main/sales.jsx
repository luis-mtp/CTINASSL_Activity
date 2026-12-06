import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  getUniqueCategories,
  filterLogsByTimeframe,
  buildProductSalesRecords,
  filterSalesRecords,
  computeSalesKpis,
  buildSalesTrendSeries,
  buildCategoryBreakdown,
  computeDynamicYTicks,
  formatPesoPlain,
  exportSalesTableCsv,
  buildSalesLineGeometry,
  buildDonutSegments,
} from '../../../services/salesService';
import '../../styles/sales.css';

function Sales() {
  const { products = [], stockLogs = [], isLoadingData } = useOutletContext();

  const [timeframe, setTimeframe] = useState('Monthly');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  const categories = getUniqueCategories(products, stockLogs);
  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All Categories';

  const periodLogs = filterLogsByTimeframe(stockLogs, timeframe);
  const kpis = computeSalesKpis(periodLogs, activeCategory);

  const allRecords = buildProductSalesRecords(products, periodLogs);
  const filteredRecords = filterSalesRecords(allRecords, activeCategory);

  const trendSeries = buildSalesTrendSeries(stockLogs, timeframe, activeCategory);
  const yTicks = computeDynamicYTicks(trendSeries, 6);
  const maxTick = yTicks[0] || 5000;

  const revenueGeo = buildSalesLineGeometry(trendSeries, 'revenue', maxTick);
  const profitGeo = buildSalesLineGeometry(trendSeries, 'profit', maxTick);

  const categoryBreakdown = buildCategoryBreakdown(products, periodLogs);
  const donutSegments = buildDonutSegments(categoryBreakdown, 64);

  return (
    <div className="sales-page-container">
      {/* TOP FILTER & EXPORT TOOLBAR */}
      <div className="sales-card sales-toolbar">
        <div className="sales-toolbar-left">
          <div className="sales-period-toggle">
            {['Weekly', 'Monthly', 'Yearly'].map((period) => (
              <button
                key={period}
                type="button"
                className={`sales-period-btn ${timeframe === period ? 'active' : ''}`}
                onClick={() => setTimeframe(period)}
              >
                {period}
              </button>
            ))}
          </div>

          <div className="sales-select-wrapper">
            <select
              className="sales-category-select"
              value={activeCategory}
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
              className="sales-select-arrow"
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
        </div>

        <button
          type="button"
          className="btn-export-csv"
          onClick={() => exportSalesTableCsv(filteredRecords)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Export Table to CSV</span>
        </button>
      </div>

      {/* KPI SUMMARY ROW */}
      <div className="sales-kpi-grid">
        <div className="sales-card sales-kpi-card">
          <span className="sales-kpi-title">Revenue</span>
          <span className="sales-kpi-value text-dark">
            {formatPesoPlain(kpis.revenue)}
          </span>
        </div>

        <div className="sales-card sales-kpi-card">
          <span className="sales-kpi-title">Gross Profit</span>
          <span className="sales-kpi-value text-green">
            {formatPesoPlain(kpis.grossProfit)}
          </span>
        </div>

        <div className="sales-card sales-kpi-card">
          <span className="sales-kpi-title">Items Sold</span>
          <span className="sales-kpi-value text-dark">{kpis.itemsSold}</span>
        </div>
      </div>

      {/* CHARTS ROW: SALES REVENUE TREND + SALES BY CATEGORY DONUT */}
      <div className="sales-charts-grid">
        <div className="sales-card">
          <div className="sales-card-header">
            <h2 className="sales-card-title">Sales Revenue Trend</h2>
            <p className="sales-card-subtitle">
              Tracking gross sales income over the selected timeframe
            </p>
          </div>

          <div className="sales-chart-legend">
            <span className="sales-legend-item">
              <span className="legend-swatch swatch-rev"></span> Revenue
            </span>
            <span className="sales-legend-item">
              <span className="legend-swatch swatch-prof"></span> Profit
            </span>
          </div>

          <svg viewBox="0 0 560 225" className="sales-line-svg">
            {yTicks.map((tick, idx) => {
              const y = 14 + (idx / (yTicks.length - 1)) * 178;
              return (
                <g key={tick}>
                  <text x="44" y={y + 3} textAnchor="end" className="sales-axis-label">
                    {tick.toLocaleString()}
                  </text>
                  <line x1="52" y1={y} x2="538" y2={y} className="sales-grid-line" />
                </g>
              );
            })}

            {revenueGeo.points.map((pt) => (
              <g key={pt.label}>
                <line x1={pt.x} y1="14" x2={pt.x} y2="192" className="sales-grid-line" />
                <text x={pt.x} y="210" textAnchor="middle" className="sales-axis-label">
                  {pt.label}
                </text>
              </g>
            ))}

            <path d={revenueGeo.pathD} fill="none" stroke="#f2526e" strokeWidth="2.2" />
            <path d={profitGeo.pathD} fill="none" stroke="#f39c38" strokeWidth="2.2" />

            {revenueGeo.points.map((pt) => (
              <circle key={`r-${pt.label}`} cx={pt.x} cy={pt.y} r="3.5" fill="#f2526e" />
            ))}
            {profitGeo.points.map((pt) => (
              <circle key={`p-${pt.label}`} cx={pt.x} cy={pt.y} r="3.5" fill="#f39c38" />
            ))}
          </svg>
        </div>

        {/* DONUT CHART CARD */}
        <div className="sales-card">
          <div className="sales-card-header">
            <h2 className="sales-card-title">Sales by Category</h2>
            <p className="sales-card-subtitle">
              Proportion of total items sold per category
            </p>
          </div>

          <div className="donut-legend">
            {categoryBreakdown.length === 0 ? (
              <div className="donut-legend-row">
                <span className="td-muted">No categories available</span>
              </div>
            ) : (
              categoryBreakdown.map((cat) => (
                <div key={cat.name} className="donut-legend-row">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: cat.color }}
                  ></span>
                  <span>
                    {cat.name} ({cat.soldCount})
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="donut-svg-container">
            <svg width="190" height="190" viewBox="0 0 180 180">
              <circle
                cx="90"
                cy="90"
                r="64"
                fill="none"
                stroke="#f3f4f6"
                strokeWidth="36"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.name}
                  cx="90"
                  cy="90"
                  r="64"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="36"
                  strokeDasharray={seg.strokeDasharray}
                  strokeDashoffset={seg.strokeDashoffset}
                  transform="rotate(-90 90 90)"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* BOTTOM PRODUCT PERFORMANCE TABLE */}
      <div className="sales-card sales-table-card">
        <table className="sales-data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Sold</th>
              <th>Restocked</th>
              <th>Revenue</th>
              <th>Profit</th>
              <th>On-Hand</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingData ? (
              <tr>
                <td colSpan="8" className="td-muted" style={{ textAlign: 'center', padding: '28px' }}>
                  Loading sales analytics...
                </td>
              </tr>
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="8" className="td-muted" style={{ textAlign: 'center', padding: '28px' }}>
                  No sales or product records found for this filter.
                </td>
              </tr>
            ) : (
              filteredRecords.map((item) => {
                const statusClass =
                  item.status === 'Out'
                    ? 'status-out'
                    : item.status === 'Low'
                    ? 'status-low'
                    : 'status-healthy';

                return (
                  <tr key={item._id}>
                    <td className="td-bold">{item.id}</td>
                    <td>
                      <div className="td-bold">{item.name}</div>
                      <div className="td-sub">{item.category}</div>
                    </td>
                    <td className="td-bold">{item.sold}</td>
                    <td className="td-muted">{item.restocked}</td>
                    <td className="td-bold">{formatPesoPlain(item.revenue)}</td>
                    <td className="td-profit">{formatPesoPlain(item.profit)}</td>
                    <td className="td-muted">{item.onHand}</td>
                    <td>
                      <span className={`td-status ${statusClass}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Sales;