import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';

/**
 * Props:
 *   varieties — Array of { id, variety_name, est_yield_lbs_per_acre, est_profit_per_lb }
 */
const AlmondVarietiesTable = ({ varieties = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Almond Varieties
    </Typography>
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Variety</TableCell>
            <TableCell align="right">Est. Yield (lbs/acre)</TableCell>
            <TableCell align="right">Est. Profit ($/lb)</TableCell>
            <TableCell align="right">Revenue / Acre</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {varieties.map((v) => (
            <TableRow key={v.id} hover>
              <TableCell>{v.variety_name}</TableCell>
              <TableCell align="right">{v.est_yield_lbs_per_acre.toLocaleString()}</TableCell>
              <TableCell align="right">${v.est_profit_per_lb.toFixed(2)}</TableCell>
              <TableCell align="right">
                ${(v.est_yield_lbs_per_acre * v.est_profit_per_lb).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default AlmondVarietiesTable;
