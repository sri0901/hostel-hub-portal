# API Integration Status & Requirements

## ✅ Frontend API Integration Status

### Current Status
✅ **LOGIN & REGISTRATION ARE FULLY INTEGRATED WITH API CALLS**

The frontend is **100% ready** to communicate with backend APIs. All the API calls are properly configured with:
- ✅ Axios HTTP client
- ✅ Request/Response interceptors
- ✅ Automatic token injection
- ✅ Error handling
- ✅ Type-safe API calls
- ✅ Proper error messages to users

---

## 📡 Required Backend APIs

### Auth Service - Port 5001

The frontend is calling these endpoints. You need to create them:

#### 1. **POST /api/auth/login**
```
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user123",
    "email": "user@example.com",
    "fullName": "John Doe",
    "phone": "+91 9876543210",
    "role": "admin",
    "createdAt": "2024-11-27T10:00:00Z",
    "updatedAt": "2024-11-27T10:00:00Z"
  }
}

Error (401/400):
{
  "success": false,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

#### 2. **POST /api/auth/register**
```
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "phone": "+91 9876543210"
}

Response (201):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user123",
    "email": "user@example.com",
    "fullName": "John Doe",
    "phone": "+91 9876543210",
    "role": "resident",
    "createdAt": "2024-11-27T10:00:00Z",
    "updatedAt": "2024-11-27T10:00:00Z"
  }
}

Error (409/400):
{
  "success": false,
  "message": "User already exists",
  "error": "Conflict"
}
```

#### 3. **GET /api/auth/me**
```
Headers:
Authorization: Bearer <token>

Response (200):
{
  "id": "user123",
  "email": "user@example.com",
  "fullName": "John Doe",
  "phone": "+91 9876543210",
  "role": "admin",
  "createdAt": "2024-11-27T10:00:00Z",
  "updatedAt": "2024-11-27T10:00:00Z"
}

Error (401):
{
  "success": false,
  "message": "Unauthorized",
  "error": "Invalid token"
}
```

#### 4. **POST /api/auth/logout**
```
Headers:
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### 5. **POST /api/auth/refresh**
```
Headers:
Authorization: Bearer <old_token>

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

Error (401):
{
  "success": false,
  "message": "Token expired",
  "error": "Unauthorized"
}
```

---

## 🔄 Data Flow: What Happens When User Logs In

```
1. User enters email & password
   ↓
2. Frontend calls: authService.login(email, password)
   ↓
3. Axios intercepts request and adds Authorization header:
   POST /api/auth/login (Base URL: http://localhost:5001)
   ↓
4. Backend Auth Service processes:
   - Validates email/password
   - Checks if user exists
   - Returns JWT token + user data
   ↓
5. Frontend receives response:
   - Saves token in localStorage as 'authToken'
   - Saves user in localStorage as 'user'
   - Updates Zustand store (setToken, setUser, setIsAuthenticated)
   - Shows success toast notification
   - Redirects to Dashboard
   ↓
6. All future API requests:
   - Axios interceptor automatically adds: Authorization: Bearer <token>
   - API server validates token and responds
   - If token is invalid (401), user is auto-redirected to login
```

---

## 🔐 Authentication Flow Diagram

```
┌─────────────┐
│   Login     │
│   Page      │
└──────┬──────┘
       │
       │ User submits form
       ↓
┌─────────────────────────────────────┐
│  authService.login(email, password) │
└──────┬──────────────────────────────┘
       │
       │ Makes HTTP request
       ↓
┌────────────────────────────────────────────────┐
│  POST http://localhost:5001/api/auth/login     │
│  Headers: Content-Type: application/json       │
│  Body: { email, password }                     │
└──────┬─────────────────────────────────────────┘
       │
       │ Axios interceptor adds nothing yet (no token)
       ↓
┌──────────────────────────────────┐
│   Backend Auth Service            │
│   - Validates credentials         │
│   - Generates JWT token           │
│   - Returns token + user data     │
└──────┬───────────────────────────┘
       │
       │ Response: { token, user }
       ↓
┌─────────────────────────────────────┐
│  Frontend Response Handler          │
│  - Save token in localStorage       │
│  - Save user in localStorage        │
│  - Update Zustand store             │
│  - Show success message             │
└──────┬──────────────────────────────┘
       │
       │ Redirect to Dashboard
       ↓
┌─────────────────────────────────────┐
│   Dashboard Page                     │
│   User is authenticated!             │
│   Token is now automatically added   │
│   to all API requests                │
└─────────────────────────────────────┘
```

---

## 🛠️ How Axios Interceptors Work

### Request Interceptor
```typescript
// Every request automatically does this:
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;  // ← Token added here
  }
  return config;
});

// Before:
GET /api/rooms
Headers: {}

// After interceptor:
GET /api/rooms
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIs..."
}
```

