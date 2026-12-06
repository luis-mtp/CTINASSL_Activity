import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  getDateRangeOptions,
  normalizeActivityLog,
  filterActivityLogs,
  computeActivityKpis,
  formatPesoSimple,
  exportActivityToCsv,
} from '../../../services/activityService';
import '../../styles/activity.css';

const MOVEMENT_TABS = ['All', 'Sales (-)', 'Restocks (+)'];

function StockActivity() {
  const { stockLogs = [], isLoadingData } = useOutletContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [movementFilter, setMovementFilter] = useState('All');

  const dateRanges = getDateRangeOptions();
  const normalizedLogs = stockLogs.map(normalizeActivityLog);
  const kpis = computeActivityKpis(normalizedLogs);
  const filteredLogs = filterActivityLogs(
    normalizedLogs,
    searchQuery,
    dateRange,
    movementFilter
  );

  return (
    <div className="act-container">
      {/* TOP FILTER & EXPORT TOOLBAR */}
      <div className="act-toolbar-card">
        <div className="act-toolbar-left">
          {/* Search Bar */}
          <div className="act-search-wrap">
            <svg
              className="act-search-icon"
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
              className="act-search-input"
              placeholder="Search a Product or Log ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Date Range Dropdown */}
          <div className="act-select-wrap">
            <select
              className="act-date-select"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Filter by date range"
            >
              {dateRanges.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
            <svg
              className="act-select-chevron"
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

          {/* Movement Segmented Control */}
          <div className="act-movement-tabs">
            {MOVEMENT_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`act-tab-btn ${movementFilter === tab ? 'active' : ''}`}
                onClick={() => setMovementFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="act-btn-export"
          onClick={() => exportActivityToCsv(filteredLogs)}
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
          <span>Export Table to CSV</span>
        </button>
      </div>

      {/* KPI SUMMARY ROW */}
      <div className="act-kpi-grid">
        <div className="act-kpi-card">
          <span className="act-kpi-title">Total Movement</span>
          <span className="act-kpi-value">{kpis.totalMovement}</span>
          <span className="act-kpi-sub">
            {kpis.salesCount} Sold / {kpis.restocksCount} Restocks
          </span>
        </div>

        <div className="act-kpi-card">
          <span className="act-kpi-title">Sales</span>
          <span className="act-kpi-value">{kpis.salesCount}</span>
          <span className="act-kpi-sub">
            {formatPesoSimple(kpis.totalSoldValue)} Total Sold
          </span>
        </div>

        <div className="act-kpi-card">
          <span className="act-kpi-title">Restocks</span>
          <span className="act-kpi-value">{kpis.restocksCount}</span>
          <span className="act-kpi-sub">
            {formatPesoSimple(kpis.totalBoughtValue)} Total Bought
          </span>
        </div>
      </div>

      {/* STOCK ACTIVITY LOG TABLE */}
      <div className="act-table-card">
        <table className="act-table">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Log ID</th>
              <th>Product &amp; ID</th>
              <th>Movement</th>
              <th>Qty. Changed</th>
              <th>Impact</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingData ? (
              <tr>
                <td colSpan="7" className="act-empty-row">
                  Loading stock activity...
                </td>
              </tr>
            ) : filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="7" className="act-empty-row">
                  No stock activity logs found.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const isSale = log.movement === 'Sale';
                const formattedDelta =
                  log.qtyChanged > 0 ? `+${log.qtyChanged}` : `${log.qtyChanged}`;

                return (
                  <tr key={log._id}>
                    <td className="act-date-cell">{log.dateTime}</td>
                    <td className="act-logid-cell">{log.id}</td>
                    <td>
                      <div className="act-prod-name">{log.productName}</div>
                      <div className="act-prod-bin">
                        {log.productSku ? `${log.productSku} • ` : ''}
                        {log.binLocation}
                      </div>
                    </td>
                    <td>
                      <span className={`act-move-text ${isSale ? 'sale' : 'restock'}`}>
                        {log.movement}
                      </span>
                    </td>
                    <td>
                      <span className={`act-qty-text ${isSale ? 'sale' : 'restock'}`}>
                        {formattedDelta}
                      </span>
                    </td>
                    <td className="act-impact-cell">
                      <span>{log.prevQty}</span>
                      <span className="act-chevron">&gt;</span>
                      <span>{log.nextQty}</span>
                    </td>
                    <td className="act-val-cell">{formatPesoSimple(log.value)}</td>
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

export default StockActivity;