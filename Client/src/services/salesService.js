const DONUT_PALETTE = [
  '#f2526e',
  '#f39c38',
  '#2e7d32',
  '#3b82f6',
  '#8b5cf6',
  '#14b8a6',
  '#eab308',
  '#ec4899',
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Extracts unique categories across products and stock logs
 */
export function getUniqueCategories(products = [], stockLogs = []) {
  const set = new Set();
  products.forEach((p) => {
    if (p.category?.trim()) set.add(p.category.trim());
  });
  stockLogs.forEach((l) => {
    if (l.category?.trim()) set.add(l.category.trim());
  });

  const sorted = Array.from(set).sort((a, b) => a.localeCompare(b));
  return ['All Categories', ...sorted];
}

/**
 * Filters logs by selected timeframe ('Weekly' = 7d, 'Monthly' = 6m, 'Yearly' = 6y)
 */
export function filterLogsByTimeframe(logs = [], timeframe = 'Monthly') {
  const now = new Date();
  let cutoff;

  if (timeframe === 'Weekly') {
    cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  } else if (timeframe === 'Yearly') {
    cutoff = new Date(now.getFullYear() - 5, 0, 1);
  } else {
    // Monthly: last 6 months including current month
    cutoff = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  }

  return logs.filter((log) => {
    if (!log.createdAt) return false;
    return new Date(log.createdAt) >= cutoff;
  });
}

/**
 * Builds per-product performance rows combining catalog products & stockLogs
 */
export function buildProductSalesRecords(products = [], stockLogs = []) {
  const statsByKey = new Map();

  stockLogs.forEach((log) => {
    const key = String(log.productId || log.productSku || log.productName);
    if (!statsByKey.has(key)) {
      statsByKey.set(key, {
        sold: 0,
        restocked: 0,
        revenue: 0,
        profit: 0,
        fallbackSku: log.productSku || '—',
        fallbackName: log.productName || 'Unknown Product',
        fallbackCategory: log.category || 'Uncategorized',
      });
    }

    const entry = statsByKey.get(key);
    const absQty = Math.abs(Number(log.qtyChanged) || 0);

    if (log.movement === 'Sale') {
      entry.sold += absQty;
      entry.revenue += Number(log.totalValue) || 0;
      entry.profit += Number(log.profit) || 0;
    } else if (log.movement === 'Restock') {
      entry.restocked += absQty;
    }
  });

  const seenKeys = new Set();
  const rows = products.map((prod) => {
    const key = String(prod._id);
    seenKeys.add(key);
    const agg = statsByKey.get(key) || {
      sold: 0,
      restocked: 0,
      revenue: 0,
      profit: 0,
    };

    const qty = Number(prod.quantity) || 0;
    const min = Number(prod.minPoint) || 0;
    const status = qty === 0 ? 'Out' : qty <= min ? 'Low' : 'Healthy';

    return {
      _id: prod._id,
      id: prod.sku,
      name: prod.name,
      category: prod.category,
      sold: agg.sold,
      restocked: agg.restocked,
      revenue: agg.revenue,
      profit: agg.profit,
      onHand: qty,
      status,
    };
  });

  // Include deleted products that still have historical logs
  statsByKey.forEach((agg, key) => {
    if (seenKeys.has(key)) return;
    rows.push({
      _id: key,
      id: agg.fallbackSku,
      name: agg.fallbackName,
      category: agg.fallbackCategory,
      sold: agg.sold,
      restocked: agg.restocked,
      revenue: agg.revenue,
      profit: agg.profit,
      onHand: 0,
      status: 'Out',
    });
  });

  return rows.sort((a, b) => b.revenue - a.revenue || b.sold - a.sold);
}

export function filterSalesRecords(records, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All Categories') {
    return records;
  }
  return records.filter((item) => item.category === selectedCategory);
}

/**
 * Computes Revenue, Gross Profit, and Items Sold KPIs from filtered sale logs
 */
export function computeSalesKpis(stockLogs = [], selectedCategory = 'All Categories') {
  return stockLogs.reduce(
    (acc, log) => {
      if (log.movement !== 'Sale') return acc;
      if (
        selectedCategory &&
        selectedCategory !== 'All Categories' &&
        log.category !== selectedCategory
      ) {
        return acc;
      }

      acc.revenue += Number(log.totalValue) || 0;
      acc.grossProfit += Number(log.profit) || 0;
      acc.itemsSold += Math.abs(Number(log.qtyChanged) || 0);
      return acc;
    },
    { revenue: 0, grossProfit: 0, itemsSold: 0 }
  );
}

