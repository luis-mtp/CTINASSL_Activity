export const DEFAULT_CATEGORIES = [
  'Accessories',
  'Storage',
];

/**
 * Extracts unique categories currently used by products in the catalog
 */
export function getProductFilterCategories(products) {
  const uniqueCategories = Array.from(
    new Set(
      products
        .map((item) => item.category?.trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  return ['All Categories', ...uniqueCategories];
}

export function getInventoryStatus(quantity, minPoint) {
  if (Number(quantity) === 0) return 'Out';
  if (Number(quantity) <= Number(minPoint)) return 'Low';
  return 'Healthy';
}

export function filterInventoryItems(items, searchQuery, selectedCategory, statusFilter) {
  const query = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const status = getInventoryStatus(item.quantity, item.minPoint);

    const matchesSearch =
      !query ||
      (item.sku && item.sku.toLowerCase().includes(query)) ||
      item.name.toLowerCase().includes(query) ||
      item.binLocation.toLowerCase().includes(query);

    const matchesCategory =
      !selectedCategory ||
      selectedCategory === 'All Categories' ||
      item.category === selectedCategory;

    const matchesStatus =
      !statusFilter || statusFilter === 'All' || status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });
}

export function formatCurrencyPHP(value) {
  return `₱${Number(value || 0).toFixed(2)}`;
}

export function exportInventoryToCsv(items) {
  const headers = ['SKU,Name,Bin Location,Category,Unit,Cost,Price,Qty,Min Point,Status'];
  const rows = items.map((item) => {
    const status = getInventoryStatus(item.quantity, item.minPoint);
    return `"${item.sku}","${item.name}","${item.binLocation}","${item.category}","${
      item.unitLabel
    }",${Number(item.unitCost).toFixed(2)},${Number(item.unitPrice).toFixed(2)},${
      item.quantity
    },${item.minPoint},"${status}"`;
  });

  const csvString = [headers, ...rows].join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'shelfly_inventory_catalog.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}