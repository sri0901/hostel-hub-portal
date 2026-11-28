import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, Navigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  ArrowBack as BackIcon,
  DeleteOutline as DeleteIcon,
  DownloadOutlined as DownloadIcon,
  EditOutlined as EditIcon,
  PersonAddAlt1 as InviteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import Navbar from '@/components/Navbar';
import { invitationService } from '@/services/invitationService';
import { HostelResource, hostelService } from '@/services/hostelService';

type ModuleKey = 'rooms' | 'residents' | 'bookings' | 'billing' | 'documents' | 'analytics';
type ModuleRecord = Record<string, unknown> & { id: string };
type FieldType = 'text' | 'number' | 'date' | 'select' | 'file';

interface FieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  source?: HostelResource;
  labelKey?: string;
  defaultValue?: string | number;
}

interface ModuleConfig {
  title: string;
  singular: string;
  description: string;
  resource: HostelResource;
  columns: Array<{ key: string; label: string }>;
  fields: FieldDefinition[];
}

type WorkspaceData = Record<HostelResource, ModuleRecord[]>;

const emptyWorkspace: WorkspaceData = {
  rooms: [],
  residents: [],
  bookings: [],
  invoices: [],
  payments: [],
  documents: [],
};

const moduleLinks: Array<{ key: Exclude<ModuleKey, 'analytics'>; label: string }> = [
  { key: 'rooms', label: 'Rooms' },
  { key: 'residents', label: 'Residents' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'billing', label: 'Billing' },
  { key: 'documents', label: 'Documents' },
];

