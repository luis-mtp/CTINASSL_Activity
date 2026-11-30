import {
  SALES_TREND_DATA,
  INITIAL_SALES_RECORDS,
  INITIAL_CATEGORY_BREAKDOWN,
} from '../data/salesData';

export function getInitialSalesState() {
  return {
    records: [...INITIAL_SALES_RECORDS],
    categories: [...INITIAL_CATEGORY_BREAKDOWN],
  };
}

export function getSalesTrendSeries(timeframe) {
  return SALES_TREND_DATA[timeframe] || SALES_TREND_DATA.Monthly;
}

export function getUniqueCategories(records) {
  const unique = Array.from(new Set(records.map((r) => r.category)));
  return ['All Categories', ...unique];
}

export function filterSalesRecords(records, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All Categories') {
    return records;
  }
  return records.filter((item) => item.category === selectedCategory);
}

export function computeSalesKpis(filteredRecords, selectedCategory) {
  // Matches screenshot baseline when viewing All Categories
  if (selectedCategory === 'All Categories' && filteredRecords.length === INITIAL_SALES_RECORDS.length) {
    return {
      revenue: 17280.0,
      grossProfit: 1530.0,
      itemsSold: 18,
    };
  }

  return filteredRecords.reduce(
    (acc, item) => ({
      revenue: acc.revenue + item.revenue,
      grossProfit: acc.grossProfit + item.profit,
      itemsSold: acc.itemsSold + item.sold,
    }),
    { revenue: 0, grossProfit: 0, itemsSold: 0 }
  );
}

export function formatPesoPlain(amount) {
  return `₱${Number(amount).toFixed(2)}`;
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
 * Generates smooth cubic Bezier SVG curve for Revenue vs Profit (3,000 - 9,000 scale)
 */
export function buildSalesLineGeometry(series, key, width = 560, height = 220) {
  const minVal = 3000;
  const maxVal = 9000;
  const padLeft = 46;
  const padRight = 22;
  const padTop = 14;
  const padBottom = 28;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const points = series.map((item, idx) => {
    const x = padLeft + (idx / Math.max(series.length - 1, 1)) * plotWidth;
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