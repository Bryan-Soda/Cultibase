import React from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Chip, Box,
} from '@mui/material';

/**
 * Props:
 *   crews — Array of { id, supervisor, field_id, work_date, members[] }
 */
const CrewsTable = ({ crews = [] }) => (
  <Paper sx={{ overflow: 'hidden' }}>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Crews
    </Typography>
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Crew #</TableCell>
            <TableCell>Supervisor</TableCell>
            <TableCell>Field</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Members</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {crews.map((c) => (
            <TableRow key={c.id} hover>
              <TableCell>{c.id}</TableCell>
              <TableCell>{c.supervisor}</TableCell>
              <TableCell>Block {c.field_id}</TableCell>
              <TableCell>{c.work_date}</TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {c.members.map((m, i) => (
                    <Chip key={i} label={m} size="small" variant="outlined" />
                  ))}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
);

export default CrewsTable;