const configs: Record<Exclude<ModuleKey, 'billing' | 'analytics'> | 'invoices' | 'payments', ModuleConfig> = {
  rooms: {
    title: 'Rooms & beds',
    singular: 'room',
    description: 'Track room availability, capacity and monthly rent.',
    resource: 'rooms',
    columns: [
      { key: 'roomNumber', label: 'Room' },
      { key: 'floor', label: 'Floor' },
      { key: 'roomType', label: 'Type' },
      { key: 'occupancy', label: 'Beds used' },
      { key: 'rentAmount', label: 'Monthly rent' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'roomNumber', label: 'Room number', type: 'text', required: true },
      { key: 'floor', label: 'Floor', type: 'number', required: true },
      { key: 'capacity', label: 'Bed capacity', type: 'number', required: true },
      { key: 'occupancy', label: 'Beds occupied', type: 'number', defaultValue: 0 },
      { key: 'roomType', label: 'Room type', type: 'select', required: true, options: ['single', 'double', 'triple', 'quad'] },
      { key: 'rentAmount', label: 'Monthly rent (INR)', type: 'number', required: true },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['available', 'occupied', 'maintenance'] },
      { key: 'amenities', label: 'Amenities (comma separated)', type: 'text' },
    ],
  },
  residents: {
    title: 'Residents',
    singular: 'resident',
    description: 'Maintain resident contact details and stay status.',
    resource: 'residents',
    columns: [
      { key: 'fullName', label: 'Resident' },
      { key: 'phone', label: 'Phone' },
      { key: 'roomId', label: 'Room' },
      { key: 'checkInDate', label: 'Check-in' },
      { key: 'status', label: 'Stay status' },
    ],
    fields: [
      { key: 'fullName', label: 'Full name', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'text', required: true },
      { key: 'phone', label: 'Phone', type: 'text', required: true },
      { key: 'roomId', label: 'Room', type: 'select', source: 'rooms', labelKey: 'roomNumber', required: true },
      { key: 'checkInDate', label: 'Check-in date', type: 'date', required: true },
      { key: 'checkOutDate', label: 'Check-out date', type: 'date' },
      { key: 'emergencyContact', label: 'Emergency contact', type: 'text' },
      { key: 'idProof', label: 'ID proof reference', type: 'text' },
      { key: 'status', label: 'Stay status', type: 'select', required: true, options: ['active', 'inactive', 'checkout-pending'] },
    ],
  },
  bookings: {
    title: 'Bookings',
    singular: 'booking',
    description: 'Review reservations, dates and booking status.',
    resource: 'bookings',
    columns: [
      { key: 'residentId', label: 'Resident' },
      { key: 'roomId', label: 'Room' },
      { key: 'checkInDate', label: 'Check-in' },
      { key: 'checkOutDate', label: 'Check-out' },
      { key: 'totalAmount', label: 'Total' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'residentId', label: 'Resident', type: 'select', source: 'residents', labelKey: 'fullName', required: true },
      { key: 'roomId', label: 'Room', type: 'select', source: 'rooms', labelKey: 'roomNumber', required: true },
      { key: 'checkInDate', label: 'Check-in date', type: 'date', required: true },
      { key: 'checkOutDate', label: 'Check-out date', type: 'date', required: true },
      { key: 'totalAmount', label: 'Total amount (INR)', type: 'number', required: true },
      { key: 'advancePaid', label: 'Advance paid (INR)', type: 'number', defaultValue: 0 },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['pending', 'confirmed', 'cancelled', 'completed'] },
    ],
  },
  invoices: {
    title: 'Invoices',
    singular: 'invoice',
    description: 'Issue charges and follow outstanding balances.',
    resource: 'invoices',
    columns: [
      { key: 'id', label: 'Invoice' },
      { key: 'residentId', label: 'Resident' },
      { key: 'description', label: 'Description' },
      { key: 'amount', label: 'Amount' },
      { key: 'paidAmount', label: 'Paid' },
      { key: 'balance', label: 'Balance' },
      { key: 'dueDate', label: 'Due date' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'residentId', label: 'Resident', type: 'select', source: 'residents', labelKey: 'fullName', required: true },
      { key: 'roomId', label: 'Room', type: 'select', source: 'rooms', labelKey: 'roomNumber', required: true },
      { key: 'description', label: 'Description', type: 'text', required: true },
      { key: 'amount', label: 'Amount (INR)', type: 'number', required: true },
      { key: 'dueDate', label: 'Due date', type: 'date', required: true },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['pending', 'partially-paid', 'paid', 'overdue'] },
    ],
  },
  payments: {
    title: 'Payments',
    singular: 'payment',
    description: 'Record payments and keep invoice balances current.',
    resource: 'payments',
    columns: [
      { key: 'transactionId', label: 'Transaction' },
      { key: 'residentId', label: 'Resident' },
      { key: 'invoiceId', label: 'Invoice' },
      { key: 'amount', label: 'Amount' },
      { key: 'paymentMethod', label: 'Method' },
      { key: 'paidDate', label: 'Paid on' },
    ],
    fields: [
      { key: 'invoiceId', label: 'Invoice', type: 'select', source: 'invoices', labelKey: 'description', required: true },
      { key: 'residentId', label: 'Resident', type: 'select', source: 'residents', labelKey: 'fullName', required: true },
      { key: 'amount', label: 'Amount (INR)', type: 'number', required: true },
      { key: 'paymentMethod', label: 'Method', type: 'select', required: true, options: ['cash', 'card', 'upi', 'bank-transfer'] },
      { key: 'transactionId', label: 'Transaction reference', type: 'text' },
      { key: 'status', label: 'Status', type: 'select', required: true, options: ['completed', 'pending', 'failed'] },
      { key: 'paidDate', label: 'Payment date', type: 'date', required: true },
    ],
  },
  documents: {
    title: 'Documents',
    singular: 'document',
    description: 'Keep resident document references together. Uploaded files are stored in this browser for the mock experience.',
    resource: 'documents',
    columns: [
      { key: 'name', label: 'Document' },
      { key: 'category', label: 'Category' },
      { key: 'residentId', label: 'Resident' },
      { key: 'fileName', label: 'File' },
      { key: 'uploadedAt', label: 'Added' },
    ],
    fields: [
      { key: 'name', label: 'Document name', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', required: true, options: ['Agreement', 'Identity', 'Payment receipt', 'Other'] },
      { key: 'residentId', label: 'Resident', type: 'select', source: 'residents', labelKey: 'fullName', required: true },
      { key: 'dataUrl', label: 'Choose a file (max 1 MB)', type: 'file' },
    ],
  },
};

const fetchWorkspaceData = async (): Promise<WorkspaceData> => {
  const [rooms, residents, bookings, invoices, payments, documents] = await Promise.all([
    hostelService.list<ModuleRecord>('rooms'),
    hostelService.list<ModuleRecord>('residents'),
    hostelService.list<ModuleRecord>('bookings'),
    hostelService.list<ModuleRecord>('invoices'),
    hostelService.list<ModuleRecord>('payments'),
    hostelService.list<ModuleRecord>('documents'),
  ]);

  return { rooms, residents, bookings, invoices, payments, documents };
};

