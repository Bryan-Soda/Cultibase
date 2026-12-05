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
} from '@mui/material';
import { Add, Edit, Delete, LocalFlorist } from '@mui/icons-material';
import ConfirmDeleteDialog from './ConfirmDeleteDialog';
import FieldPlantingsDialog from './FieldPlantingsDialog';

/**
 * Props:
 *   blocks            — Array of { id, acreage, manager_id, manager, crewCount }
 *   managers          — Array of { id, full_name, role }
 *   almonds           — Array of { id, variety_name, est_yield_lbs_per_acre, est_profit_per_lb }
 *   onAdd             — async ({ acreage, manager_id }) => void
 *   onUpdate          — async (fieldId, { acreage, manager_id }) => void
 *   onDelete          — async (fieldId) => void
 *   onLoadPlantings   — async (fieldId) => Array
 *   onAddPlanting     — async (fieldId, payload) => void
 *   onUpdatePlanting  — async (plantingId, payload) => void
 *   onDeletePlanting  — async (plantingId) => void
 */
const FieldBlocksTable = ({
  blocks = [],
  managers = [],
  almonds = [],
  onAdd,
  onUpdate,
  onDelete,
  onLoadPlantings,
  onAddPlanting,
  onUpdatePlanting,
  onDeletePlanting,
}) => {
  const canModify = Boolean(onAdd || onUpdate || onDelete || onLoadPlantings);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [acreage, setAcreage] = useState('');
  const [managerId, setManagerId] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [plantingsField, setPlantingsField] = useState(null);

  const openAddDialog = () => {
    setEditingBlock(null);
    setAcreage('');
    setManagerId(managers[0]?.id ? String(managers[0].id) : '');
    setFormError('');
    setFormOpen(true);
  };

  const openEditDialog = (block) => {
    setEditingBlock(block);
    setAcreage(String(block.acreage ?? ''));
    setManagerId(block.manager_id != null ? String(block.manager_id) : '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const parsedAcreage = Number(acreage);
    const parsedManagerId = Number(managerId);

    if (!Number.isFinite(parsedAcreage) || parsedAcreage <= 0) {
      setFormError('Acreage must be greater than 0.');
      return;
    }
    if (!Number.isInteger(parsedManagerId) || parsedManagerId <= 0) {
      setFormError('Manager ID must be a positive integer.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        acreage: parsedAcreage,
        manager_id: parsedManagerId,
      };
      if (editingBlock) {
        await onUpdate(editingBlock.id, payload);
      } else {
        await onAdd(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save field block.');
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
      setDeleteError(err.message || 'Failed to delete field block.');
    } finally {
      setDeleting(false);
    }
  };

  const selectedKnownManager = managers.some((m) => String(m.id) === String(managerId))
    ? String(managerId)
    : '';

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Field Blocks
        </Typography>
        {onAdd && (
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={openAddDialog}
            sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
          >
            Add Field
          </Button>
        )}
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Block #</TableCell>
              <TableCell>Manager</TableCell>
              <TableCell align="right">Acreage</TableCell>
              <TableCell align="right">Crews</TableCell>
              {canModify && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {blocks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canModify ? 5 : 4} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No field blocks found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              blocks.map((b) => (
                <TableRow key={b.id} hover>
                  <TableCell>{b.id}</TableCell>
                  <TableCell>{b.manager}</TableCell>
                  <TableCell align="right">{b.acreage}</TableCell>
                  <TableCell align="right">{b.crewCount}</TableCell>
                  {canModify && (
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {onLoadPlantings && (
                        <Tooltip title="Manage Almond Plantings">
                          <IconButton
                            size="small"
                            color="success"
                            aria-label={`manage plantings for block ${b.id}`}
                            onClick={() => setPlantingsField(b)}
                          >
                            <LocalFlorist fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {onUpdate && (
                        <IconButton
                          size="small"
                          aria-label={`edit block ${b.id}`}
                          onClick={() => openEditDialog(b)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      )}
                      {onDelete && (
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`delete block ${b.id}`}
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(b);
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
          <DialogTitle>
            {editingBlock ? `Edit Field Block #${editingBlock.id}` : 'Add Field Block'}
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Acreage"
              type="number"
              value={acreage}
              onChange={(e) => setAcreage(e.target.value)}
              inputProps={{ min: 0.01, step: '0.01' }}
              fullWidth
              required
              autoFocus
            />

            {managers.length > 0 && (
              <TextField
                select
                label="Ranch Manager (Quick Select)"
                value={selectedKnownManager}
                onChange={(e) => setManagerId(e.target.value)}
                fullWidth
              >
                {managers.map((m) => (
                  <MenuItem key={m.id} value={String(m.id)}>
                    {m.full_name} (ID: {m.id})
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Manager User ID"
              type="number"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              inputProps={{ min: 1, step: 1 }}
              helperText="Enter the user ID of a Manager account"
              fullWidth
              required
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
        title="Delete Field Block"
        description={`Delete Field Block #${deleteTarget?.id} (${deleteTarget?.acreage} ac)? All plantings, crews, and linked application records on this block will also be deleted, and total ranch acreage will be updated.`}
        loading={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <FieldPlantingsDialog
        field={plantingsField}
        almonds={almonds}
        onClose={() => setPlantingsField(null)}
        onLoadPlantings={onLoadPlantings}
        onAddPlanting={onAddPlanting}
        onUpdatePlanting={onUpdatePlanting}
        onDeletePlanting={onDeletePlanting}
      />
    </Paper>
  );
};

export default FieldBlocksTable;