/**
 * Builds time-bucketed Revenue & Profit series for Weekly / Monthly / Yearly
 */
export function buildSalesTrendSeries(
  stockLogs = [],
  timeframe = 'Monthly',
  selectedCategory = 'All Categories'
) {
  const now = new Date();
  const buckets = [];

  if (timeframe === 'Weekly') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      buckets.push({
        key,
        label: DAY_SHORT[d.getDay()],
        revenue: 0,
        profit: 0,
      });
    }
  } else if (timeframe === 'Yearly') {
    for (let i = 5; i >= 0; i--) {
      const year = now.getFullYear() - i;
      buckets.push({
        key: `${year}`,
        label: `${year}`,
        revenue: 0,
        profit: 0,
      });
    }
  } else {
    // Monthly: last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({
        key,
        label: MONTH_SHORT[d.getMonth()],
        revenue: 0,
        profit: 0,
      });
    }
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  stockLogs.forEach((log) => {
    if (log.movement !== 'Sale' || !log.createdAt) return;
    if (
      selectedCategory &&
      selectedCategory !== 'All Categories' &&
      log.category !== selectedCategory
    ) {
      return;
    }

    const d = new Date(log.createdAt);
    const key =
      timeframe === 'Weekly'
        ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
        : timeframe === 'Yearly'
        ? `${d.getFullYear()}`
        : `${d.getFullYear()}-${d.getMonth()}`;

    const target = bucketMap.get(key);
    if (target) {
      target.revenue += Number(log.totalValue) || 0;
      target.profit += Number(log.profit) || 0;
    }
  });

  return buckets;
}

/**
 * Builds category breakdown list with colors for the Donut Chart
 */
export function buildCategoryBreakdown(products = [], stockLogs = []) {
  const countsByCategory = new Map();

  products.forEach((p) => {
    if (p.category?.trim()) {
      countsByCategory.set(p.category.trim(), 0);
    }
  });

  stockLogs.forEach((log) => {
    if (log.movement !== 'Sale') return;
    const cat = (log.category || 'Uncategorized').trim();
    const prev = countsByCategory.get(cat) || 0;
    countsByCategory.set(cat, prev + Math.abs(Number(log.qtyChanged) || 0));
  });

  return Array.from(countsByCategory.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, soldCount], idx) => ({
      name,
      soldCount,
      color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
    }));
}

export function formatPesoPlain(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function exportSalesTableCsv(records) {
  const headers = ['ID,Product,Category,Sold,Restocked,Revenue,Profit,On-Hand,Status'];
  const rows = records.map(
    (r) =>
      `"${r.id}","${r.name}","${r.category}",${r.sold},${r.restocked},${r.revenue.toFixed(
        2
      )},${r.profit.toFixed(2)},${r.onHand},"${r.status}"`
  );
  const csvContent = [headers, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'shelfly_sales_trends.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Computes clean rounded Y-axis ticks based on max revenue/profit value
 */
export function computeDynamicYTicks(series = [], tickCount = 6) {
  const peak = series.reduce(
    (max, item) => Math.max(max, Number(item.revenue) || 0, Number(item.profit) || 0),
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
 * Generates smooth cubic Bezier SVG curve for Revenue vs Profit using dynamic Y scale
 */
export function buildSalesLineGeometry(
  series,
  key,
  maxVal = 5000,
  width = 560,
  height = 220
) {
  const minVal = 0;
  const safeMax = Math.max(maxVal, 1);
  const padLeft = 52;
  const padRight = 22;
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
 * Calculates SVG stroke-dasharray segments for the Donut Chart
 */
export function buildDonutSegments(categoryList, radius = 64) {
  const circumference = 2 * Math.PI * radius;
  const total = categoryList.reduce((sum, c) => sum + c.soldCount, 0);

  if (total === 0) return [];

  let cumulativePercent = 0;
  return categoryList
    .filter((c) => c.soldCount > 0)
    .map((cat) => {
      const percent = cat.soldCount / total;
      const strokeDasharray = `${percent * circumference} ${circumference}`;
      const strokeDashoffset = -cumulativePercent * circumference;
      cumulativePercent += percent;

      return {
        ...cat,
        strokeDasharray,
        strokeDashoffset,
      };
    });
}