import { INITIAL_INVENTORY_ITEMS, INVENTORY_CATEGORIES } from '../data/inventoryData';

export function getInitialInventory() {
  return [...INITIAL_INVENTORY_ITEMS];
}

export function getCategoryOptions() {
  return [...INVENTORY_CATEGORIES];
}

export function getInventoryStatus(qty, minPoint) {
  if (Number(qty) === 0) return 'Out';
  if (Number(qty) <= Number(minPoint)) return 'Low';
  return 'Healthy';
}

export function filterInventoryItems(items, searchQuery, selectedCategory, statusFilter) {
  const query = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const status = getInventoryStatus(item.qty, item.minPoint);

    const matchesSearch =
      !query ||
      item.id.toLowerCase().includes(query) ||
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

export function createInventoryRecord(formData) {
  return {
    id: formData.id.trim() || `PRD-${Date.now().toString().slice(-4)}`,
    name: formData.name.trim(),
    binLocation: formData.binLocation.trim() || 'Shelf 1',
    category: formData.category || 'Category 1',
    unitLabel: formData.unitLabel.trim() || 'pcs',
    cost: parseFloat(formData.cost) || 0,
    price: parseFloat(formData.price) || 0,
    qty: parseInt(formData.qty, 10) || 0,
    minPoint: parseInt(formData.minPoint, 10) || 0,
  };
}

export function formatCurrencyPHP(value) {
  return `₱${Number(value).toFixed(2)}`;
}

export function exportInventoryToCsv(items) {
  const headers = ['ID,Name,Bin Location,Category,Unit,Cost,Price,Qty,Min Point,Status'];
  const rows = items.map((item) => {
    const status = getInventoryStatus(item.qty, item.minPoint);
    return `"${item.id}","${item.name}","${item.binLocation}","${item.category}","${
      item.unitLabel
    }",${item.cost.toFixed(2)},${item.price.toFixed(2)},${item.qty},${item.minPoint},"${status}"`;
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