import React from 'react';
import {
  Paper, Typography, List, ListItem, ListItemText,
  ListItemIcon, Chip, Divider,
} from '@mui/material';
import { Person } from '@mui/icons-material';

/**
 * Props:
 *   workers — Array of { id, full_name, hourly_rate, able_to_spray }
 */
const WorkersList = ({ workers = [] }) => (
  <Paper>
    <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
      Workers
    </Typography>
    <Divider />
    <List dense sx={{ maxHeight: 350, overflow: 'auto' }}>
      {workers.map((w) => (
        <ListItem key={w.id} secondaryAction={
          w.able_to_spray && <Chip label="Spray Cert." size="small" color="info" />
        }>
          <ListItemIcon><Person /></ListItemIcon>
          <ListItemText
            primary={w.full_name}
            secondary={`$${w.hourly_rate.toFixed(2)} / hr`}
          />
        </ListItem>
      ))}
    </List>
  </Paper>
);

export default WorkersList;
