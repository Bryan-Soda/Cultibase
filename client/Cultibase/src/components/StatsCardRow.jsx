import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

/**
 * Renders a horizontal row of summary stat cards.
 * Props:
 *   stats — Array of { label, value, icon?, color? }
 */
const StatsCardRow = ({ stats = [] }) => (
  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
    {stats.map((s, i) => (
      <Card
        key={i}
        sx={{
          flex: '1 1 200px',
          minWidth: 180,
          borderTop: `4px solid ${s.color || '#2e7d32'}`,
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            {s.icon && <Box sx={{ color: s.color || '#2e7d32' }}>{s.icon}</Box>}
            <Typography variant="body2" color="text.secondary">
              {s.label}
            </Typography>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {s.value}
          </Typography>
        </CardContent>
      </Card>
    ))}
  </Box>
);

export default StatsCardRow;
