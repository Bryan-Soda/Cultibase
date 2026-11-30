import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Chip,
} from '@mui/material';

const statusChip = (stock, threshold) => {
  if (stock < threshold) return <Chip label="Critical" color="error" size="small" />;
  if (stock < threshold * 1.1) return <Chip label="Low" color="warning" size="small" />;
  return <Chip label="Healthy" color="success" size="small" />;
};

/**
 * Props:
 *   items — Array of { id, product_name, category, current_stock, threshold, unit }
 */
const InventoryTable = ({ items = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Inventory
    </Typography>
    <TableContainer sx={{ maxHeight: 400 }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Product</TableCell>
            <TableCell>Category</TableCell>
            <TableCell align="right">Stock</TableCell>
            <TableCell align="right">Threshold</TableCell>
            <TableCell align="center">Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id} hover>
              <TableCell>{row.product_name}</TableCell>
              <TableCell sx={{ textTransform: 'capitalize' }}>{row.category}</TableCell>
              <TableCell align="right">
                {row.current_stock} {row.unit}
              </TableCell>
              <TableCell align="right">
                {row.threshold} {row.unit}
              </TableCell>
              <TableCell align="center">{statusChip(row.current_stock, row.threshold)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default InventoryTable;
