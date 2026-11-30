import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';

/**
 * Props:
 *   blocks — Array of { id, acreage, manager, crewCount }
 */
const FieldBlocksTable = ({ blocks = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Field Blocks
    </Typography>
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Block #</TableCell>
            <TableCell>Manager</TableCell>
            <TableCell align="right">Acreage</TableCell>
            <TableCell align="right">Crews</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {blocks.map((b) => (
            <TableRow key={b.id} hover>
              <TableCell>{b.id}</TableCell>
              <TableCell>{b.manager}</TableCell>
              <TableCell align="right">{b.acreage}</TableCell>
              <TableCell align="right">{b.crewCount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default FieldBlocksTable;
