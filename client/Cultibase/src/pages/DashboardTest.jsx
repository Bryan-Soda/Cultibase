import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import {
  Landscape, Agriculture, Inventory2, Groups, LocalFlorist,
} from '@mui/icons-material';

// ── Components ──
import Navbar from '../components/Navbar';
import StatsCardRow from '../components/StatsCardRow';
import InventoryTable from '../components/InventoryTable';
import FieldBlocksTable from '../components/FieldBlocksTable';
import WorkersList from '../components/WorkersList';
import ProfitRankingTable from '../components/ProfitRankingTable';
import AlmondVarietiesTable from '../components/AlmondVarietiesTable';
import CrewsTable from '../components/CrewsTable';
import RecentApplicationsTable from '../components/RecentApplicationsTable';

// ── Mock data (no backend calls) ──
import {
  ranchInfo, fieldBlocks, inventoryItems, workers,
  almondVarieties, fieldProfitRanking, crews, recentApplications,
} from '../data/mockData';

const DashboardTest = () => {
  const stats = [
    { label: 'Total Acreage',    value: ranchInfo.total_acreage, icon: <Landscape />,    color: '#2e7d32' },
    { label: 'Field Blocks',     value: fieldBlocks.length,      icon: <Agriculture />,  color: '#1565c0' },
    { label: 'Inventory Items',  value: inventoryItems.length,   icon: <Inventory2 />,   color: '#e65100' },
    { label: 'Workers',          value: workers.length,           icon: <Groups />,       color: '#6a1b9a' },
    { label: 'Almond Varieties', value: almondVarieties.length,   icon: <LocalFlorist />, color: '#c62828' },
  ];

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh' }}>
      {/* ── Top Nav ── */}
      <Navbar ranchName={ranchInfo.ranch_name} userName="Bryan Soto" />

      {/* ── Main Content ── */}
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* Page heading */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {ranchInfo.location} — Component preview (mock data)
          </Typography>
        </Box>

        {/* ── Stat cards ── */}
        <StatsCardRow stats={stats} />

        <Divider />

        {/* ── Two-column section: Inventory + Workers ── */}
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '2 1 500px' }}>
            <InventoryTable items={inventoryItems} />
          </Box>
          <Box sx={{ flex: '1 1 280px' }}>
            <WorkersList workers={workers} />
          </Box>
        </Box>

        {/* ── Two-column section: Field Blocks + Profit Ranking ── */}
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 400px' }}>
            <FieldBlocksTable blocks={fieldBlocks} />
          </Box>
          <Box sx={{ flex: '1 1 400px' }}>
            <ProfitRankingTable rankings={fieldProfitRanking} />
          </Box>
        </Box>

        {/* ── Almond Varieties ── */}
        <AlmondVarietiesTable varieties={almondVarieties} />

        {/* ── Crews ── */}
        <CrewsTable crews={crews} />

        {/* ── Recent Applications ── */}
        <RecentApplicationsTable applications={recentApplications} />
      </Box>
    </Box>
  );
};

export default DashboardTest;
