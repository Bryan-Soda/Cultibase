import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Chip,
} from '@mui/material';

const rankColor = (rank) => {
  if (rank === 1) return 'success';
  if (rank === 2) return 'primary';
  if (rank === 3) return 'warning';
  return 'default';
};

/**
 * Props:
 *   rankings — Array of { field_block_id, projected_profit, profit_rank }
 */
const ProfitRankingTable = ({ rankings = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Field Profit Ranking
    </Typography>
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Rank</TableCell>
            <TableCell>Field Block</TableCell>
            <TableCell align="right">Projected Profit</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rankings.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} align="center">
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No field planting profit projections yet.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rankings.map((r) => (
              <TableRow key={r.field_block_id} hover>
                <TableCell>
                  <Chip label={`#${r.profit_rank}`} color={rankColor(r.profit_rank)} size="small" />
                </TableCell>
                <TableCell>Block {r.field_block_id}</TableCell>
                <TableCell align="right">
                  ${Number(r.projected_profit ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default ProfitRankingTable;
