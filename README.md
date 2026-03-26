# Lumière Admin Panel

A clean, minimal admin dashboard for Lumière Aesthetics clinic management.

## Getting Started

```bash
npm install
npm run dev
```

Opens at **http://localhost:5174**

## Demo Login

```
Email:    admin@lumiere.com
Password: admin123
```

## Project Structure

```
src/
├── context/
│   └── AdminAuthContext.jsx   # Auth state management
├── lib/
│   ├── supabase.js            # Supabase client
│   └── mockData.js            # Mock data (replace with Supabase)
├── pages/
│   ├── Login.jsx              # Admin login page
│   ├── Dashboard.jsx          # Stats + charts overview
│   ├── Bookings.jsx           # Booking management table
│   ├── Calendar.jsx           # Visual booking calendar
│   ├── Clients.jsx            # Client management
│   └── Placeholders.jsx       # Other modules (connect Supabase to activate)
├── components/
│   ├── Sidebar.jsx            # Navigation sidebar
│   └── Topbar.jsx             # Page header bar
├── styles/
│   └── global.css             # Design system
└── App.jsx                    # Router + layout
```

## Connecting Supabase

1. Create a `.env` file in the project root:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

2. Replace mock data calls in each page with Supabase queries:
```js
import { supabase } from "../lib/supabase";

const { data, error } = await supabase
  .from("bookings")
  .select("*, profiles(*), services(*)")
  .order("date", { ascending: true });
```

## Deployment (Vercel)

```bash
npm run build
```

Then deploy to Vercel and set your subdomain:
```
admin.yourdomain.com → Vercel project
```

Add environment variables in Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Phase 1 (Built)
- ✅ Dashboard with stats + charts
- ✅ Booking management table + modal
- ✅ Visual booking calendar
- ✅ Client management with profile panel
- ✅ Sidebar navigation (all 15 modules)
- ✅ Admin login with auth guard

## Phase 2 (Coming next)
- Services management (CRUD)
- Staff management
- Reviews & ratings
- Gallery upload
- Promos & discount codes
- Blocked slots
- Analytics & reports
- Payments tracking
- Notifications
- Settings
- Audit log
