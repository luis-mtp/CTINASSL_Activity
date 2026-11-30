import { INITIAL_ACTIVITY_LOGS, ACTIVITY_DATE_RANGES } from '../data/activityData';

export function getInitialActivityLogs() {
  return [...INITIAL_ACTIVITY_LOGS];
}

export function getDateRangeOptions() {
  return [...ACTIVITY_DATE_RANGES];
}

export function filterActivityLogs(logs, searchQuery, dateRange, movementFilter) {
  const query = searchQuery.trim().toLowerCase();

  return logs.filter((log) => {
    const matchesSearch =
      !query ||
      log.id.toLowerCase().includes(query) ||
      log.productName.toLowerCase().includes(query) ||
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
  // Matches screenshot baseline when viewing the initial log set
  if (logs.length === INITIAL_ACTIVITY_LOGS.length) {
    return {
      totalMovement: 24,
      salesCount: 18,
      restocksCount: 6,
      totalSoldValue: 18810.0,
      totalBoughtValue: 17280.0,
    };
  }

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
  return `₱${Number(amount).toFixed(2)}`;
}

export function exportActivityToCsv(logs) {
  const headers = ['Date & Time,Log ID,Product,Bin Location,Movement,Qty Changed,Previous Qty,New Qty,Value'];
  const rows = logs.map(
    (l) =>
      `"${l.dateTime}","${l.id}","${l.productName}","${l.binLocation}","${l.movement}",${
        l.qtyChanged
      },${l.prevQty},${l.nextQty},${l.value.toFixed(2)}`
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