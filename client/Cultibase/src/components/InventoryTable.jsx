import React, { useState } from 'react';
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
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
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
 *   onAdd    — async (payload) => void
 *   onUpdate — async (inventoryId, payload) => void
 *   onDelete — async (inventoryId) => void
 */
const InventoryTable = ({
  items = [],
  products = [],
  onAdd,
  onUpdate,
  onDelete,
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
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Inventory
        </Typography>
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
      </Box>

      <TableContainer sx={{ maxHeight: 400 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="center">Stock</TableCell>
              {/* <TableCell align="right">Threshold</TableCell> */}
              <TableCell align="center">Status</TableCell>
              {canModify && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canModify ? 6 : 5} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No inventory items found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              items.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>{row.product_name}</TableCell>
                  <TableCell sx={{ textTransform: 'capitalize' }}>{row.category}</TableCell>
                  <TableCell align="right">
                    {row.current_stock} {row.unit}
                  </TableCell>
                  {/* <TableCell align="right">
                    {row.threshold} {row.unit}
                  </TableCell> */}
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
