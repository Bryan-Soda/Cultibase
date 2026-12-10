import React, { useMemo, useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Button,
  IconButton,
  Tooltip,
  TextField,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  InputAdornment,
} from '@mui/material';
import {
  OpenInFull,
  CloseFullscreen,
  PersonAdd,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';

const ROLE_COLORS = {
  Owner: 'success',
  Manager: 'primary',
  Supervisor: 'secondary',
  Admin: 'warning',
};

const USER_ROLES = ['Owner', 'Manager', 'Supervisor', 'Admin'];

/**
 * Props:
 *   users            — Array of { id, full_name, email, role }
 *   isMaximized      — boolean whether widget is maximized
 *   onToggleMaximize — () => void
 *   onAddUser        — async ({ full_name, email, role, password }) => void
 *   onMasquerade     — (ownerId) => void
 */
const SystemUsersTable = ({
  users = [],
  isMaximized = false,
  onToggleMaximize,
  onAddUser,
  onMasquerade,
}) => {
  const [roleFilter, setRoleFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Manager');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const roleCounts = useMemo(() => {
    const counts = { All: users.length, Owner: 0, Manager: 0, Supervisor: 0, Admin: 0 };
    users.forEach((u) => {
      if (counts[u.role] !== undefined) {
        counts[u.role] += 1;
      }
    });
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (isMaximized && searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesId = String(u.id).includes(q);
        const matchesName = String(u.full_name || '').toLowerCase().includes(q);
        const matchesEmail = String(u.email || '').toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesEmail) return false;
      }
      return true;
    });
  }, [users, roleFilter, isMaximized, searchQuery]);

  const openAddDialog = () => {
    setFullName('');
    setEmail('');
    setRole('Manager');
    setPassword('');
    setShowPassword(false);
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('A valid email address is required.');
      return;
    }
    if (!USER_ROLES.includes(role)) {
      setFormError('Please select a valid role.');
      return;
    }
    if (!password.trim()) {
      setFormError('Password is required.');
      return;
    }

    setSaving(true);
    try {
      await onAddUser({
        full_name: fullName.trim(),
        email: email.trim(),
        role,
        password,
      });
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to create user.');
    } finally {
      setSaving(false);
    }
  };

  const handleMaximizeClick = () => {
    if (isMaximized) {
      setSearchQuery('');
    }
    if (onToggleMaximize) onToggleMaximize();
  };

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          p: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          System Users
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {!isMaximized && (
            <TextField
              select
              label="Filter Role"
              size="small"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="All">All Roles</MenuItem>
              {USER_ROLES.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          )}
          {onAddUser && (
            <Button
              size="small"
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={openAddDialog}
              sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
            >
              Add User
            </Button>
          )}
          {onToggleMaximize && (
            <Tooltip title={isMaximized ? 'Minimize widget' : 'Maximize widget'}>
              <IconButton
                size="small"
                aria-label={isMaximized ? 'minimize system users widget' : 'maximize system users widget'}
                onClick={handleMaximizeClick}
              >
                {isMaximized ? <CloseFullscreen fontSize="small" /> : <OpenInFull fontSize="small" />}
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {isMaximized && (
        <>
          <Divider />
          <Box
            sx={{
              p: 2,
              bgcolor: '#fafafa',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {['All', ...USER_ROLES].map((r) => (
                  <Button
                    key={r}
                    size="small"
                    variant={roleFilter === r ? 'contained' : 'outlined'}
                    onClick={() => setRoleFilter(r)}
                  >
                    {r === 'All' ? 'All Roles' : r} ({roleCounts[r] ?? 0})
                  </Button>
                ))}
              </Box>

              <TextField
                size="small"
                label="Search ID, name, or email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ minWidth: 240, bgcolor: 'white' }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Chip
                label={`Showing: ${filteredUsers.length} user${filteredUsers.length === 1 ? '' : 's'}`}
                size="small"
              />
              {roleFilter !== 'All' && (
                <Chip
                  label={`Role: ${roleFilter}`}
                  size="small"
                  color={ROLE_COLORS[roleFilter] || 'default'}
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
          <Divider />
        </>
      )}

      <TableContainer sx={{ maxHeight: isMaximized ? 560 : 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Full Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No users found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.id}</TableCell>
                  <TableCell>{u.full_name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.role}
                      color={ROLE_COLORS[u.role] || 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">

                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={formOpen} onClose={saving ? undefined : () => setFormOpen(false)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>Add New User</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              fullWidth
              required
              autoFocus
            />

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
            />

            <TextField
              select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              fullWidth
              required
            >
              {USER_ROLES.map((r) => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      aria-label="toggle password visibility"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' } }}
            >
              {saving ? 'Creating...' : 'Create User'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Paper>
  );
};

export default SystemUsersTable;

