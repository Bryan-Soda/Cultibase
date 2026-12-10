import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Divider,
  Alert,
  CircularProgress,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Snackbar,
} from '@mui/material';
import {
  Landscape,
  WarningAmber,
  Groups,
  LocalFlorist,
  Visibility,
  ArrowBack,
} from '@mui/icons-material';

import Navbar from '../components/Navbar';
import StatsCardRow from '../components/StatsCardRow';
import AlmondVarietiesTable from '../components/AlmondVarietiesTable';
import SystemUsersTable from '../components/SystemUsersTable';
import {
  getAdminStockAlerts,
  getAdminRanches,
  getAdminUsers,
  getAlmonds,
  createAdminUser,
} from '../api/ranchApi';

const DEFAULT_ADMIN_ID = '31';

const getInitialAdminId = () => {
  const storedRole = localStorage.getItem('role');
  const storedId = localStorage.getItem('userId');
  if (storedRole === 'Admin' && storedId && Number.isInteger(Number(storedId))) {
    return String(storedId);
  }
  return DEFAULT_ADMIN_ID;
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [adminUserId] = useState(getInitialAdminId);

  const [stockAlerts, setStockAlerts] = useState([]);
  const [ranches, setRanches] = useState([]);
  const [users, setUsers] = useState([]);
  const [almonds, setAlmonds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [maximizedWidget, setMaximizedWidget] = useState(null);

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const loadAdminData = useCallback(async (targetAdminId) => {
    setLoading(true);
    setError('');
    try {
      const [alertsData, ranchesData, usersData, almondsData] = await Promise.all([
        getAdminStockAlerts(targetAdminId),
        getAdminRanches(targetAdminId),
        getAdminUsers(targetAdminId),
        getAlmonds(),
      ]);
      setStockAlerts(alertsData || []);
      setRanches(ranchesData || []);
      setUsers(usersData || []);
      setAlmonds(almondsData || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const [alertsData, ranchesData, usersData, almondsData] = await Promise.all([
          getAdminStockAlerts(adminUserId),
          getAdminRanches(adminUserId),
          getAdminUsers(adminUserId),
          getAlmonds(),
        ]);
        if (cancelled) return;
        setStockAlerts(alertsData || []);
        setRanches(ranchesData || []);
        setUsers(usersData || []);
        setAlmonds(almondsData || []);
        setError('');
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load admin dashboard.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [adminUserId]);

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('fullName');
    navigate('/');
  };

  const handleAddUser = async (payload) => {
    const created = await createAdminUser(adminUserId, payload);
    await loadAdminData(adminUserId);
    showToast(`Created ${created.role} account for ${created.full_name}.`);
  };

  const handleMasquerade = (ownerId) => {
    if (ownerId) {
      navigate(`/dashboard-test?ownerId=${ownerId}`);
    } else {
      navigate('/dashboard-test');
    }
  };

  const adminDisplayName = useMemo(() => {
    const matched = users.find((u) => String(u.id) === String(adminUserId));
    if (matched?.full_name) return `Admin: ${matched.full_name}`;
    if (localStorage.getItem('role') === 'Admin' && localStorage.getItem('fullName')) {
      return `Admin: ${localStorage.getItem('fullName')}`;
    }
    return `Admin #${adminUserId}`;
  }, [users, adminUserId]);

  const stats = [
    {
      label: 'Total Ranches',
      value: ranches.length,
      icon: <Landscape />,
      color: '#2e7d32',
    },
    {
      label: 'Ranches With Low Stock',
      value: stockAlerts.length,
      icon: <WarningAmber />,
      color: '#e65100',
    },
    {
      label: 'Registered Users',
      value: users.length,
      icon: <Groups />,
      color: '#1565c0',
    },
    {
      label: 'Almond Varieties',
      value: almonds.length,
      icon: <LocalFlorist />,
      color: '#6a1b9a',
    },
  ];

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh' }}>
      <Navbar
        ranchName="Cultibase Admin"
        userName={adminDisplayName}
        onLogout={handleLogout}
      />

      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Page heading & admin ID selector */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Admin Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              System-wide overview and user directory.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }} />
        </Box>

        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => loadAdminData(adminUserId)}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading && ranches.length === 0 && users.length === 0 && !error ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : maximizedWidget === 'users' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Focused Widget — System Users
              </Typography>
            </Box>
            <SystemUsersTable
              users={users}
              isMaximized
              onToggleMaximize={() => setMaximizedWidget(null)}
              onAddUser={handleAddUser}
              onMasquerade={handleMasquerade}
            />
          </Box>
        ) : (
          <>
            <StatsCardRow stats={stats} />

            <Divider />

            {/* Low Stock Alerts */}
            <Paper sx={{ overflow: 'hidden' }}>
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Low Stock Alerts
                </Typography>
                <Chip
                  label={`${stockAlerts.length} ranch${stockAlerts.length === 1 ? '' : 'es'} in need of alerts`}
                  color={stockAlerts.length > 0 ? 'warning' : 'success'}
                  size="small"
                />
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Ranch</TableCell>
                      <TableCell>Owner</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell align="right">Low Stock Items</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stockAlerts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                            No low stock alerts found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      stockAlerts.map((alert) => (
                        <TableRow key={`${alert.owner_id}-${alert.ranch_id}`} hover>
                          <TableCell>
                            {alert.ranch_name} (Ranch #{alert.ranch_id})
                          </TableCell>
                          <TableCell>{alert.full_name}</TableCell>
                          <TableCell>{alert.email}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={alert.low_stock_count}
                              color="warning"
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="outlined"
                              color='warning'
                              startIcon={<Visibility />}
                            >
                              Notify
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* All Ranches & Owners */}
            <Paper sx={{ overflow: 'hidden' }}>
              <Typography variant="h6" sx={{ p: 2, fontWeight: 600 }}>
                All Ranches
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Ranch</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Owner</TableCell>
                      <TableCell align="right">Total Acreage</TableCell>
                      <TableCell align="right">Fields</TableCell>
                      <TableCell align="right">Workers</TableCell>
                      <TableCell align="right">Low Stock</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ranches.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                            No ranches found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      ranches.map((ranch) => (
                        <TableRow key={ranch.ranch_id} hover>
                          <TableCell>
                            {ranch.ranch_name} (#{ranch.ranch_id})
                          </TableCell>
                          <TableCell>{ranch.location}</TableCell>
                          <TableCell>
                            {ranch.owner_name} ({ranch.owner_email})
                          </TableCell>
                          <TableCell align="right">
                            {Number(ranch.total_acreage ?? 0).toLocaleString()}
                          </TableCell>
                          <TableCell align="right">{ranch.field_block_count}</TableCell>
                          <TableCell align="right">{ranch.worker_count}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={ranch.low_stock_count}
                              color={ranch.low_stock_count > 0 ? 'warning' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Visibility />}
                              onClick={() => handleMasquerade(ranch.owner_id)}
                            >
                              Masquerade
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            {/* Two-column section: Users Directory + Almond Varieties */}
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 500px' }}>
                <SystemUsersTable
                  users={users}
                  onToggleMaximize={() => setMaximizedWidget('users')}
                  onAddUser={handleAddUser}
                onMasquerade={handleMasquerade}  
                />
              </Box>
            </Box>
          </>
        )}
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminDashboard;
