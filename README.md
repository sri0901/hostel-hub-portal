# Hostel Hub Portal - Microservices Architecture

A comprehensive web application for managing PG (Paying Guest) hostels using microservices architecture with separate repositories for each service.

## 🏗️ Architecture Overview

The system is designed as independent microservices:

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend Application                   │
│              (hostel-hub-frontend repo)                  │
│        React 18 + TypeScript + Vite + TailwindCSS       │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
        ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Auth API   │ │  Room API    │ │ Resident API │
│  (Node.js)   │ │  (Node.js)   │ │  (Node.js)   │
└──────────────┘ └──────────────┘ └──────────────┘
        │              │              │
        ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Booking    │ │   Billing    │ │  Document    │
│   Service    │ │  Service     │ │  Service     │
│  (Node.js)   │ │  (Node.js)   │ │  (Node.js)   │
└──────────────┘ └──────────────┘ └──────────────┘
```

## 📦 Services

### 1. Frontend Application
- **Repository**: `hostel-hub-frontend`
- **Tech Stack**: React 18, TypeScript, Vite, TailwindCSS, Axios
- **Port**: 5173
- **Features**: UI/UX, Authentication, Dashboard, Forms

### 2. Auth Service (Coming Soon)
- **Repository**: `hostel-hub-auth-service`
- **Tech Stack**: Node.js, Express, MongoDB, JWT
- **Port**: 5001
- **Features**: User registration, login, JWT tokens, role-based access

### 3. Room Management Service (Coming Soon)
- **Repository**: `hostel-hub-room-service`
- **Tech Stack**: Node.js, Express, MongoDB
- **Port**: 5002
- **Features**: Room CRUD, bed management, availability tracking

### 4. Resident Management Service (Coming Soon)
- **Repository**: `hostel-hub-resident-service`
- **Tech Stack**: Node.js, Express, MongoDB
- **Port**: 5003
- **Features**: Resident profiles, check-in/check-out, documents

### 5. Booking Service (Coming Soon)
- **Repository**: `hostel-hub-booking-service`
- **Tech Stack**: Node.js, Express, MongoDB
- **Port**: 5004
- **Features**: Booking management, reservations, cancellations

### 6. Billing Service (Coming Soon)
- **Repository**: `hostel-hub-billing-service`
- **Tech Stack**: Node.js, Express, MongoDB
- **Port**: 5005
- **Features**: Invoices, payment tracking, billing reports

### 7. Document Service (Coming Soon)
- **Repository**: `hostel-hub-document-service`
- **Tech Stack**: Node.js, Express, MongoDB
- **Port**: 5006
- **Features**: File upload/download, document storage, management

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB 5.0+ (for backend services)

### Frontend Setup

```bash
# Clone frontend repository
git clone https://github.com/sri0901/hostel-hub-frontend.git
cd hostel-hub-frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5001" > .env.local

# Start development server
npm run dev
```

Frontend will be available at: http://localhost:5173

## 📋 Features

### Room Management
- 🛏️ Create and manage hostel rooms
- 📊 Track room availability
- 👥 Manage bed allocations
- 🔄 Real-time availability updates

### Resident Management
- 👤 Resident profiles and documents
- 📅 Check-in and check-out management
- 📄 Document upload and storage
- 🔍 Search and filter residents

### Booking System
- 📅 Online room booking
- ✅ Availability checking
- 🔄 Booking modifications
- ❌ Cancellation management

### Billing & Payments
- 💳 Automated billing
- 📄 Invoice generation
- 💰 Payment tracking
- 📊 Financial reports

### Analytics & Dashboard
- 📊 Occupancy statistics
- 💹 Revenue tracking
- 👥 Resident metrics
- 🔔 Alerts and notifications

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (Admin, Manager, Resident)
- Secure password hashing
- Request validation and sanitization
- CORS protection
- API rate limiting

## 📚 API Documentation

Each service will have its own API documentation. See individual service repositories for detailed endpoint specifications.

## 🛠️ Development

### Environment Setup

1. Install Node.js 18+
2. Install MongoDB community edition or use MongoDB Atlas
3. Clone each microservice repository

### Running All Services

Each service needs to be run separately:

```bash
# Terminal 1: Frontend
cd hostel-hub-frontend
npm run dev

# Terminal 2: Auth Service
cd hostel-hub-auth-service
npm run dev

# Terminal 3: Room Service
cd hostel-hub-room-service
npm run dev

# ... and so on for other services
```

## 📝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, please open an issue on the respective service repository.
