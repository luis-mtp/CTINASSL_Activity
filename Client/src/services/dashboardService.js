const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatPHP(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Computes the 4 top KPI cards from live products & stockLogs
 */
export function computeDashboardStats(products = [], stockLogs = []) {
  const totalProducts = products.length;
  const outOfStock = products.filter((p) => Number(p.quantity) === 0).length;
  const lowStock = products.filter(
    (p) => Number(p.quantity) > 0 && Number(p.quantity) <= Number(p.minPoint ?? 5)
  ).length;
  const orders = stockLogs.filter((l) => l.movement === 'Sale').length;

  return {
    totalProducts,
    orders,
    lowStock,
    outOfStock,
  };
}

/**
 * Builds rolling Weekly / Monthly / Yearly Sales vs Profit series from Sale logs
 */
export function buildDashboardChartSeries(stockLogs = [], period = 'Monthly') {
  const now = new Date();
  const buckets = [];

  if (period === 'Weekly') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
        label: DAY_SHORT[d.getDay()],
        sales: 0,
        profit: 0,
      });
    }
  } else if (period === 'Yearly') {
    for (let i = 5; i >= 0; i--) {
      const year = now.getFullYear() - i;
      buckets.push({
        key: `${year}`,
        label: `${year}`,
        sales: 0,
        profit: 0,
      });
    }
  } else {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: MONTH_SHORT[d.getMonth()],
        sales: 0,
        profit: 0,
      });
    }
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  stockLogs.forEach((log) => {
    if (log.movement !== 'Sale' || !log.createdAt) return;
    const d = new Date(log.createdAt);
    const key =
      period === 'Weekly'
        ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
        : period === 'Yearly'
        ? `${d.getFullYear()}`
        : `${d.getFullYear()}-${d.getMonth()}`;

    const target = bucketMap.get(key);
    if (target) {
      target.sales += Number(log.totalValue) || 0;
      target.profit += Number(log.profit) || 0;
    }
  });

  return buckets;
}

/**
 * Computes clean rounded Y-axis ticks for the Sales vs Profit line chart
 */
export function computeDashboardYTicks(series = [], tickCount = 6) {
  const peak = series.reduce(
    (max, item) => Math.max(max, Number(item.sales) || 0, Number(item.profit) || 0),
    0
  );

  if (peak <= 0) {
    return [5000, 4000, 3000, 2000, 1000, 0];
  }

  const intervals = tickCount - 1;
  const rawStep = peak / intervals;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceNormalized = 1;
  if (normalized > 5) niceNormalized = 10;
  else if (normalized > 2) niceNormalized = 5;
  else if (normalized > 1) niceNormalized = 2;

  const step = niceNormalized * magnitude;
  const ticks = [];
  for (let i = intervals; i >= 0; i--) {
    ticks.push(Math.round(i * step));
  }
  return ticks;
}

/**
 * Generates smooth cubic Bezier SVG path & points for the Sales vs Profit chart
 */
export function buildSmoothChartGeometry(
  series,
  key,
  maxVal = 5000,
  width = 560,
  height = 210
) {
  const minVal = 0;
  const safeMax = Math.max(maxVal, 1);
  const padLeft = 52;
  const padRight = 24;
  const padTop = 14;
  const padBottom = 28;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const points = series.map((item, idx) => {
    const x = padLeft + (idx / Math.max(series.length - 1, 1)) * plotWidth;
    const clamped = Math.min(Math.max(Number(item[key]) || 0, minVal), safeMax);
    const ratio = (clamped - minVal) / (safeMax - minVal);
    const y = padTop + plotHeight - ratio * plotHeight;
    return { x, y, label: item.label, value: Number(item[key]) || 0 };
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

/**
 * Builds Low-Stock Queue sorted by Out of Stock first, then lowest quantity
 */
export function buildLowStockQueue(products = []) {
  return products
    .filter((p) => Number(p.quantity) <= Number(p.minPoint ?? 5))
    .sort((a, b) => Number(a.quantity) - Number(b.quantity))
    .map((p) => ({
      _id: p._id,
      name: p.name,
      status: Number(p.quantity) === 0 ? 'Out of Stock' : 'Low Stock',
      description: `${p.sku} • ${p.binLocation}`,
      quantity: Number(p.quantity) || 0,
      unitLabel: p.unitLabel || 'pcs',
    }));
}

/**
 * Ranks top selling products by total units sold & revenue from Sale logs
 */
export function buildTopSellingProducts(products = [], stockLogs = [], limit = 4) {
  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const salesMap = new Map();

  stockLogs.forEach((log) => {
    if (log.movement !== 'Sale') return;
    const key = String(log.productId || log.productSku || log.productName);
    const prod = productMap.get(key);

    if (!salesMap.has(key)) {
      salesMap.set(key, {
        id: key,
        name: prod?.name || log.productName || 'Unknown Product',
        description: prod
          ? `${prod.sku} • ${prod.category}`
          : `${log.productSku || '—'} • ${log.category || 'Uncategorized'}`,
        revenue: 0,
        soldCount: 0,
      });
    }

    const entry = salesMap.get(key);
    entry.revenue += Number(log.totalValue) || 0;
    entry.soldCount += Math.abs(Number(log.qtyChanged) || 0);
  });

  const ranked = Array.from(salesMap.values())
    .sort((a, b) => b.soldCount - a.soldCount || b.revenue - a.revenue)
    .slice(0, limit);

  const maxSold = ranked[0]?.soldCount || 1;

  return ranked.map((item) => ({
    ...item,
    progressPercent: Math.max(8, Math.round((item.soldCount / maxSold) * 100)),
  }));
}

/**
 * Aggregates Products count, Stock Value, and Units Sold per category
 */
export function buildCategorySalesSummary(products = [], stockLogs = []) {
  const categoryMap = new Map();

  products.forEach((prod) => {
    const cat = (prod.category || 'Uncategorized').trim();
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, {
        category: cat,
        productsCount: 0,
        stockValue: 0,
        sold: 0,
      });
    }
    const row = categoryMap.get(cat);
    row.productsCount += 1;
    row.stockValue += (Number(prod.quantity) || 0) * (Number(prod.unitPrice) || 0);
  });

  stockLogs.forEach((log) => {
    if (log.movement !== 'Sale') return;
    const cat = (log.category || 'Uncategorized').trim();
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, {
        category: cat,
        productsCount: 0,
        stockValue: 0,
        sold: 0,
      });
    }
    const row = categoryMap.get(cat);
    row.sold += Math.abs(Number(log.qtyChanged) || 0);
  });

  return Array.from(categoryMap.values()).sort(
    (a, b) => b.sold - a.sold || b.stockValue - a.stockValue
  );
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

export function filterQuickStockProducts(products, searchQuery, onlyLowStock) {
  const query = (searchQuery || '').trim().toLowerCase();

  return products.filter((item) => {
    const qty = Number(item.quantity ?? 0);
    const min = Number(item.minPoint ?? 5);
    const isLowOrOut = qty <= min;

    if (onlyLowStock && !isLowOrOut) {
      return false;
    }

    if (!query) return true;

    return (
      (item.sku && item.sku.toLowerCase().includes(query)) ||
      (item.name && item.name.toLowerCase().includes(query)) ||
      (item.category && item.category.toLowerCase().includes(query))
    );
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