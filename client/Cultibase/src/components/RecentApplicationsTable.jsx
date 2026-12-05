import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Chip,
} from '@mui/material';

/**
 * Props:
 *   applications — Array of { id, product, applicant, field_id, amount, date, reentry_hrs }
 */
const RecentApplicationsTable = ({ applications = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Recent Chemical Applications
    </Typography>
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Product</TableCell>
            <TableCell>Applicant</TableCell>
            <TableCell>Field</TableCell>
            <TableCell align="right">Amount</TableCell>
            <TableCell align="center">Re-entry</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {applications.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} align="center">
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No recent chemical applications.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            applications.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell>{a.date}</TableCell>
                <TableCell>{a.product}</TableCell>
                <TableCell>{a.applicant}</TableCell>
                <TableCell>Block {a.field_id}</TableCell>
                <TableCell align="right">{a.amount}</TableCell>
                <TableCell align="center">
                  <Chip
                    label={`${a.reentry_hrs}h`}
                    size="small"
                    color={a.reentry_hrs >= 24 ? 'warning' : 'default'}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default RecentApplicationsTable;
