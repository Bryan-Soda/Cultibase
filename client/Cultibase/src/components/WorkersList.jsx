import React, { useState } from 'react';
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Divider,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Alert,
} from '@mui/material';
import { Person, Add, Edit, Delete } from '@mui/icons-material';
import ConfirmDeleteDialog from './ConfirmDeleteDialog';

/**
 * Props:
 *   workers  — Array of { id, full_name, hourly_rate, able_to_spray }
 *   onAdd    — async (payload) => void
 *   onUpdate — async (workerId, payload) => void
 *   onDelete — async (workerId) => void
 */
const WorkersList = ({ workers = [], onAdd, onUpdate, onDelete }) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [fullName, setFullName] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [ableToSpray, setAbleToSpray] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const openAddDialog = () => {
    setEditingWorker(null);
    setFullName('');
    setHourlyRate('');
    setAbleToSpray(false);
    setFormError('');
    setFormOpen(true);
  };

  const openEditDialog = (worker) => {
    setEditingWorker(worker);
    setFullName(worker.full_name || '');
    setHourlyRate(String(worker.hourly_rate ?? 0));
    setAbleToSpray(Boolean(worker.able_to_spray));
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = fullName.trim();
    const parsedRate = Number(hourlyRate);

    if (!trimmedName) {
      setFormError('Worker name is required.');
      return;
    }
    if (!Number.isFinite(parsedRate) || parsedRate < 0) {
      setFormError('Hourly rate must be a non-negative number.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        full_name: trimmedName,
        hourly_rate: parsedRate,
        able_to_spray: Boolean(ableToSpray),
      };
      if (editingWorker) {
        await onUpdate(editingWorker.id, payload);
      } else {
        await onAdd(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save worker.');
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
      setDeleteError(err.message || 'Failed to delete worker.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Paper>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Workers
        </Typography>
        {onAdd && (
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={openAddDialog}
            sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
          >
            Add
          </Button>
        )}
      </Box>
      <Divider />
      <List dense sx={{ maxHeight: 350, overflow: 'auto' }}>
        {workers.length === 0 ? (
          <ListItem>
            <ListItemText
              primary="No workers assigned to this ranch."
              primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
            />
          </ListItem>
        ) : (
          workers.map((w) => (
            <ListItem
              key={w.id}
              secondaryAction={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {w.able_to_spray && <Chip label="Spray Cert." size="small" color="info" />}
                  {onUpdate && (
                    <IconButton
                      size="small"
                      aria-label={`edit ${w.full_name}`}
                      onClick={() => openEditDialog(w)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                  )}
                  {onDelete && (
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={`delete ${w.full_name}`}
                      onClick={() => {
                        setDeleteError('');
                        setDeleteTarget(w);
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              }
            >
              <ListItemIcon>
                <Person />
              </ListItemIcon>
              <ListItemText
                primary={w.full_name}
                secondary={`$${Number(w.hourly_rate ?? 0).toFixed(2)} / hr`}
              />
            </ListItem>
          ))
        )}
      </List>

      <Dialog open={formOpen} onClose={saving ? undefined : () => setFormOpen(false)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>{editingWorker ? 'Edit Worker' : 'Add Worker'}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              fullWidth
              required
              autoFocus
            />

            <TextField
              label="Hourly Rate ($)"
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              inputProps={{ min: 0, step: '0.25' }}
              fullWidth
              required
            />

            <FormControlLabel
              control={
                <Switch
                  checked={ableToSpray}
                  onChange={(e) => setAbleToSpray(e.target.checked)}
                />
              }
              label="Certified to Spray Chemicals"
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
        title="Delete Worker"
        description={`Remove "${deleteTarget?.full_name}" from the ranch? This also removes their crew membership and linked application logs.`}
        loading={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </Paper>
  );
};

export default WorkersList;
