# ProVeloce Frontend

A production-ready React TypeScript frontend for the ProVeloce SaaS platform.

## 🚀 Quick Start

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on http://localhost:3000

## 📁 Project Structure

```
frontend/
├── src/
│   ├── api/              # API services (Axios)
│   │   ├── client.ts     # Axios instance with interceptors
│   │   ├── auth.ts       # Auth & Users API
│   │   ├── experts.ts    # Experts & Matching API
│   │   ├── tasks.ts      # Tasks API
│   │   ├── chat.ts       # Chat & Notifications API
│   │   └── admin.ts      # Admin API
│   ├── components/       # Reusable components
│   │   └── common/       # Button, Input, Card, Badge, etc.
│   ├── layouts/          # Layout components
│   │   └── DashboardLayout.tsx
│   ├── pages/            # Page components
│   │   ├── auth/         # Login, Register
│   │   ├── user/         # User dashboard, search, tasks
│   │   ├── expert/       # Expert dashboard
│   │   └── admin/        # Admin dashboard
│   ├── store/            # Zustand stores
│   ├── types/            # TypeScript definitions
│   └── utils/            # Utility functions
├── index.html
├── tailwind.config.ts
└── vite.config.ts
```

## 🎨 Tech Stack

- **React 18** + **TypeScript**
- **Vite** - Lightning fast builds
- **Tailwind CSS** - Utility-first styling
- **React Router v6** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Client state management
- **Axios** - HTTP client with interceptors
- **Lucide React** - Beautiful icons
- **Recharts** - Charts for analytics

## 🔐 Authentication

JWT-based authentication with automatic token refresh:

```typescript
// The API client automatically:
// 1. Attaches JWT to all requests
// 2. Refreshes token on 401
// 3. Redirects to login on refresh failure
```

### Login Flow
1. User selects role (Company/Expert/Admin)
2. Enters email + password
3. JWT stored in localStorage
4. Redirect to role-specific dashboard

## 👥 User Roles

### Company (User)
- Dashboard with stats and AI-recommended experts
- Expert search with AI matching
- Task creation and management
- Messaging
- Profile settings

### Expert
- Dashboard with earnings and tasks
- Profile management (skills, rate, availability)
- Task acceptance and progress tracking
- Earnings and payout history

### Admin
- Platform analytics with charts
- User/Expert management
- Task oversight
- Dispute resolution
- Data export (JSON/CSV)

## 🎯 Key Features

### AI-Powered Expert Matching
```typescript
// Search experts by task description
const results = await matchingApi.getExperts("Build React dashboard");

// Get match explanation
const explanation = await matchingApi.explainMatch(expertId, taskDescription);
// Returns: score, confidence, reasons, matching skills
```

### Role-Based Access Control
```tsx
<ProtectedRoute allowedRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```

### Dark Mode
Automatic theme persistence with system preference detection

### Responsive Design
Mobile-first approach with sidebar navigation

## 📦 API Integration

The frontend connects to the FastAPI backend at http://localhost:8000

### Proxy Configuration (vite.config.ts)
```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
},
```

## 🎨 Brand Colors

```css
--coral-orange: #FF6B6B;   /* Primary */
--teal-blue: #4ECDC4;      /* Secondary */
--silver: #BDC3C7;         /* Neutral */
```

## 📱 Pages Implemented

### Authentication
- [x] `/login` - Role-based login
- [x] `/register` - Company/Expert registration

### User Portal
- [x] `/dashboard` - User dashboard
- [x] `/experts` - AI-powered expert search
- [x] `/tasks` - Task management

### Expert Portal
- [x] `/expert` - Expert dashboard

### Admin Portal
- [x] `/admin` - Admin dashboard with analytics

## 🚧 Coming Soon

- Messages / Chat UI
- Profile Settings
- Task Details View
- Expert Profile View
- Payments & Invoices
- Notifications Panel

## 🔧 Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## ✅ Production Checklist

- [ ] Environment variables for API URL
- [ ] Error boundary implementation
- [ ] Service worker for offline support
- [ ] Performance optimization (React.memo, useMemo)
- [ ] E2E tests with Playwright
- [ ] Accessibility audit (WCAG 2.1)

---

Built with ❤️ for ProVeloce