const isModuleKey = (value: string): value is ModuleKey =>
  ['rooms', 'residents', 'bookings', 'billing', 'documents', 'analytics'].includes(value);

const formatCurrency = (value: unknown): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatCell = (key: string, value: unknown, row: ModuleRecord, workspace: WorkspaceData): string => {
  if (key === 'paidAmount' || key === 'balance') {
    const paid = workspace.payments
      .filter((payment) => payment.invoiceId === row.id && payment.status === 'completed')
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return formatCurrency(key === 'paidAmount' ? paid : Math.max(Number(row.amount || 0) - paid, 0));
  }
  if (key === 'roomId') {
    const room = workspace.rooms.find((item) => item.id === value);
    return room ? `Room ${room.roomNumber}` : String(value ?? '—');
  }
  if (key === 'residentId') {
    const resident = workspace.residents.find((item) => item.id === value);
    return resident ? String(resident.fullName) : String(value ?? '—');
  }
  if (key === 'invoiceId') {
    return String(value ?? '—').replace('invoice-', 'INV-');
  }
  if (key === 'occupancy') {
    return `${String(value ?? 0)} / ${String(row.capacity ?? 0)}`;
  }
  if (['rentAmount', 'totalAmount', 'advancePaid', 'amount'].includes(key)) {
    return formatCurrency(value);
  }
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  return value === undefined || value === null || value === '' ? '—' : String(value);
};

const statusColor = (value: unknown): 'success' | 'warning' | 'error' | 'default' => {
  if (['available', 'active', 'confirmed', 'paid', 'completed'].includes(String(value))) return 'success';
  if (['pending', 'partially-paid', 'checkout-pending', 'occupied'].includes(String(value))) return 'warning';
  if (['overdue', 'maintenance', 'cancelled', 'inactive', 'failed'].includes(String(value))) return 'error';
  return 'default';
};

const getFieldOptions = (field: FieldDefinition, workspace: WorkspaceData): Array<{ value: string; label: string }> => {
  if (field.options) {
    return field.options.map((value) => ({ value, label: value.replace(/-/g, ' ') }));
  }
  if (!field.source) {
    return [];
  }

  return workspace[field.source].map((record) => ({
    value: record.id,
    label: `${String(record[field.labelKey ?? 'id'] ?? record.id)}${field.source === 'rooms' ? ` · ${record.id}` : ''}`,
  }));
};

