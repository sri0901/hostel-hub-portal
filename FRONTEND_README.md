# Frontend README

## Hostel Hub Portal - Frontend Application

A modern React application built with TypeScript, Vite, and Material-UI (MUI) for managing hostel operations.

### Features

- 🔐 **Authentication** - Secure login and registration with JWT tokens
- 📊 **Dashboard** - Comprehensive overview of hostel statistics
- 🛏️ **Room Management** - Manage rooms, beds, and availability
- 👥 **Resident Management** - Track resident profiles and information
- 📅 **Booking System** - Manage reservations and bookings
- 💳 **Billing & Payments** - Invoice and payment management
- 📄 **Document Management** - Upload and manage documents
- 📈 **Analytics** - View hostel statistics and insights
- 🎨 **Modern UI** - Built with Material-UI for a professional look
- ⚡ **Fast Development** - Vite for instant HMR and fast builds
- 🔄 **State Management** - Zustand for simple and effective state management
- 🌐 **API Integration** - Axios for seamless API communication

### Tech Stack

- **Framework**: React 18.2+
- **Language**: TypeScript
- **Build Tool**: Vite 5+
- **UI Library**: Material-UI (MUI) 5+
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Notifications**: Notistack
- **Icons**: MUI Icons

### Prerequisites

- Node.js 18.0+
- npm or yarn
- Backend API running on `http://localhost:5001` (or configure via `.env`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/sri0901/hostel-hub-portal.git
   cd hostel-hub-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your backend API URL:
   ```
   VITE_API_URL=http://localhost:5001
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   
   The app will be available at `http://localhost:5173`

### Available Scripts

#### `npm run dev`
Starts the development server with hot module reloading.

#### `npm run build`
Builds the application for production in the `dist` folder.

#### `npm run preview`
Serves the production build locally to test the bundle.

#### `npm run type-check`
Runs TypeScript compiler to check for type errors.

#### `npm run lint`
Runs ESLint to check code quality and style.

### Project Structure

```
src/
├── components/          # Reusable React components
│   ├── Navbar.tsx       # Navigation bar
│   ├── ProtectedRoute.tsx # Route protection wrapper
│   └── index.ts         # Component exports
├── pages/               # Page components
│   ├── Login.tsx        # Login page
│   ├── Register.tsx     # Registration page
│   ├── Dashboard.tsx    # Main dashboard
│   └── NotFound.tsx     # 404 page
├── services/            # API service calls
│   ├── apiClient.ts     # Axios instance with interceptors
│   └── authService.ts   # Authentication endpoints
├── store/               # Zustand state stores
│   └── authStore.ts     # Authentication state
├── hooks/               # Custom React hooks
│   ├── useAuth.ts       # Authentication hook
│   ├── useApi.ts        # API data fetching hook
│   └── index.ts         # Hook exports
├── types/               # TypeScript type definitions
│   └── index.ts         # All type definitions
├── theme/               # MUI theme configuration
│   └── theme.ts         # Material-UI theme
├── styles/              # Global styles
│   └── index.css        # Global CSS
├── App.tsx              # Root component
└── main.tsx             # Application entry point
```

### API Integration

The frontend communicates with backend microservices through the API client in `src/services/apiClient.ts`.

#### Configured Services:

- **Auth Service** (Port 5001)
  - POST `/api/auth/login` - User login
  - POST `/api/auth/register` - User registration
  - POST `/api/auth/logout` - User logout
  - GET `/api/auth/me` - Get current user
  - POST `/api/auth/refresh` - Refresh JWT token

### Authentication Flow

1. User submits login/registration form
2. Frontend sends credentials to auth service
3. Auth service returns JWT token and user data
4. Token is stored in localStorage and state management
5. Token is automatically added to all API requests via axios interceptor
6. If token expires (401), user is redirected to login

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5001` |

### Component Styling

The application uses Material-UI theming system. The theme is defined in `src/theme/theme.ts` and includes:

- **Color Palette**: Primary (Sky Blue), Secondary (Orange), Success, Error, Warning, Info
- **Typography**: Roboto font family with various font weights
- **Components**: Custom styling for buttons, cards, text fields, and more

### State Management

Using Zustand for lightweight state management:

- **authStore**: Manages user authentication state
  - `user`: Current user object
  - `token`: JWT authentication token
  - `isAuthenticated`: Boolean flag
  - `isLoading`: Loading state during auth check

### Custom Hooks

#### `useAuth()`
Provides authentication state and logout functionality.

```typescript
const { user, token, isAuthenticated, logout } = useAuth();
```

#### `useApi<T>()`
Custom hook for API data fetching with loading and error states.

```typescript
const { data, loading, error } = useApi(apiCall, [dependencies]);
```

### Error Handling

The application uses Notistack for notifications:
- Errors are displayed as toast notifications
- Success messages confirm operations
- API errors are caught and displayed to users

### Security Considerations

- JWT tokens are stored in localStorage (consider using httpOnly cookies for production)
- API endpoints require authentication headers
- Protected routes redirect unauthenticated users to login
- CORS is handled by backend configuration

### Performance Optimization

- Code splitting with React Router
- Lazy loading of components
- Optimized bundle with Vite
- Caching of API responses via Zustand

### Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Troubleshooting

#### Port Already in Use
If port 5173 is already in use:
```bash
npm run dev -- --port 3000
```

#### API Connection Error
- Verify backend is running on `VITE_API_URL`
- Check `.env.local` configuration
- Review browser console for network errors

#### Login Issues
- Clear browser localStorage: `localStorage.clear()`
- Verify credentials with backend
- Check backend API logs

### Contributing

1. Create a feature branch (`git checkout -b feature/feature-name`)
2. Make changes and test locally
3. Commit changes (`git commit -m 'Add feature'`)
4. Push to branch (`git push origin feature/feature-name`)
5. Open a Pull Request

### License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

### Support

For issues and feature requests, please open an issue on the GitHub repository.

---

**Next Steps:**

- [ ] Connect login/register to actual backend service
- [ ] Implement room management pages
- [ ] Implement resident management pages
- [ ] Implement booking management pages
- [ ] Implement billing pages
- [ ] Implement document upload
- [ ] Add analytics charts and graphs
- [ ] Add user profile page
- [ ] Implement search and filter functionality
- [ ] Add dark mode toggle
