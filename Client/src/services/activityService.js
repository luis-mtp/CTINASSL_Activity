export const ACTIVITY_DATE_RANGES = [
  'Last 7 Days',
  'Last 30 Days',
  'Last 90 Days',
  'All Time',
];

export function getDateRangeOptions() {
  return [...ACTIVITY_DATE_RANGES];
}

/**
 * Formats ISO createdAt timestamp into "YYYY/MM/DD-HH:mm"
 */
export function formatLogTimestamp(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}/${month}/${day}-${hours}:${minutes}`;
}

/**
 * Normalizes a MongoDB StockLog document for the Stock Activity table
 */
export function normalizeActivityLog(dbLog) {
  const createdTime = dbLog.createdAt ? new Date(dbLog.createdAt).getTime() : Date.now();
  const diffDays = Math.floor((Date.now() - createdTime) / (1000 * 60 * 60 * 24));

  return {
    _id: dbLog._id,
    id: dbLog.logCode, // e.g., SAL-0001 or RST-0001
    dateTime: formatLogTimestamp(dbLog.createdAt),
    productSku: dbLog.productSku,
    productName: dbLog.productName,
    binLocation: dbLog.binLocation,
    movement: dbLog.movement,
    qtyChanged: dbLog.qtyChanged,
    prevQty: dbLog.prevQty,
    nextQty: dbLog.nextQty,
    value: dbLog.totalValue,
    daysAgo: Math.max(0, diffDays),
  };
}

export function filterActivityLogs(logs, searchQuery, dateRange, movementFilter) {
  const query = searchQuery.trim().toLowerCase();

  return logs.filter((log) => {
    const matchesSearch =
      !query ||
      log.id.toLowerCase().includes(query) ||
      log.productName.toLowerCase().includes(query) ||
      (log.productSku && log.productSku.toLowerCase().includes(query)) ||
      log.binLocation.toLowerCase().includes(query);

    const matchesMovement =
      movementFilter === 'All' ||
      (movementFilter === 'Sales (-)' && log.movement === 'Sale') ||
      (movementFilter === 'Restocks (+)' && log.movement === 'Restock');

    const matchesDate =
      dateRange === 'All Time' ||
      (dateRange === 'Last 7 Days' && log.daysAgo <= 7) ||
      (dateRange === 'Last 30 Days' && log.daysAgo <= 30) ||
      (dateRange === 'Last 90 Days' && log.daysAgo <= 90);

    return matchesSearch && matchesMovement && matchesDate;
  });
}

export function computeActivityKpis(logs) {
  return logs.reduce(
    (acc, log) => {
      const absQty = Math.abs(log.qtyChanged);
      if (log.movement === 'Sale') {
        acc.salesCount += absQty;
        acc.totalSoldValue += log.value;
      } else {
        acc.restocksCount += absQty;
        acc.totalBoughtValue += log.value;
      }
      acc.totalMovement = acc.salesCount + acc.restocksCount;
      return acc;
    },
    {
      totalMovement: 0,
      salesCount: 0,
      restocksCount: 0,
      totalSoldValue: 0,
      totalBoughtValue: 0,
    }
  );
}

export function formatPesoSimple(amount) {
  return `₱${Number(amount || 0).toFixed(2)}`;
}

export function exportActivityToCsv(logs) {
  const headers = [
    'Date & Time,Log ID,SKU,Product,Bin Location,Movement,Qty Changed,Previous Qty,New Qty,Value',
  ];
  const rows = logs.map(
    (l) =>
      `"${l.dateTime}","${l.id}","${l.productSku || ''}","${l.productName}","${
        l.binLocation
      }","${l.movement}",${l.qtyChanged},${l.prevQty},${l.nextQty},${l.value.toFixed(2)}`
  );

  const csvString = [headers, ...rows].join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'shelfly_stock_activity.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}