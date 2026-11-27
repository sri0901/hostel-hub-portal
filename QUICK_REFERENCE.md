# Quick Reference Guide - Hostel Hub Frontend

## 🚀 Start Here

### Installation & Run
```bash
npm install          # Install all dependencies
npm run dev          # Start development server (http://localhost:5173)
npm run build        # Build for production
npm run type-check   # Check TypeScript types
```

## 📁 File Locations

### Pages
| File | Route | Purpose |
|------|-------|---------|
| `src/pages/Login.tsx` | `/login` | User login |
| `src/pages/Register.tsx` | `/register` | User registration |
| `src/pages/Dashboard.tsx` | `/` | Main dashboard |
| `src/pages/NotFound.tsx` | `*` | 404 page |

### Components
| File | Purpose |
|------|---------|
| `src/components/Navbar.tsx` | Top navigation bar |
| `src/components/ProtectedRoute.tsx` | Route protection wrapper |

### Services
| File | Purpose |
|------|---------|
| `src/services/apiClient.ts` | Axios HTTP client |
| `src/services/authService.ts` | Auth API calls |

### Hooks
| File | Usage |
|------|-------|
| `src/hooks/useAuth.ts` | `const { user, token, logout } = useAuth()` |
| `src/hooks/useApi.ts` | `const { data, loading, error } = useApi(fn, deps)` |

### State
| File | Purpose |
|------|---------|
| `src/store/authStore.ts` | Zustand auth store |

### Configuration
| File | Purpose |
|------|---------|
| `src/theme/theme.ts` | MUI theme colors & styles |
| `src/types/index.ts` | TypeScript type definitions |

---

## 🎨 Customizing Theme

Edit `src/theme/theme.ts`:

```typescript
palette: {
  primary: {
    main: '#0ea5e9',      // Change primary color
  },
  secondary: {
    main: '#f97316',      // Change secondary color
  }
}
```

---

## 🔐 Authentication Usage

### In Components
```typescript
import { useAuth } from '@/hooks';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <div>
      {isAuthenticated && <span>Hello, {user?.fullName}</span>}
    </div>
  );
}
```

### In Zustand Store
```typescript
import { useAuthStore } from '@/store/authStore';

const { user, token, setUser, setToken } = useAuthStore();
```

---

## 🌐 API Calls

### Using authService
```typescript
import { authService } from '@/services/authService';

// Login
const response = await authService.login({
  email: 'user@example.com',
  password: 'password'
});

// Register
const response = await authService.register({
  email: 'user@example.com',
  password: 'password',
  fullName: 'John Doe',
  phone: '1234567890'
});
```

### Using API Client Directly
```typescript
import { api } from '@/services/apiClient';

// GET
const response = await api.get('/api/rooms');

// POST
const response = await api.post('/api/rooms', { roomNumber: '101' });

// PUT
const response = await api.put('/api/rooms/1', { status: 'available' });

// DELETE
const response = await api.delete('/api/rooms/1');
```

---

## 📦 Adding New Dependencies

```bash
npm install package-name

# For MUI packages
npm install @mui/lab
npm install @mui/x-date-pickers
```

---

## 📝 Creating New Pages

1. Create file: `src/pages/YourPage.tsx`

```typescript
import { Box, Typography } from '@mui/material';
import Navbar from '@/components/Navbar';

const YourPage = () => {
  return (
    <>
      <Navbar />
      <Box sx={{ p: 4 }}>
        <Typography variant="h4">Your Page</Typography>
      </Box>
    </>
  );
};

export default YourPage;
```

2. Add route in `src/App.tsx`:

```typescript
<Route path="/your-route" element={<YourPage />} />
```

---

## 🧩 Creating New Components

Create file: `src/components/YourComponent.tsx`

```typescript
import { Card, CardContent, Typography } from '@mui/material';

interface YourComponentProps {
  title: string;
}

const YourComponent: React.FC<YourComponentProps> = ({ title }) => {
  return (
    <Card>
      <CardContent>
        <Typography>{title}</Typography>
      </CardContent>
    </Card>
  );
};

export default YourComponent;
```

---

## 🔗 Environment Variables

Create `.env.local`:

```
VITE_API_URL=http://localhost:5001
VITE_API_TIMEOUT=10000
```

Access in code:

```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

---

## 🎯 MUI Common Components

```typescript
// Button
<Button variant="contained" onClick={() => {}}>Click</Button>

// Text Input
<TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />

// Card
<Card><CardContent>Content</CardContent></Card>

// Typography
<Typography variant="h4">Heading</Typography>

// Box (like div)
<Box sx={{ p: 2, mb: 2 }}>Content</Box>

// Grid (12 columns)
<Grid container spacing={2}>
  <Grid item xs={12} md={6}>Content</Grid>
</Grid>

// Alert
<Alert severity="error">Error message</Alert>

// Loading
<CircularProgress />

// Menu
<Avatar onClick={handleOpen} />
<Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
  <MenuItem>Option</MenuItem>
</Menu>
```

---

## 📊 Notifications (Notistack)

```typescript
import { useSnackbar } from 'notistack';

function MyComponent() {
  const { enqueueSnackbar } = useSnackbar();
  
  return (
    <button onClick={() => enqueueSnackbar('Success!', { variant: 'success' })}>
      Notify
    </button>
  );
}
```

---

## 🔄 Data Fetching Hook

```typescript
import { useApi } from '@/hooks';
import { api } from '@/services/apiClient';

function MyComponent() {
  const { data, loading, error } = useApi(
    () => api.get('/api/rooms'),
    [] // dependencies
  );
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>{data && JSON.stringify(data)}</div>;
}
```

---

## 📚 Types Reference

```typescript
import { 
  User, 
  Room, 
  Resident, 
  Booking, 
  Invoice, 
  Payment,
  ApiResponse,
  PaginatedResponse 
} from '@/types';

// Use types in components
interface MyComponentProps {
  user: User;
  rooms: Room[];
}
```

---

## 🐛 Common Issues

### Port already in use
```bash
npm run dev -- --port 3000
```

### Module not found
```bash
npm install
npm run type-check
```

### CORS errors
Check backend CORS configuration

### Token expired
App auto-redirects to login

### TypeScript errors
```bash
npm run type-check
```

---

## 📋 Checklist Before Deployment

- [ ] Environment variables configured
- [ ] Backend API running and accessible
- [ ] All pages tested
- [ ] Forms validated
- [ ] Error handling works
- [ ] Loading states display
- [ ] Responsive design checked
- [ ] No console errors
- [ ] No secrets in code
- [ ] Build succeeds: `npm run build`

---

## 🔗 Useful Links

- MUI Components: https://mui.com/material-ui/api/
- Vite Config: https://vitejs.dev/config/
- TypeScript Types: https://www.typescriptlang.org/docs/handbook/
- Zustand API: https://github.com/pmndrs/zustand#api
- Axios Docs: https://axios-http.com/docs/intro

---

## 💡 Tips & Tricks

1. **Use MUI's sx prop for quick styling**
   ```typescript
   <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: 2 }} />
   ```

2. **Responsive values**
   ```typescript
   <Grid item xs={12} sm={6} md={4} lg={3} />
   ```

3. **Conditional rendering**
   ```typescript
   {isAuthenticated && <Dashboard />}
   {!isAuthenticated && <Login />}
   ```

4. **Loading pattern**
   ```typescript
   {loading ? <CircularProgress /> : <Content />}
   ```

5. **Error handling**
   ```typescript
   {error && <Alert severity="error">{error.message}</Alert>}
   ```

---

**Last Updated:** November 27, 2024
**Version:** 1.0.0
