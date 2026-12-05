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
          {varieties.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} align="center">
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No almond varieties found.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            varieties.map((v) => {
              const yieldPerAcre = Number(v.est_yield_lbs_per_acre ?? 0);
              const profitPerLb = Number(v.est_profit_per_lb ?? 0);
              return (
                <TableRow key={v.id} hover>
                  <TableCell>{v.variety_name}</TableCell>
                  <TableCell align="right">{yieldPerAcre.toLocaleString()}</TableCell>
                  <TableCell align="right">${profitPerLb.toFixed(2)}</TableCell>
                  <TableCell align="right">
                    ${(yieldPerAcre * profitPerLb).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default AlmondVarietiesTable;
