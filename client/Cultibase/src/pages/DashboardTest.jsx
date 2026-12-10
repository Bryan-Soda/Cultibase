import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Divider,
  Alert,
  CircularProgress,
  Button,
  TextField,
  Snackbar,
} from '@mui/material';
import {
  Landscape,
  Agriculture,
  Inventory2,
  Groups,
  // LocalFlorist,
  Refresh,
  AdminPanelSettings,
  ArrowBack,
  PersonAdd,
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
import InviteUserDialog from '../components/InviteUserDialog';
import RecentApplicationsTable from '../components/RecentApplicationsTable';

// ── API ──
import {
  getOwnerRanch,
  getRanchSummary,
  getRanchStaff,
  getInventory,
  getWorkers,
  getCrews,
  getProducts,
  getAlmonds,
  getProfitRanking,
  getApplications,
  getFieldPlantings,
  getActiveFields,
  getUnplantedAlmonds,
  getInventoryByCategory,
  inviteUser,
  addWorker,
  updateWorker,
  deleteWorker,
  addField,
  updateField,
  deleteField,
  addFieldPlanting,
  updateFieldPlanting,
  deleteFieldPlanting,
  addCrew,
  updateCrew,
  deleteCrew,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from '../api/ranchApi';

const DEFAULT_OWNER_ID = '3';

const getInitialOwnerId = (searchParams) => {
  const paramId = searchParams?.get('ownerId');
  if (paramId && Number.isInteger(Number(paramId)) && Number(paramId) > 0) {
    return String(Number(paramId));
  }
  const storedRole = localStorage.getItem('role');
  const storedId = localStorage.getItem('userId');
  if (storedRole === 'Owner' && storedId && Number.isInteger(Number(storedId))) {
    return String(storedId);
  }
  return DEFAULT_OWNER_ID;
};

const DashboardTest = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [ownerUserId, setOwnerUserId] = useState(() => getInitialOwnerId(searchParams));
  const [ownerInput, setOwnerInput] = useState(() => getInitialOwnerId(searchParams));

  const [ranchInfo, setRanchInfo] = useState(null);
  const [fieldBlocks, setFieldBlocks] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [crews, setCrews] = useState([]);
  const [staff, setStaff] = useState([]);
  const [almondVarieties, setAlmondVarieties] = useState([]);
  const [products, setProducts] = useState([]);
  const [fieldProfitRanking, setFieldProfitRanking] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [maximizedWidget, setMaximizedWidget] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitedStaff, setInvitedStaff] = useState([]);

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const refreshRanchCollections = useCallback(async (ranchId) => {
    const [
      summaryData,
      inventoryData,
      workersData,
      crewsData,
      staffData,
      rankingData,
      applicationsData,
      productsData,
      almondsData,
    ] = await Promise.all([
      getRanchSummary(ranchId),
      getInventory(ranchId),
      getWorkers(ranchId),
      getCrews(ranchId),
      getRanchStaff(ranchId),
      getProfitRanking(ranchId),
      getApplications(ranchId),
      getProducts(),
      getAlmonds(),
    ]);

    setRanchInfo((prev) => ({
      ...(prev || {}),
      ranch_id: summaryData.ranch_id,
      ranch_name: summaryData.ranch_name,
      location: summaryData.location,
      total_acreage: summaryData.total_acreage,
    }));
    setFieldBlocks(summaryData.field_blocks || []);
    setInventoryItems(inventoryData || []);
    setWorkers(workersData || []);
    setCrews(crewsData || []);
    setStaff(staffData || []);
    setFieldProfitRanking(rankingData || []);
    setRecentApplications(applicationsData || []);
    setProducts(productsData || []);
    setAlmondVarieties(almondsData || []);
  }, []);

  const loadDashboard = useCallback(async (targetOwnerId) => {
    setLoading(true);
    setError('');
    try {
      const ranch = await getOwnerRanch(targetOwnerId);
      setRanchInfo(ranch);
      await refreshRanchCollections(ranch.ranch_id);
    } catch (err) {
      setError(err.message || 'Failed to load ranch dashboard.');
    } finally {
      setLoading(false);
    }
  }, [refreshRanchCollections]);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const ranch = await getOwnerRanch(ownerUserId);
        if (cancelled) return;
        setRanchInfo(ranch);
        await refreshRanchCollections(ranch.ranch_id);
        if (!cancelled) setError('');
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load ranch dashboard.');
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
  }, [ownerUserId, refreshRanchCollections]);

  const handleOwnerSwitch = (e) => {
    e.preventDefault();
    const parsed = Number(ownerInput);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setError('Owner User ID must be a positive integer.');
      return;
    }
    setLoading(true);
    setError('');
    setOwnerUserId(String(parsed));
    setSearchParams({ ownerId: String(parsed) });
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('fullName');
    navigate('/');
  };

  const ranchId = ranchInfo?.ranch_id;

  const ownerDisplayName = useMemo(() => {
    const staffOwner = staff.find((s) => s.role === 'Owner');
    if (staffOwner?.full_name) return staffOwner.full_name;
    if (localStorage.getItem('role') === 'Owner' && localStorage.getItem('fullName')) {
      return localStorage.getItem('fullName');
    }
    return `Owner #${ownerUserId}`;
  }, [staff, ownerUserId]);

  const combinedStaff = useMemo(() => {
    const byId = new Map();
    staff.forEach((s) => byId.set(s.id, s));
    invitedStaff.forEach((s) => {
      if (!byId.has(s.id)) byId.set(s.id, s);
    });
    return Array.from(byId.values());
  }, [staff, invitedStaff]);

  const managers = useMemo(
    () => combinedStaff.filter((s) => s.role === 'Manager'),
    [combinedStaff],
  );

  const supervisors = useMemo(
    () => combinedStaff.filter((s) => s.role === 'Supervisor'),
    [combinedStaff],
  );

  // ── Mutation handlers ──

  const handleInviteUser = async (payload) => {
    const created = await inviteUser(ownerUserId, payload);
    setInvitedStaff((prev) => [...prev, created]);
    showToast(`Invited ${created.full_name} as ${created.role} (ID: ${created.id}).`);
  };

  const handleAddWorker = async (payload) => {
    await addWorker(ranchId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Worker added.');
  };

  const handleUpdateWorker = async (workerId, payload) => {
    await updateWorker(workerId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Worker updated.');
  };

  const handleDeleteWorker = async (workerId) => {
    await deleteWorker(workerId);
    await refreshRanchCollections(ranchId);
    showToast('Worker deleted.');
  };

  const handleAddField = async (payload) => {
    await addField(ranchId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Field block added.');
  };

  const handleUpdateField = async (fieldId, payload) => {
    await updateField(fieldId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Field block updated.');
  };

  const handleDeleteField = async (fieldId) => {
    await deleteField(fieldId);
    await refreshRanchCollections(ranchId);
    showToast('Field block deleted.');
  };

  const handleAddPlanting = async (fieldId, payload) => {
    await addFieldPlanting(fieldId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Field planting added.');
  };

  const handleUpdatePlanting = async (plantingId, payload) => {
    await updateFieldPlanting(plantingId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Field planting updated.');
  };

  const handleDeletePlanting = async (plantingId) => {
    await deleteFieldPlanting(plantingId);
    await refreshRanchCollections(ranchId);
    showToast('Field planting deleted.');
  };

  const handleAddCrew = async (payload) => {
    await addCrew(ranchId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Crew added.');
  };

  const handleUpdateCrew = async (crewId, payload) => {
    await updateCrew(crewId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Crew updated.');
  };

  const handleDeleteCrew = async (crewId) => {
    await deleteCrew(crewId);
    await refreshRanchCollections(ranchId);
    showToast('Crew deleted.');
  };

  const handleAddInventory = async (payload) => {
    await addInventoryItem(ranchId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Inventory item added.');
  };

  const handleUpdateInventory = async (inventoryId, payload) => {
    await updateInventoryItem(inventoryId, payload);
    await refreshRanchCollections(ranchId);
    showToast('Inventory item updated.');
  };

  const handleDeleteInventory = async (inventoryId) => {
    await deleteInventoryItem(inventoryId);
    await refreshRanchCollections(ranchId);
    showToast('Inventory item deleted.');
  };

  const stats = [
    {
      label: 'Total Acreage',
      value: ranchInfo?.total_acreage ?? 0,
      icon: <Landscape />,
      color: '#2e7d32',
    },
    {
      label: 'Field Blocks',
      value: fieldBlocks.length,
      icon: <Agriculture />,
      color: '#1565c0',
    },
    {
      label: 'Inventory Items',
      value: inventoryItems.length,
      icon: <Inventory2 />,
      color: '#e65100',
    },
    {
      label: 'Workers',
      value: workers.length,
      icon: <Groups />,
      color: '#6a1b9a',
    },
    // {
    //   label: 'Almond Varieties',
    //   value: almondVarieties.length,
    //   icon: <LocalFlorist />,
    //   color: '#c62828',
    // },
  ];

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh' }}>
      {/* ── Top Nav ── */}
      <Navbar
        ranchName={ranchInfo?.ranch_name || 'Cultibase'}
        userName={("Masquerading as: " + ownerDisplayName)}
        actions={
          <>
            <Button
              color="inherit"
              size="small"
              variant="outlined"
              startIcon={<PersonAdd />}
              onClick={() => setInviteOpen(true)}
            >
              Invite
            </Button>
            <Button
              color="inherit"
              size="small"
              variant="outlined"
              startIcon={<AdminPanelSettings />}
              onClick={() => navigate('/admin')}
            >
              Admin Page
            </Button>
          </>
        }
        onLogout={handleLogout}
      />

      {/* ── Main Content ── */}
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Page heading & owner selector */}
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
              Owner Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {ranchInfo
                ? `${ranchInfo.location} — Live Ranch Management (Ranch #${ranchInfo.ranch_id})`
                : 'Connecting to ranch API...'}
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleOwnerSwitch}
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <TextField
              label="Owner ID"
              type="number"
              size="small"
              value={ownerInput}
              onChange={(e) => setOwnerInput(e.target.value)}
              inputProps={{ min: 1, step: 1 }}
              sx={{ width: 110, bgcolor: 'white' }}
            />
            <Button type="submit" variant="outlined" size="medium" disabled={loading}>
              Load Ranch
            </Button>
            <Button
              variant="text"
              size="medium"
              startIcon={<Refresh />}
              onClick={() => loadDashboard(ownerUserId)}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => loadDashboard(ownerUserId)}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading && !ranchInfo ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : maximizedWidget === 'inventory' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Focused Widget — Inventory
              </Typography>
            </Box>
            <InventoryTable
              key={`inventory-max-${ranchId}`}
              items={inventoryItems}
              products={products}
              onAdd={ranchId ? handleAddInventory : undefined}
              onUpdate={ranchId ? handleUpdateInventory : undefined}
              onDelete={ranchId ? handleDeleteInventory : undefined}
              ranchId={ranchId}
              isMaximized
              onToggleMaximize={() => setMaximizedWidget(null)}
              onLoadByCategory={getInventoryByCategory}
            />
          </Box>
        ) : maximizedWidget === 'fields' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Focused Widget — Field Blocks
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<ArrowBack />}
                onClick={() => setMaximizedWidget(null)}
              >
                Back to Dashboard
              </Button>
            </Box>
            <FieldBlocksTable
              key={`fields-max-${ranchId}`}
              blocks={fieldBlocks}
              managers={managers}
              almonds={almondVarieties}
              onAdd={ranchId ? handleAddField : undefined}
              onUpdate={ranchId ? handleUpdateField : undefined}
              onDelete={ranchId ? handleDeleteField : undefined}
              onLoadPlantings={getFieldPlantings}
              onAddPlanting={ranchId ? handleAddPlanting : undefined}
              onUpdatePlanting={ranchId ? handleUpdatePlanting : undefined}
              onDeletePlanting={ranchId ? handleDeletePlanting : undefined}
              ranchId={ranchId}
              isMaximized
              onToggleMaximize={() => setMaximizedWidget(null)}
              onLoadActiveFields={getActiveFields}
            />
          </Box>
        ) : maximizedWidget === 'almonds' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Focused Widget — Almond Varieties
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<ArrowBack />}
                onClick={() => setMaximizedWidget(null)}
              >
                Back to Dashboard
              </Button>
            </Box>
            <AlmondVarietiesTable
              key={`almonds-${ranchId}`}
              varieties={almondVarieties}
              ranchId={ranchId}
              isMaximized
              onToggleMaximize={() => setMaximizedWidget(null)}
              onLoadUnplantedAlmonds={getUnplantedAlmonds}
            />
          </Box>
        ) : (
          <>
            {/* ── Stat cards ── */}
            <StatsCardRow stats={stats} />

            <Divider />

            {/* ── Two-column section: Inventory + Workers ── */}
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ flex: '2 1 500px' }}>
                <InventoryTable
                  key={`inventory-${ranchId}`}
                  items={inventoryItems}
                  products={products}
                  onAdd={ranchId ? handleAddInventory : undefined}
                  onUpdate={ranchId ? handleUpdateInventory : undefined}
                  onDelete={ranchId ? handleDeleteInventory : undefined}
                  ranchId={ranchId}
                  onToggleMaximize={() => setMaximizedWidget('inventory')}
                  onLoadByCategory={getInventoryByCategory}
                />
              </Box>
              <Box sx={{ flex: '1 1 280px' }}>
                <WorkersList
                  workers={workers}
                  onAdd={ranchId ? handleAddWorker : undefined}
                  onUpdate={ranchId ? handleUpdateWorker : undefined}
                  onDelete={ranchId ? handleDeleteWorker : undefined}
                />
              </Box>
            </Box>

            {/* ── Two-column section: Field Blocks + Profit Ranking ── */}
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ flex: '1 1 400px' }}>
                <FieldBlocksTable
                  key={`fields-${ranchId}`}
                  blocks={fieldBlocks}
                  managers={managers}
                  almonds={almondVarieties}
                  onAdd={ranchId ? handleAddField : undefined}
                  onUpdate={ranchId ? handleUpdateField : undefined}
                  onDelete={ranchId ? handleDeleteField : undefined}
                  onLoadPlantings={getFieldPlantings}
                  onAddPlanting={ranchId ? handleAddPlanting : undefined}
                  onUpdatePlanting={ranchId ? handleUpdatePlanting : undefined}
                  onDeletePlanting={ranchId ? handleDeletePlanting : undefined}
                  ranchId={ranchId}
                  onToggleMaximize={() => setMaximizedWidget('fields')}
                  onLoadActiveFields={getActiveFields}
                />
              </Box>
              <Box sx={{ flex: '1 1 400px' }}>
                <ProfitRankingTable rankings={fieldProfitRanking} />
              </Box>
            </Box>

            {/* ── Almond Varieties ── */}
            <AlmondVarietiesTable
              key={`almonds-${ranchId}`}
              varieties={almondVarieties}
              ranchId={ranchId}
              onToggleMaximize={() => setMaximizedWidget('almonds')}
              onLoadUnplantedAlmonds={getUnplantedAlmonds}
            />

            {/* ── Crews ── */}
            <CrewsTable
              crews={crews}
              fields={fieldBlocks}
              supervisors={supervisors}
              workers={workers}
              onAdd={ranchId ? handleAddCrew : undefined}
              onUpdate={ranchId ? handleUpdateCrew : undefined}
              onDelete={ranchId ? handleDeleteCrew : undefined}
            />

            {/* ── Recent Applications ── */}
            {/* <RecentApplicationsTable applications={recentApplications} /> */}
          </>
        )}
      </Box>

      <InviteUserDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInviteUser}
      />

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

export default DashboardTest;
