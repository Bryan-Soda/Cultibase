import React, { useMemo, useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Tooltip,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  OpenInFull,
  CloseFullscreen,
  FilterList,
} from '@mui/icons-material';
import ConfirmDeleteDialog from './ConfirmDeleteDialog';

const statusChip = (stock, threshold) => {
  if (stock < threshold) return <Chip label="Critically Low" color="error" size="small" />;
  if (stock < threshold * 1.1) return <Chip label="Running Low" color="warning" size="small" />;
  return <Chip label="Well-Stocked" color="success" size="small" />;
};

/**
 * Props:
 *   items    — Array of { id, product_id, product_name, category, current_stock, threshold, unit }
 *   products — Array of { id, product_name, unit_of_measure, unit_cost, category }
 *   onAdd            — async (payload) => void
 *   onUpdate         — async (inventoryId, payload) => void
 *   onDelete         — async (inventoryId) => void
 *   ranchId          — current ranch ID (used by maximized extra tools)
 *   isMaximized      — boolean whether widget is maximized
 *   onToggleMaximize — () => void
 *   onLoadByCategory — async (ranchId, category) => Array (Query 31)
 */
const InventoryTable = ({
  items = [],
  products = [],
  onAdd,
  onUpdate,
  onDelete,
  ranchId,
  isMaximized = false,
  onToggleMaximize,
  onLoadByCategory,
}) => {
  const canModify = Boolean(onAdd || onUpdate || onDelete);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [productId, setProductId] = useState('');
  const [currentStock, setCurrentStock] = useState('');
  const [threshold, setThreshold] = useState('0');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categoryItems, setCategoryItems] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(String(p.category));
    });
    items.forEach((i) => {
      if (i.category) set.add(String(i.category));
    });
    if (set.size === 0) {
      ['fertilizer', 'fungicide', 'herbicide', 'insecticide', 'natural oils'].forEach((c) =>
        set.add(c),
      );
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products, items]);

  const fetchByCategory = async (category) => {
    if (!onLoadByCategory || !ranchId || category === 'all') return;
    setCategoryLoading(true);
    setCategoryError('');
    try {
      const data = await onLoadByCategory(ranchId, category);
      setCategoryItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setCategoryError(err.message || 'Failed to filter inventory by category.');
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleCategoryChange = async (nextCategory) => {
    setSelectedCategory(nextCategory);
    setCategoryError('');
    if (nextCategory === 'all') {
      setCategoryItems(null);
      return;
    }
    await fetchByCategory(nextCategory);
  };

  const handleMaximizeClick = () => {
    if (isMaximized) {
      setSelectedCategory('all');
      setCategoryItems(null);
      setCategoryError('');
      setSearchQuery('');
    }
    if (onToggleMaximize) onToggleMaximize();
  };

  const visibleItems = useMemo(() => {
    const baseItems =
      isMaximized && selectedCategory !== 'all' && categoryItems ? categoryItems : items;

    return baseItems.filter((row) => {
      if (isMaximized && selectedCategory !== 'all' && !categoryItems) {
        if (String(row.category || '').toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }
      if (isMaximized && searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesName = String(row.product_name || '').toLowerCase().includes(q);
        const matchesCat = String(row.category || '').toLowerCase().includes(q);
        if (!matchesName && !matchesCat) return false;
      }
      return true;
    });
  }, [isMaximized, selectedCategory, categoryItems, items, searchQuery]);

  const lowStockVisibleCount = visibleItems.filter(
    (row) => Number(row.current_stock) < Number(row.threshold),
  ).length;

  const openAddDialog = () => {
    setEditingItem(null);
    setProductId(products[0]?.id ?? '');
    setCurrentStock('');
    setThreshold('0');
    setFormError('');
    setFormOpen(true);
  };

  const openEditDialog = (item) => {
    setEditingItem(item);
    setProductId(item.product_id ?? products[0]?.id ?? '');
    setCurrentStock(String(item.current_stock ?? 0));
    setThreshold(String(item.threshold ?? 0));
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const parsedProductId = Number(productId);
    const parsedStock = Number(currentStock);
    const parsedThreshold = threshold === '' ? 0 : Number(threshold);

    if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
      setFormError('Please select a valid product.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setFormError('Current stock must be a non-negative number.');
      return;
    }
    if (!Number.isFinite(parsedThreshold) || parsedThreshold < 0) {
      setFormError('Threshold must be a non-negative number.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        product_id: parsedProductId,
        current_stock: parsedStock,
        threshold: parsedThreshold,
      };
      if (editingItem) {
        await onUpdate(editingItem.id, payload);
      } else {
        await onAdd(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save inventory item.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDelete) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete inventory item.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Inventory
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {onAdd && (
            <Button
              size="small"
              variant="contained"
              startIcon={<Add />}
              onClick={openAddDialog}
              sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
            >
              Add Item
            </Button>
          )}
          {onToggleMaximize && (
            <Tooltip title={isMaximized ? 'Minimize widget' : 'Maximize widget'}>
              <IconButton
                size="small"
                aria-label={isMaximized ? 'minimize inventory widget' : 'maximize inventory widget'}
                onClick={handleMaximizeClick}
              >
                {isMaximized ? <CloseFullscreen fontSize="small" /> : <OpenInFull fontSize="small" />}
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {isMaximized && (
        <>
          <Divider />
          <Box
            sx={{
              p: 2,
              bgcolor: '#fafafa',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Button
                  size="small"
                  variant={selectedCategory === 'all' ? 'contained' : 'outlined'}
                  onClick={() => handleCategoryChange('all')}
                >
                  All Inventory ({items.length})
                </Button>
                {onLoadByCategory && (
                  <TextField
                    select
                    size="small"
                    label="Filter by Category"
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    disabled={categoryLoading || !ranchId}
                    sx={{ minWidth: 200, bgcolor: 'white' }}
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat} value={cat} sx={{ textTransform: 'capitalize' }}>
                        {cat}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
                {onLoadByCategory && (
                  <Button
                    size="small"
                    variant={selectedCategory === 'fertilizer' ? 'contained' : 'outlined'}
                    color="success"
                    startIcon={<FilterList />}
                    onClick={() => handleCategoryChange('fertilizer')}
                    disabled={categoryLoading || !ranchId}
                  >
                    Fertilizers Only
                  </Button>
                )}
                {categoryLoading && <CircularProgress size={18} />}
              </Box>

              <TextField
                size="small"
                label="Search product or category"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ minWidth: 220, bgcolor: 'white' }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Chip
                label={`Showing: ${visibleItems.length} item${visibleItems.length === 1 ? '' : 's'}`}
                size="small"
              />
              {selectedCategory !== 'all' && (
                <Chip
                  label={`Category: ${selectedCategory}`}
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{ textTransform: 'capitalize' }}
                />
              )}
              <Chip
                label={`Below Threshold: ${lowStockVisibleCount}`}
                size="small"
                color={lowStockVisibleCount > 0 ? 'warning' : 'default'}
                variant="outlined"
              />
            </Box>

            {categoryError && <Alert severity="error">{categoryError}</Alert>}
          </Box>
          <Divider />
        </>
      )}

      <TableContainer sx={{ maxHeight: isMaximized ? 560 : 400 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="right">Stock</TableCell>
              {isMaximized && <TableCell align="right">Threshold</TableCell>}
              {isMaximized && <TableCell align="right">Unit Cost</TableCell>}
              <TableCell align="center">Status</TableCell>
              {canModify && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={(canModify ? 5 : 4) + (isMaximized ? 2 : 0)} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    {selectedCategory !== 'all'
                      ? `No inventory items found in category "${selectedCategory}".`
                      : 'No inventory items found.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              visibleItems.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>{row.product_name}</TableCell>
                  <TableCell sx={{ textTransform: 'capitalize' }}>{row.category}</TableCell>
                  <TableCell align="right">
                    {row.current_stock} {row.unit}
                  </TableCell>
                  {isMaximized && (
                    <TableCell align="right">
                      {row.threshold} {row.unit}
                    </TableCell>
                  )}
                  {isMaximized && (
                    <TableCell align="right">
                      ${Number(row.unit_cost ?? 0).toFixed(2)}
                    </TableCell>
                  )}
                  <TableCell align="center">
                    {statusChip(Number(row.current_stock), Number(row.threshold))}
                  </TableCell>
                  {canModify && (
                    <TableCell align="right">
                      {onUpdate && (
                        <IconButton
                          size="small"
                          aria-label={`edit ${row.product_name}`}
                          onClick={() => openEditDialog(row)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      )}
                      {onDelete && (
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`delete ${row.product_name}`}
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(row);
                          }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={formOpen} onClose={saving ? undefined : () => setFormOpen(false)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>{editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              select
              label="Product"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              fullWidth
              required
            >
              {products.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.product_name} ({p.category}, {p.unit_of_measure})
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Current Stock"
              type="number"
              value={currentStock}
              onChange={(e) => setCurrentStock(e.target.value)}
              inputProps={{ min: 0, step: '0.01' }}
              fullWidth
              required
            />

            <TextField
              label="Low-Stock Threshold"
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              inputProps={{ min: 0, step: '0.01' }}
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title="Delete Inventory Item"
        description={`Delete "${deleteTarget?.product_name}" from ranch inventory? Any chemical application records linked to this inventory item will also be removed.`}
        loading={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </Paper>
  );
};

export default InventoryTable;
