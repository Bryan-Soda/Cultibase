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
  FormGroup,
  FormControlLabel,
  Checkbox,
  FormLabel,
  Alert,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import ConfirmDeleteDialog from './ConfirmDeleteDialog';

/**
 * Props:
 *   crews       — Array of { id, supervisor_id, supervisor, field_id, work_date, members[], member_details[] }
 *   fields      — Array of { id, acreage }
 *   supervisors — Array of { id, full_name, role }
 *   workers     — Array of { id, full_name, able_to_spray }
 *   onAdd       — async (payload) => void
 *   onUpdate    — async (crewId, payload) => void
 *   onDelete    — async (crewId) => void
 */
const CrewsTable = ({
  crews = [],
  fields = [],
  supervisors = [],
  workers = [],
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const canModify = Boolean(onAdd || onUpdate || onDelete);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCrew, setEditingCrew] = useState(null);
  const [fieldId, setFieldId] = useState('');
  const [supervisorId, setSupervisorId] = useState('');
  const [workDate, setWorkDate] = useState('');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const openAddDialog = () => {
    setEditingCrew(null);
    setFieldId(fields[0]?.id ? String(fields[0].id) : '');
    setSupervisorId(supervisors[0]?.id ? String(supervisors[0].id) : '');
    setWorkDate(new Date().toISOString().slice(0, 10));
    setSelectedWorkerIds([]);
    setFormError('');
    setFormOpen(true);
  };

  const openEditDialog = (crew) => {
    setEditingCrew(crew);
    setFieldId(crew.field_id != null ? String(crew.field_id) : '');
    setSupervisorId(crew.supervisor_id != null ? String(crew.supervisor_id) : '');
    setWorkDate(crew.work_date || '');
    const initialIds = Array.isArray(crew.member_details)
      ? crew.member_details.map((m) => m.worker_id)
      : [];
    setSelectedWorkerIds(initialIds);
    setFormError('');
    setFormOpen(true);
  };

  const toggleWorker = (workerId) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(workerId)
        ? prev.filter((id) => id !== workerId)
        : [...prev, workerId],
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const parsedFieldId = Number(fieldId);
    const parsedSupervisorId = Number(supervisorId);

    if (!Number.isInteger(parsedFieldId) || parsedFieldId <= 0) {
      setFormError('Please select a field block.');
      return;
    }
    if (!Number.isInteger(parsedSupervisorId) || parsedSupervisorId <= 0) {
      setFormError('Supervisor ID must be a positive integer.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        field_id: parsedFieldId,
        supervisor_id: parsedSupervisorId,
        work_date: workDate.trim() ? workDate.trim() : null,
        worker_ids: selectedWorkerIds,
      };
      if (editingCrew) {
        await onUpdate(editingCrew.id, payload);
      } else {
        await onAdd(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save crew.');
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
      setDeleteError(err.message || 'Failed to delete crew.');
    } finally {
      setDeleting(false);
    }
  };

  const selectedKnownSupervisor = supervisors.some((s) => String(s.id) === String(supervisorId))
    ? String(supervisorId)
    : '';

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Crews
        </Typography>
        {onAdd && (
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={openAddDialog}
            disabled={fields.length === 0}
            sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
          >
            Add Crew
          </Button>
        )}
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Crew #</TableCell>
              <TableCell>Supervisor</TableCell>
              <TableCell>Field</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Members</TableCell>
              {canModify && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {crews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canModify ? 6 : 5} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No crews scheduled.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              crews.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.supervisor}</TableCell>
                  <TableCell>Block {c.field_id}</TableCell>
                  <TableCell>{c.work_date || '—'}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {(c.members || []).length === 0 ? (
                        <Typography variant="caption" color="text.secondary">
                          No workers assigned
                        </Typography>
                      ) : (
                        c.members.map((m, i) => (
                          <Chip key={i} label={m} size="small" variant="outlined" />
                        ))
                      )}
                    </Box>
                  </TableCell>
                  {canModify && (
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {onUpdate && (
                        <IconButton
                          size="small"
                          aria-label={`edit crew ${c.id}`}
                          onClick={() => openEditDialog(c)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      )}
                      {onDelete && (
                        <IconButton
                          size="small"
                          color="error"
                          aria-label={`delete crew ${c.id}`}
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(c);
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

      <Dialog open={formOpen} onClose={saving ? undefined : () => setFormOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>{editingCrew ? `Edit Crew #${editingCrew.id}` : 'Add Crew'}</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              select
              label="Field Block"
              value={fieldId}
              onChange={(e) => setFieldId(e.target.value)}
              fullWidth
              required
            >
              {fields.map((f) => (
                <MenuItem key={f.id} value={String(f.id)}>
                  Block #{f.id} ({f.acreage} ac — {f.manager})
                </MenuItem>
              ))}
            </TextField>

            {supervisors.length > 0 && (
              <TextField
                select
                label="Ranch Supervisor (Quick Select)"
                value={selectedKnownSupervisor}
                onChange={(e) => setSupervisorId(e.target.value)}
                fullWidth
              >
                {supervisors.map((s) => (
                  <MenuItem key={s.id} value={String(s.id)}>
                    {s.full_name} (ID: {s.id})
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Supervisor User ID"
              type="number"
              value={supervisorId}
              onChange={(e) => setSupervisorId(e.target.value)}
              inputProps={{ min: 1, step: 1 }}
              helperText="Enter the user ID of a Supervisor account"
              fullWidth
              required
            />

            <TextField
              label="Work Date"
              type="date"
              value={workDate}
              onChange={(e) => setWorkDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />

            <Box>
              <FormLabel component="legend" sx={{ fontSize: '0.875rem', mb: 0.5 }}>
                Assign Workers
              </FormLabel>
              {workers.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No ranch workers available. Add workers first to assign them to a crew.
                </Typography>
              ) : (
                <FormGroup sx={{ maxHeight: 180, overflowY: 'auto', pl: 1 }}>
                  {workers.map((w) => (
                    <FormControlLabel
                      key={w.id}
                      control={
                        <Checkbox
                          size="small"
                          checked={selectedWorkerIds.includes(w.id)}
                          onChange={() => toggleWorker(w.id)}
                        />
                      }
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{w.full_name}</span>
                          {w.able_to_spray && (
                            <Chip label="Spray Cert." size="small" color="info" variant="outlined" />
                          )}
                        </Box>
                      }
                    />
                  ))}
                </FormGroup>
              )}
            </Box>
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
        title="Delete Crew"
        description={`Delete Crew #${deleteTarget?.id} (Block ${deleteTarget?.field_id})? Assigned crew member entries and linked chemical application records for this crew will also be removed.`}
        loading={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </Paper>
  );
};

export default CrewsTable;
