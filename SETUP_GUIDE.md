# Getting Started with Hostel Hub Portal Frontend

## Project Setup Completed! ✅

Your React frontend application is now ready with Material-UI components. Here's what has been set up:

### 📦 Installed Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.0",
  "zustand": "^4.4.0",
  "notistack": "^3.0.0",
  "@mui/material": "^5.14.0",
  "@mui/icons-material": "^5.14.0",
  "date-fns": "^2.30.0"
}
```

### 📁 Project Structure

```
hostel-hub-portal/
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── Navbar.tsx          # Navigation bar with user menu
│   │   ├── ProtectedRoute.tsx  # Route protection wrapper
│   │   └── index.ts
│   │
│   ├── pages/                   # Page components
│   │   ├── Login.tsx           # Login page with MUI forms
│   │   ├── Register.tsx        # Registration page
│   │   ├── Dashboard.tsx       # Main dashboard with stats
│   │   └── NotFound.tsx        # 404 error page
│   │
│   ├── services/                # API communication
│   │   ├── apiClient.ts        # Axios instance with interceptors
│   │   └── authService.ts      # Auth API endpoints
│   │
│   ├── store/                   # State management
│   │   └── authStore.ts        # Zustand auth store
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAuth.ts          # Authentication hook
│   │   ├── useApi.ts           # API data fetching
│   │   └── index.ts
│   │
│   ├── types/                   # TypeScript definitions
│   │   └── index.ts            # All type definitions
│   │
│   ├── theme/                   # MUI Theme
│   │   └── theme.ts            # Custom MUI theme
│   │
│   ├── styles/                  # Global styles
│   │   └── index.css
│   │
│   ├── App.tsx                 # Root component
│   └── main.tsx                # App entry point
│
├── index.html                  # HTML template
├── package.json                # Dependencies
├── tsconfig.json              # TypeScript config
├── vite.config.ts             # Vite configuration
├── tailwind.config.js         # (Removed - using MUI instead)
└── postcss.config.js          # (Removed - using MUI instead)
```

### 🎨 MUI Components Used

- **AppBar & Toolbar** - Navigation bar
- **Card & CardContent** - Content containers
- **Button** - Various button styles
- **TextField** - Form inputs
- **Typography** - Text styling
- **Box & Container** - Layout
- **Grid** - Responsive grid layout
- **Avatar** - User avatars
- **Menu & MenuItem** - Dropdown menus
- **Alert** - Alert messages
- **CircularProgress** - Loading indicators
- **Chip** - Status chips
- **Paper** - Surface component

### 🚀 Getting Started

#### 1. Install Dependencies
```bash
cd hostel-hub-portal
npm install
```

#### 2. Create Environment File
```bash
# Copy the example (Note: .env files may be excluded by policy)
# Manually create .env.local with:
VITE_API_URL=http://localhost:5001
```

#### 3. Start Development Server
```bash
npm run dev
```

This will start:
- Frontend: http://localhost:5173
- With hot module reloading enabled

#### 4. Build for Production
```bash
npm run build
npm run preview
```

### 🔑 Key Features Implemented

#### ✅ Authentication System
- Login page with email and password
- Registration page with full details
- JWT token management
- Protected routes
- Automatic logout on token expiration
- Form validation

#### ✅ Dashboard
- Welcome message with user name
- Quick statistics cards (rooms, occupancy, revenue)
- Menu items for all major features
- Trending indicators (up/down)
- Responsive grid layout

#### ✅ Navigation
- Top app bar with logo
- User menu with logout option
- Responsive design

#### ✅ Error Handling
- Notistack notifications
- Error messages display
- Network error handling
- 404 page not found

#### ✅ State Management
- Zustand for auth state
- Local storage persistence
- Loading states
- Error handling

### 📡 API Integration

The frontend expects these endpoints from your backend:

#### Authentication Service (Port 5001)
```
POST   /api/auth/login          - Login user
POST   /api/auth/register       - Register new user
POST   /api/auth/logout         - Logout user
GET    /api/auth/me             - Get current user
POST   /api/auth/refresh        - Refresh JWT token
```

### 🎯 Custom Hooks

#### useAuth()
```typescript
const { user, token, isAuthenticated, logout } = useAuth();
```

#### useApi<T>()
```typescript
const { data, loading, error } = useApi(async () => api.get('/endpoint'), [deps]);
```

### 🛡️ Security Features

- JWT token-based authentication
- Automatic token refresh
- Protected route middleware
- Secure localStorage usage
- CORS configuration
- API request/response interceptors

### 🎨 Theme Customization

The MUI theme is defined in `src/theme/theme.ts`:

```typescript
{
  primary: '#0ea5e9',      // Sky Blue
  secondary: '#f97316',    // Orange
  success: '#22c55e',      // Green
  error: '#ef4444',        // Red
  warning: '#f59e0b',      // Amber
  info: '#06b6d4'          // Cyan
}
```

Customize colors, typography, and component styles in the theme file.

### 📝 TypeScript Types

All types are defined in `src/types/index.ts`:
- `User` - User profile
- `AuthState` - Authentication state
- `Room` - Room details
- `Resident` - Resident information
- `Booking` - Booking details
- `Invoice` - Billing invoice
- `Payment` - Payment record
- `ApiResponse<T>` - API response wrapper

### 🔄 Development Workflow

1. **Create a new page**
   ```
   src/pages/YourPage.tsx
   ```

2. **Create reusable components**
   ```
   src/components/YourComponent.tsx
   ```

3. **Add API service**
   ```
   src/services/yourService.ts
   ```

4. **Add types**
   ```
   Update src/types/index.ts
   ```

5. **Route it in App.tsx**
   ```
   <Route path="/your-route" element={<YourPage />} />
   ```

### 📦 Build & Deployment

#### Development Build
```bash
npm run build
```
Creates optimized production build in `dist/` folder.

#### Deploy to Vercel
```bash
vercel --prod
```

#### Deploy to Netlify
```bash
netlify deploy --prod --dir=dist
```

### 🐛 Debugging

#### Enable Debug Logs
Add to your component:
```typescript
console.log('Debug message', data);
```

#### Check Network Requests
- Open DevTools (F12)
- Go to Network tab
- Monitor API calls

#### Check Application State
- Install Redux DevTools
- Check localStorage: `localStorage.getItem('user')`

### 📚 Useful Resources

- **React Docs**: https://react.dev
- **TypeScript Docs**: https://www.typescriptlang.org/docs
- **Material-UI Docs**: https://mui.com/material-ui/getting-started
- **Vite Docs**: https://vitejs.dev
- **Zustand Docs**: https://github.com/pmndrs/zustand

### 🚦 Common Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Check types
npm run type-check

# Lint code
npm run lint
```