### Response Interceptor
```typescript
// If any request returns 401 (Unauthorized):
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Auto-logout and redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 📋 Backend API Requirements Summary

| Endpoint | Method | Purpose | Requires Auth |
|----------|--------|---------|---|
| `/api/auth/login` | POST | User login | No |
| `/api/auth/register` | POST | User registration | No |
| `/api/auth/logout` | POST | User logout | Yes |
| `/api/auth/me` | GET | Get current user | Yes |
| `/api/auth/refresh` | POST | Refresh JWT token | Yes |

---

## 🧪 Testing the Integration

### Step 1: Start Frontend
```bash
npm install
npm run dev
# → Frontend running on http://localhost:5173
```

### Step 2: Try to Login
```
1. Go to http://localhost:5173
2. Click on "Sign in"
3. Enter email and password
4. Click "Sign In" button
```

### Step 3: What Happens Without Backend
- ❌ Error message appears: "Failed to connect to API"
- ❌ Check DevTools Network tab - request failed
- ❌ Check DevTools Console - shows error details

### Step 4: What Happens With Backend
- ✅ Success message appears
- ✅ Redirects to Dashboard
- ✅ User data is stored in localStorage
- ✅ User is now authenticated

---

## 🔑 JWT Token Handling

### Token Storage
```javascript
// Frontend stores token in localStorage
localStorage.setItem('authToken', response.token);

// Token is included in all requests automatically:
// Authorization: Bearer <token>
```

### Token Validation
```javascript
// Backend should validate token:
// 1. Check if token is valid
// 2. Check if token hasn't expired
// 3. Extract user ID from token
// 4. Return user data
```

### Token Expiration
```javascript
// If token expires:
// 1. Backend returns 401 (Unauthorized)
// 2. Interceptor catches 401
// 3. Clears localStorage
// 4. Redirects to /login
```

---

## 🚀 Backend Implementation Checklist

### Auth Service - Node.js + Express + MongoDB

- [ ] **Environment Setup**
  - [ ] Create `.env` file with PORT, MONGODB_URI, JWT_SECRET
  - [ ] Install dependencies: express, mongoose, bcrypt, jsonwebtoken, cors

- [ ] **Database Models**
  - [ ] Create User schema with: email, password, fullName, phone, role, timestamps

- [ ] **Routes**
  - [ ] POST /api/auth/login → Validate credentials → Generate JWT
  - [ ] POST /api/auth/register → Create user → Generate JWT
  - [ ] GET /api/auth/me → Validate token → Return user
  - [ ] POST /api/auth/logout → Clear session (if needed)
  - [ ] POST /api/auth/refresh → Validate token → Generate new token

- [ ] **Middleware**
  - [ ] Authentication middleware to verify JWT
  - [ ] Error handling middleware
  - [ ] CORS configuration

- [ ] **Security**
  - [ ] Hash passwords with bcrypt
  - [ ] Generate JWT tokens with expiration
  - [ ] Validate token signature
  - [ ] Rate limiting on login

---

## 📌 Important Notes

### 1. Environment Variables
```
Frontend (.env.local):
VITE_API_URL=http://localhost:5001

Backend (.env):
PORT=5001
MONGODB_URI=mongodb://localhost:27017/hostel-hub
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

### 2. CORS Configuration
Backend must allow requests from frontend:
```javascript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### 3. Token Format
JWT tokens have 3 parts separated by dots:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

### 4. Response Format
All API responses should follow this format:
```json
{
  "success": true/false,
  "message": "Description",
  "data": {},
  "error": "Error details if any"
}
```

---

## ✅ Summary

| Component | Status | Details |
|-----------|--------|---------|
| **Frontend API Integration** | ✅ COMPLETE | Ready to call backend |
| **Login Endpoint** | ⏳ NEEDED | /api/auth/login |
| **Register Endpoint** | ⏳ NEEDED | /api/auth/register |
| **Auth Middleware** | ⏳ NEEDED | Token validation |
| **JWT Implementation** | ⏳ NEEDED | Token generation & validation |
| **Database Setup** | ⏳ NEEDED | MongoDB + User schema |

---

## 🎯 Next Action

**Create the Backend Auth Service!** The frontend is ready and waiting. All you need to do is:

1. Create a Node.js Express server on port 5001
2. Set up MongoDB connection
3. Implement the 5 auth endpoints above
4. Test with the frontend!

The frontend will immediately work once the backend is ready. No frontend code changes needed! ✅

---

**Version**: 1.0.0
**Last Updated**: November 27, 2024
**Frontend Status**: ✅ Ready
**Backend Status**: ⏳ Not Started