const Management = () => {
  const { module = '' } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [workspace, setWorkspace] = useState<WorkspaceData>(emptyWorkspace);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [billingTab, setBillingTab] = useState<'invoices' | 'payments'>('invoices');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ModuleRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [invitationUrl, setInvitationUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchWorkspaceData()
      .then((data) => {
        if (mounted) {
          setWorkspace(data);
          setLoadError('');
        }
      })
      .catch(() => {
        if (mounted) setLoadError('Could not load mock data. Check that the mock API is enabled.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, []);

  const validModule = isModuleKey(module);
  const moduleKey: ModuleKey = validModule ? module : 'rooms';
  const activeResource: HostelResource | null = moduleKey === 'analytics'
    ? null
    : moduleKey === 'billing'
      ? billingTab
      : moduleKey;
  const config = activeResource ? configs[activeResource] : null;

  const records = activeResource ? workspace[activeResource] : [];
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) => Object.entries(record).some(([key, value]) =>
      key !== 'dataUrl' &&
      String(Array.isArray(value) ? value.join(' ') : value ?? '').toLowerCase().includes(query)
    ));
  }, [records, search]);

  if (!validModule) {
    return <Navigate to="/dashboard" replace />;
  }

  const refreshWorkspace = async () => {
    const data = await fetchWorkspaceData();
    setWorkspace(data);
  };

  const openEditor = (record?: ModuleRecord) => {
    if (!config) return;
    setEditing(record ?? null);
    const values: Record<string, unknown> = {};
    for (const field of config.fields) {
      const existing = record?.[field.key];
      values[field.key] = field.key === 'amenities' && Array.isArray(existing)
        ? existing.join(', ')
        : existing ?? field.defaultValue ?? '';
    }
    if (activeResource === 'payments' && !record) {
      values.transactionId = `MOCK-TXN-${Date.now()}`;
      values.status = 'completed';
      values.paidDate = new Date().toISOString().slice(0, 10);
    }
    if (activeResource === 'invoices' && !record) {
      values.dueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      values.status = 'pending';
    }
    if (activeResource === 'residents' && !record) {
      values.checkInDate = new Date().toISOString().slice(0, 10);
      values.status = 'active';
    }
    if (activeResource === 'bookings' && !record) {
      values.checkInDate = new Date().toISOString().slice(0, 10);
      values.checkOutDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      values.status = 'pending';
    }
    setFormValues(values);
    setDialogOpen(true);
  };

  const closeEditor = () => {
    setDialogOpen(false);
    setEditing(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      enqueueSnackbar('Choose a file smaller than 1 MB for mock storage.', { variant: 'warning' });
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormValues((current) => ({
        ...current,
        dataUrl: reader.result,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString().slice(0, 10),
      }));
    };
    reader.onerror = () => enqueueSnackbar('Could not read the selected file.', { variant: 'error' });
    reader.readAsDataURL(file);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!config || !activeResource) return;

    const values: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = formValues[field.key];
      if (field.type === 'number') {
        values[field.key] = value === '' ? 0 : Number(value);
      } else if (field.key === 'amenities') {
        values[field.key] = String(value ?? '').split(',').map((item) => item.trim()).filter(Boolean);
      } else if (field.type !== 'file') {
        values[field.key] = value;
      }
    }

    if (activeResource === 'documents' && formValues.dataUrl) {
      values.dataUrl = formValues.dataUrl;
      values.fileName = formValues.fileName;
      values.mimeType = formValues.mimeType;
      values.uploadedAt = formValues.uploadedAt;
    }

    setSaving(true);
    try {
      let invitationLink = '';
      if (editing) {
        await hostelService.update<ModuleRecord>(activeResource, editing.id, values);
        enqueueSnackbar(`${config.title} record updated.`, { variant: 'success' });
      } else {
        const createdRecord = await hostelService.create<ModuleRecord>(activeResource, values);
        if (activeResource === 'residents') {
          const invitation = await invitationService.create({
            email: String(values.email),
            role: 'resident',
            residentId: createdRecord.id,
          });
          invitationLink = `${window.location.origin}/register?invite=${encodeURIComponent(invitation.token)}`;
        }
        enqueueSnackbar(`${config.title} record created.`, { variant: 'success' });
      }
      await refreshWorkspace();
      closeEditor();
      if (invitationLink) setInvitationUrl(invitationLink);
    } catch (error) {
      enqueueSnackbar(error instanceof Error ? error.message : 'Could not save this record.', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record: ModuleRecord) => {
    if (!config || !activeResource || !window.confirm(`Delete this ${config.title.toLowerCase()} record?`)) return;
    try {
      await hostelService.remove(activeResource, record.id);
      await refreshWorkspace();
      enqueueSnackbar('Record deleted.', { variant: 'success' });
    } catch {
      enqueueSnackbar('Could not delete this record.', { variant: 'error' });
    }
  };

  const handleResidentInvite = async (record: ModuleRecord) => {
    try {
      const invitation = await invitationService.create({
        email: String(record.email),
        role: 'resident',
        residentId: record.id,
      });
      setInvitationUrl(`${window.location.origin}/register?invite=${encodeURIComponent(invitation.token)}`);
    } catch (error) {
      enqueueSnackbar(error instanceof Error ? error.message : 'Could not create the resident invitation.', { variant: 'error' });
    }
  };

  const openAnalytics = moduleKey === 'analytics';
  const paidTotal = workspace.payments
    .filter((payment) => payment.status === 'completed')
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const totalCapacity = workspace.rooms.reduce((sum, room) => sum + Number(room.capacity || 0), 0);
  const occupiedBeds = workspace.rooms.reduce((sum, room) => sum + Number(room.occupancy || 0), 0);
  const outstanding = workspace.invoices.reduce((sum, invoice) => {
    const paid = workspace.payments
      .filter((payment) => payment.invoiceId === invoice.id && payment.status === 'completed')
      .reduce((total, payment) => total + Number(payment.amount || 0), 0);
    return sum + Math.max(Number(invoice.amount || 0) - paid, 0);
  }, 0);
  const occupancyPercent = totalCapacity ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
          <Button component={RouterLink} to="/dashboard" startIcon={<BackIcon />} color="inherit">
            Dashboard
          </Button>
          <Typography variant="body2" color="text.secondary">Mock workspace data</Typography>
        </Stack>

        <Box sx={{ mb: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'end' }} gap={2}>
            <Box>
              <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>
                {openAnalytics ? 'Analytics' : moduleKey === 'billing' ? 'Billing & payments' : config?.title}
              </Typography>
              <Typography color="text.secondary">
                {openAnalytics ? 'A live summary calculated from the current mock records.' : moduleKey === 'billing' ? 'Review invoices and record payments.' : config?.description}
              </Typography>
            </Box>
            {!openAnalytics && config && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => openEditor()}>
                Add {config.singular}
              </Button>
            )}
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1, mb: 2 }}>
          {moduleLinks.map((item) => (
            <Button
              key={item.key}
              component={RouterLink}
              to={`/modules/${item.key}`}
              variant={moduleKey === item.key ? 'contained' : 'outlined'}
              size="small"
              sx={{ flexShrink: 0 }}
            >
              {item.label}
            </Button>
          ))}
          <Button component={RouterLink} to="/modules/analytics" variant={openAnalytics ? 'contained' : 'outlined'} size="small" sx={{ flexShrink: 0 }}>
            Analytics
          </Button>
        </Stack>

        {loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}

        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 220 }}><CircularProgress /></Box>
        ) : openAnalytics ? (
          <AnalyticsView
            workspace={workspace}
            paidTotal={paidTotal}
            totalCapacity={totalCapacity}
            occupiedBeds={occupiedBeds}
            outstanding={outstanding}
            occupancyPercent={occupancyPercent}
          />
        ) : (
          <>
            {moduleKey === 'billing' && (
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                {(['invoices', 'payments'] as const).map((tab) => (
                  <Button key={tab} variant={billingTab === tab ? 'contained' : 'text'} onClick={() => setBillingTab(tab)}>
                    {tab === 'invoices' ? 'Invoices' : 'Payments'}
                  </Button>
                ))}
              </Stack>
            )}
            <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 1 }}>
              <TextField
                fullWidth
                size="small"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${config?.title.toLowerCase()}...`}
                InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
              />
            </Paper>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {config?.columns.map((column) => <TableCell key={column.key}>{column.label}</TableCell>)}
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id} hover>
                      {config?.columns.map((column) => (
                        <TableCell key={column.key}>
                          {column.key === 'status' ? (
                            <Chip size="small" label={String(record[column.key] ?? '—')} color={statusColor(record[column.key])} />
                          ) : formatCell(column.key, record[column.key], record, workspace)}
                        </TableCell>
                      ))}
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {activeResource === 'residents' && String(record.userId ?? '').startsWith('mock-user-') && (
                          <Tooltip title="Create or renew resident invitation">
                            <IconButton size="small" aria-label="Create or renew resident invitation" onClick={() => handleResidentInvite(record)}>
                              <InviteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {activeResource === 'documents' && typeof record.dataUrl === 'string' && (
                          <Tooltip title="Download file">
                            <IconButton component="a" href={record.dataUrl} download={String(record.fileName ?? record.name)} size="small" aria-label="Download file">
                              <DownloadIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Edit">
                          <IconButton size="small" aria-label="Edit record" onClick={() => openEditor(record)}><EditIcon fontSize="small" /></IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" aria-label="Delete record" onClick={() => handleDelete(record)}><DeleteIcon fontSize="small" /></IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredRecords.length === 0 && (
                    <TableRow><TableCell colSpan={(config?.columns.length ?? 0) + 1} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      {search ? 'No matching records.' : 'No records yet. Add one to get started.'}
                    </TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Container>

      {config && activeResource && (
        <Dialog open={dialogOpen} onClose={closeEditor} fullWidth maxWidth="sm">
          <Box component="form" onSubmit={handleSave}>
            <DialogTitle>{editing ? `Edit ${config.singular}` : `Add ${config.singular}`}</DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2} sx={{ pt: 0.5 }}>
                {config.fields.map((field) => {
                  if (field.type === 'file') {
                    return (
                      <Grid item xs={12} key={field.key}>
                        <Button component="label" variant="outlined" fullWidth>
                          {formValues.fileName ? `Selected: ${String(formValues.fileName)}` : field.label}
                          <input hidden type="file" onChange={handleFileChange} />
                        </Button>
                        <Typography variant="caption" color="text.secondary">Files are saved in browser storage for this mock workspace.</Typography>
                      </Grid>
                    );
                  }
                  if (field.type === 'select') {
                    return (
                      <Grid item xs={12} sm={6} key={field.key}>
                        <FormControl fullWidth required={field.required} size="small">
                          <InputLabel>{field.label}</InputLabel>
                          <Select
                            label={field.label}
                            value={String(formValues[field.key] ?? '')}
                            onChange={(event) => setFormValues((current) => ({ ...current, [field.key]: event.target.value }))}
                          >
                            {getFieldOptions(field, workspace).map((option) => (
                              <MenuItem value={option.value} key={option.value}>{option.label}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    );
                  }
                  return (
                    <Grid item xs={12} sm={6} key={field.key}>
                      <TextField
                        fullWidth
                        size="small"
                        type={field.type}
                        label={field.label}
                        required={field.required}
                        value={String(formValues[field.key] ?? '')}
                        onChange={(event) => setFormValues((current) => ({ ...current, [field.key]: event.target.value }))}
                        inputProps={field.type === 'number' ? { min: 0 } : undefined}
                      />
                    </Grid>
                  );
                })}
              </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={closeEditor} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Create'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      )}

      <Dialog open={Boolean(invitationUrl)} onClose={() => setInvitationUrl('')} fullWidth maxWidth="sm">
        <DialogTitle>Resident invitation created</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Share this one-time link with the resident. It expires in seven days.
          </Typography>
          <TextField fullWidth size="small" value={invitationUrl} InputProps={{ readOnly: true }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setInvitationUrl('')}>Close</Button>
          <Button
            variant="contained"
            onClick={() => navigator.clipboard.writeText(invitationUrl).then(() => enqueueSnackbar('Invitation link copied.', { variant: 'success' }))}
          >
            Copy invitation link
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

interface AnalyticsViewProps {
  workspace: WorkspaceData;
  paidTotal: number;
  totalCapacity: number;
  occupiedBeds: number;
  outstanding: number;
  occupancyPercent: number;
}

const AnalyticsView = ({ workspace, paidTotal, totalCapacity, occupiedBeds, outstanding, occupancyPercent }: AnalyticsViewProps) => {
  const activeResidents = workspace.residents.filter((resident) => resident.status === 'active').length;
  const openBookings = workspace.bookings.filter((booking) => ['pending', 'confirmed'].includes(String(booking.status))).length;
  const roomBars = workspace.rooms.map((room) => ({
    label: `Room ${room.roomNumber}`,
    value: Number(room.occupancy || 0),
    max: Math.max(Number(room.capacity || 0), 1),
  }));

  return (
    <>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Bed occupancy', value: `${occupiedBeds} / ${totalCapacity}`, detail: `${occupancyPercent}% capacity` },
          { label: 'Active residents', value: String(activeResidents), detail: `${workspace.residents.length} total records` },
          { label: 'Payments received', value: formatCurrency(paidTotal), detail: `${workspace.payments.length} transactions` },
          { label: 'Outstanding invoices', value: formatCurrency(outstanding), detail: `${workspace.invoices.filter((invoice) => invoice.status !== 'paid').length} open` },
        ].map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <Paper variant="outlined" sx={{ p: 2.5, height: '100%', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              <Typography variant="h5" fontWeight={700} sx={{ my: 1 }}>{stat.value}</Typography>
              <Typography variant="caption" color="text.secondary">{stat.detail}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 1 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Occupancy by room</Typography>
            <Stack spacing={2}>
              {roomBars.map((room) => (
                <Box key={room.label}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="body2">{room.label}</Typography>
                    <Typography variant="body2" color="text.secondary">{room.value} / {room.max} beds</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={Math.min((room.value / room.max) * 100, 100)} sx={{ height: 7, borderRadius: 4 }} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 3, height: '100%', borderRadius: 1 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Operations snapshot</Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary">Open bookings</Typography><strong>{openBookings}</strong></Stack>
              <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary">Rooms in maintenance</Typography><strong>{workspace.rooms.filter((room) => room.status === 'maintenance').length}</strong></Stack>
              <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary">Residents checking out</Typography><strong>{workspace.residents.filter((resident) => resident.status === 'checkout-pending').length}</strong></Stack>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
};

export default Management;
