import {
  INITIAL_STATS,
  INITIAL_CHART_DATA,
  INITIAL_LOW_STOCK_QUEUE,
  INITIAL_TOP_PRODUCTS,
  INITIAL_CATEGORY_SALES,
  INITIAL_PRODUCTS,
} from '../data/dashboardData';

export function getDashboardSnapshot() {
  return {
    stats: { ...INITIAL_STATS },
    lowStockQueue: [...INITIAL_LOW_STOCK_QUEUE],
    topProducts: [...INITIAL_TOP_PRODUCTS],
    categorySales: [...INITIAL_CATEGORY_SALES],
  };
}

export function getChartSeriesByPeriod(period) {
  return INITIAL_CHART_DATA[period] || INITIAL_CHART_DATA.Monthly;
}

export function formatPHP(amount) {
  return `₱${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function restockQueueItem(queueList, itemId, restockAmount = 10) {
  return queueList.map((item) => {
    if (item.id !== itemId) return item;
    const updatedQty = item.quantity + restockAmount;
    return {
      ...item,
      quantity: updatedQty,
      status: updatedQty > 5 ? 'In Stock' : 'Low Stock',
    };
  });
}

export function recalculateStockStats(baseStats, queueList) {
  const outOfStock = queueList.filter((item) => item.quantity === 0).length;
  const lowStock = queueList.filter(
    (item) => item.quantity > 0 && item.quantity <= 5
  ).length;

  return {
    ...baseStats,
    lowStock,
    outOfStock,
  };
}

export function exportCategoryCsv(categoryRows) {
  const headers = ['Category,Products,Stock Value,Sold'];
  const rows = categoryRows.map(
    (r) => `"${r.category}",${r.productsCount},${r.stockValue.toFixed(2)},${r.sold}`
  );
  const csvString = [headers, ...rows].join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'shelfly_category_report.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates smooth cubic Bezier SVG path & points for the Sales vs Profit chart
 */
export function buildSmoothChartGeometry(series, key, width = 560, height = 210) {
  const minVal = 20000;
  const maxVal = 180000;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 14;
  const padBottom = 28;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const points = series.map((item, idx) => {
    const x =
      padLeft + (idx / Math.max(series.length - 1, 1)) * plotWidth;
    const clamped = Math.min(Math.max(item[key], minVal), maxVal);
    const ratio = (clamped - minVal) / (maxVal - minVal);
    const y = padTop + plotHeight - ratio * plotHeight;
    return { x, y, label: item.label, value: item[key] };
  });

  if (points.length === 0) return { pathD: '', points: [] };

  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const ctrlX = (curr.x + next.x) / 2;
    pathD += ` C ${ctrlX} ${curr.y}, ${ctrlX} ${next.y}, ${next.x} ${next.y}`;
  }

  return { pathD, points };
}

// Quick Stock Log Methods
export function getInitialProducts() {
  return [...INITIAL_PRODUCTS];
}

export function getStockStatusLabel(quantity) {
  if (quantity === 0) return 'No Stock';
  if (quantity <= 5) return 'Low Stock';
  return 'In Stock';
}

export function filterQuickStockProducts(products, searchQuery, onlyLowStock) {
  const query = searchQuery.trim().toLowerCase();

  return products.filter((item) => {
    const matchesLowStock = !onlyLowStock || item.quantity <= 5;
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.sku.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesLowStock && matchesQuery;
  });
}

export function calculateStockImpact(currentQty, movementType, changeAmount, unitPrice) {
  const delta = Math.max(0, Number(changeAmount) || 0);
  const projectedQty =
    movementType === 'Sale'
      ? Math.max(0, currentQty - delta)
      : currentQty + delta;

  const actualDelta =
    movementType === 'Sale' ? currentQty - projectedQty : delta;

  const totalCost = actualDelta * unitPrice;

  return {
    projectedQty,
    totalCost,
  };
}

export function applyQuickStockCommit(products, productId, movementType, changeAmount) {
  const delta = Math.max(0, Number(changeAmount) || 0);

  return products.map((item) => {
    if (item.id !== productId) return item;
    const nextQty =
      movementType === 'Sale'
        ? Math.max(0, item.quantity - delta)
        : item.quantity + delta;

    return {
      ...item,
      quantity: nextQty,
    };
  });
}