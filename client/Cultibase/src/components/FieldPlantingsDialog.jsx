import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  MenuItem,
  Box,
  Typography,
  Alert,
  Chip,
  CircularProgress,
  Divider,
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';

/**
 * Dialog to view, add, edit, and delete almond plantings for a field block.
 */
const FieldPlantingsDialog = ({
  field,
  almonds = [],
  onClose,
  onLoadPlantings,
  onAddPlanting,
  onUpdatePlanting,
  onDeletePlanting,
}) => {
  const [plantings, setPlantings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [almondId, setAlmondId] = useState('');
  const [plantingYear, setPlantingYear] = useState(String(new Date().getFullYear()));
  const [rowPercentage, setRowPercentage] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setAlmondId(almonds[0]?.id ?? '');
    setPlantingYear(String(new Date().getFullYear()));
    setRowPercentage('');
  };

  const fetchPlantings = async (fieldId) => {
    if (!onLoadPlantings) return;
    setLoading(true);
    setError('');
    try {
      const data = await onLoadPlantings(fieldId);
      setPlantings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load plantings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (field) {
      resetForm();
      fetchPlantings(field.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field]);

  const totalPercentage = plantings.reduce(
    (sum, item) => sum + (Number(item.row_percentage) || 0),
    0,
  );

  const handleStartEdit = (planting) => {
    setError('');
    setEditingId(planting.id);
    const matchedAlmond = almonds.find((a) => a.variety_name === planting.almond_name);
    setAlmondId(matchedAlmond ? matchedAlmond.id : (almonds[0]?.id ?? ''));
    setPlantingYear(String(planting.planting_year ?? ''));
    setRowPercentage(String(planting.row_percentage ?? ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!almondId) {
      setError('Please select an almond variety.');
      return;
    }
    if (!String(plantingYear).trim()) {
      setError('Planting year is required.');
      return;
    }
    const parsedPct = Number(rowPercentage);
    if (!Number.isInteger(parsedPct) || parsedPct < 1 || parsedPct > 100) {
      setError('Row percentage must be a whole number between 1 and 100.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        almond_id: Number(almondId),
        planting_year: String(plantingYear).trim(),
        row_percentage: parsedPct,
      };
      if (editingId) {
        await onUpdatePlanting(editingId, payload);
      } else {
        await onAddPlanting(field.id, payload);
      }
      resetForm();
      await fetchPlantings(field.id);
    } catch (err) {
      setError(err.message || 'Failed to save planting');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plantingId) => {
    setError('');
    setSaving(true);
    try {
      await onDeletePlanting(plantingId);
      if (editingId === plantingId) {
        resetForm();
      }
      await fetchPlantings(field.id);
    } catch (err) {
      setError(err.message || 'Failed to delete planting');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={Boolean(field)} onClose={saving ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>
          Field Block #{field?.id} Plantings ({field?.acreage} ac)
        </span>
        <Chip
          label={`${totalPercentage}% / 100% Rows Assigned`}
          size="small"
          color={totalPercentage === 100 ? 'success' : 'primary'}
          variant="outlined"
        />
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <TableContainer sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Almond Variety</TableCell>
                  <TableCell>Planting Year</TableCell>
                  <TableCell align="right">Row %</TableCell>
                  <TableCell align="right">Est. Yield (lbs/ac)</TableCell>
                  <TableCell align="right">Est. Profit ($/lb)</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {plantings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                        No plantings recorded for this field block.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  plantings.map((p) => (
                    <TableRow key={p.id} hover selected={editingId === p.id}>
                      <TableCell>{p.almond_name}</TableCell>
                      <TableCell>{p.planting_year}</TableCell>
                      <TableCell align="right">{p.row_percentage}%</TableCell>
                      <TableCell align="right">
                        {Number(p.est_yield_per ?? 0).toLocaleString()}
                      </TableCell>
                      <TableCell align="right">
                        ${Number(p.est_profit_per ?? 0).toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        {onUpdatePlanting && (
                          <IconButton
                            size="small"
                            aria-label="edit planting"
                            onClick={() => handleStartEdit(p)}
                            disabled={saving}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        )}
                        {onDeletePlanting && (
                          <IconButton
                            size="small"
                            color="error"
                            aria-label="delete planting"
                            onClick={() => handleDelete(p.id)}
                            disabled={saving}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {(onAddPlanting || (editingId && onUpdatePlanting)) && (
          <>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
              {editingId ? 'Edit Planting' : 'Add Planting'}
            </Typography>
            <Box
              component="form"
              onSubmit={handleSubmit}
              sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}
            >
              <TextField
                select
                label="Almond Variety"
                size="small"
                value={almondId}
                onChange={(e) => setAlmondId(e.target.value)}
                sx={{ minWidth: 180, flex: 1 }}
                required
              >
                {almonds.map((a) => (
                  <MenuItem key={a.id} value={a.id}>
                    {a.variety_name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Planting Year"
                size="small"
                value={plantingYear}
                onChange={(e) => setPlantingYear(e.target.value)}
                sx={{ width: 130 }}
                required
              />

              <TextField
                label="Row %"
                type="number"
                size="small"
                value={rowPercentage}
                onChange={(e) => setRowPercentage(e.target.value)}
                inputProps={{ min: 1, max: 100, step: 1 }}
                sx={{ width: 110 }}
                required
              />

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button type="submit" variant="contained" size="medium" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Add'}
                </Button>
                {editingId && (
                  <Button variant="outlined" size="medium" onClick={resetForm} disabled={saving}>
                    Cancel Edit
                  </Button>
                )}
              </Box>
            </Box>
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FieldPlantingsDialog;