### 📋 Checklist for Next Steps

- [ ] Set up backend API (Auth Service on port 5001)
- [ ] Configure `.env.local` with backend URL
- [ ] Test login/registration flow
- [ ] Create Room Management pages
- [ ] Create Resident Management pages
- [ ] Create Booking Management pages
- [ ] Create Billing & Invoice pages
- [ ] Create Document Upload feature
- [ ] Add Analytics and Charts
- [ ] Implement search and filters
- [ ] Add user profile page
- [ ] Deploy to production

### 💡 Pro Tips

1. **Hot Module Reloading**: Changes auto-refresh without full reload
2. **TypeScript Benefits**: Catch errors before runtime
3. **MUI Theming**: Easily change colors across entire app
4. **Zustand Simplicity**: No complex boilerplate for state
5. **Notistack**: Toast notifications for user feedback

### 🆘 Troubleshooting

#### "Cannot find module" errors
```bash
npm install
```

#### Port 5173 already in use
```bash
npm run dev -- --port 3000
```

#### API connection errors
- Check if backend is running
- Verify `VITE_API_URL` in `.env.local`
- Check CORS settings in backend

#### TypeScript errors
```bash
npm run type-check
```

---

## 🎉 You're All Set!

Your frontend application is ready to use. Connect it to your backend services and start building the hostel management system!

Need help? Check the `FRONTEND_README.md` for detailed documentation.
