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
  Box,
  Button,
  IconButton,
  Tooltip,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { OpenInFull, CloseFullscreen, FilterList } from '@mui/icons-material';

/**
 * Props:
 *   varieties             — Array of { id, variety_name, est_yield_lbs_per_acre, est_profit_per_lb }
 *   ranchId               — current ranch ID (used by maximized extra tools)
 *   isMaximized           — boolean whether widget is maximized
 *   onToggleMaximize      — () => void
 *   onLoadUnplantedAlmonds — async (ranchId) => Array (Query 26)
 */
const AlmondVarietiesTable = ({
  varieties = [],
  ranchId,
  isMaximized = false,
  onToggleMaximize,
  onLoadUnplantedAlmonds,
}) => {
  const [unplantedOnly, setUnplantedOnly] = useState(false);
  const [unplantedList, setUnplantedList] = useState(null);
  const [unplantedLoading, setUnplantedLoading] = useState(false);
  const [unplantedError, setUnplantedError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('id');

  const fetchUnplanted = async () => {
    if (!onLoadUnplantedAlmonds || !ranchId) return;
    setUnplantedLoading(true);
    setUnplantedError('');
    try {
      const data = await onLoadUnplantedAlmonds(ranchId);
      setUnplantedList(Array.isArray(data) ? data : []);
    } catch (err) {
      setUnplantedError(err.message || 'Failed to load unplanted almond varieties.');
    } finally {
      setUnplantedLoading(false);
    }
  };

  const handleToggleUnplantedOnly = async (nextUnplantedOnly) => {
    setUnplantedOnly(nextUnplantedOnly);
    setUnplantedError('');
    if (nextUnplantedOnly) {
      await fetchUnplanted();
    }
  };

  const handleMaximizeClick = () => {
    if (isMaximized) {
      setUnplantedOnly(false);
      setUnplantedError('');
      setSearchQuery('');
      setSortBy('id');
    }
    if (onToggleMaximize) onToggleMaximize();
  };

  const unplantedIds = useMemo(() => {
    if (!unplantedList) return null;
    return new Set(unplantedList.map((u) => u.id));
  }, [unplantedList]);

  const visibleVarieties = useMemo(() => {
    const baseList = isMaximized && unplantedOnly && unplantedList ? unplantedList : varieties;

    const filtered = baseList.filter((v) => {
      if (isMaximized && searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return String(v.variety_name || '').toLowerCase().includes(q);
      }
      return true;
    });

    if (!isMaximized || sortBy === 'id') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const aYield = Number(a.est_yield_lbs_per_acre ?? 0);
      const bYield = Number(b.est_yield_lbs_per_acre ?? 0);
      const aProfit = Number(a.est_profit_per_lb ?? 0);
      const bProfit = Number(b.est_profit_per_lb ?? 0);

      if (sortBy === 'revenue_desc') return bYield * bProfit - aYield * aProfit;
      if (sortBy === 'yield_desc') return bYield - aYield;
      if (sortBy === 'profit_desc') return bProfit - aProfit;
      return 0;
    });
  }, [isMaximized, unplantedOnly, unplantedList, varieties, searchQuery, sortBy]);

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Almond Varieties
        </Typography>
        {onToggleMaximize && (
          <Tooltip title={isMaximized ? 'Minimize widget' : 'Maximize widget'}>
            <IconButton
              size="small"
              aria-label={isMaximized ? 'minimize almond varieties widget' : 'maximize almond varieties widget'}
              onClick={handleMaximizeClick}
            >
              {isMaximized ? <CloseFullscreen fontSize="small" /> : <OpenInFull fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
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
                  variant={!unplantedOnly ? 'contained' : 'outlined'}
                  onClick={() => handleToggleUnplantedOnly(false)}
                >
                  All Varieties ({varieties.length})
                </Button>
                {onLoadUnplantedAlmonds && (
                  <Button
                    size="small"
                    variant={unplantedOnly ? 'contained' : 'outlined'}
                    color="success"
                    startIcon={<FilterList />}
                    onClick={() => handleToggleUnplantedOnly(true)}
                    disabled={unplantedLoading || !ranchId}
                  >
                    Not Planted on Ranch
                  </Button>
                )}
                {unplantedOnly && onLoadUnplantedAlmonds && (
                  <Button
                    size="small"
                    variant="text"
                    onClick={fetchUnplanted}
                    disabled={unplantedLoading || !ranchId}
                  >
                    Refresh Unplanted
                  </Button>
                )}
                {unplantedLoading && <CircularProgress size={18} />}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <TextField
                  size="small"
                  label="Search variety"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  sx={{ minWidth: 180, bgcolor: 'white' }}
                />
                <TextField
                  select
                  size="small"
                  label="Sort by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  sx={{ minWidth: 190, bgcolor: 'white' }}
                >
                  <MenuItem value="id">Default Order</MenuItem>
                  <MenuItem value="revenue_desc">Revenue / Acre (High-Low)</MenuItem>
                  <MenuItem value="yield_desc">Est. Yield (High-Low)</MenuItem>
                  <MenuItem value="profit_desc">Est. Profit (High-Low)</MenuItem>
                </TextField>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Chip
                label={`Showing: ${visibleVarieties.length} variet${visibleVarieties.length === 1 ? 'y' : 'ies'}`}
                size="small"
              />
              {unplantedList && (
                <Chip
                  label={`Unplanted on Ranch: ${unplantedList.length} of ${varieties.length}`}
                  size="small"
                  color="success"
                  variant="outlined"
                />
              )}
            </Box>

            {unplantedError && <Alert severity="error">{unplantedError}</Alert>}
          </Box>
          <Divider />
        </>
      )}

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Variety</TableCell>
              <TableCell align="right">Est. Yield (lbs/acre)</TableCell>
              <TableCell align="right">Est. Profit ($/lb)</TableCell>
              <TableCell align="right">Revenue / Acre</TableCell>
              {isMaximized && unplantedIds && <TableCell>Ranch Status</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleVarieties.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4 + (isMaximized && unplantedIds ? 1 : 0)} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    {unplantedOnly
                      ? 'All almond varieties are already planted on this ranch.'
                      : 'No almond varieties found.'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              visibleVarieties.map((v) => {
                const yieldPerAcre = Number(v.est_yield_lbs_per_acre ?? 0);
                const profitPerLb = Number(v.est_profit_per_lb ?? 0);
                const isUnplanted = unplantedIds ? unplantedIds.has(v.id) : false;
                return (
                  <TableRow key={v.id} hover>
                    <TableCell>{v.variety_name}</TableCell>
                    <TableCell align="right">{yieldPerAcre.toLocaleString()}</TableCell>
                    <TableCell align="right">${profitPerLb.toFixed(2)}</TableCell>
                    <TableCell align="right">
                      ${(yieldPerAcre * profitPerLb).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    {isMaximized && unplantedIds && (
                      <TableCell>
                        <Chip
                          label={isUnplanted ? 'Not Planted' : 'Planted'}
                          color={isUnplanted ? 'warning' : 'success'}
                          size="small"
                        />
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default AlmondVarietiesTable;
