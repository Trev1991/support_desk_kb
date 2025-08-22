# Support Desk + Knowledge Base (MERN)

Tickets, comments (incl. internal notes), knowledge base, role-based auth (customer/agent/admin).

## Quick Start

### Backend
```bash
cd server
cp .env.example .env   # set MONGODB_URI and JWT_SECRET
npm install
npm run seed
npm run dev
```

### Frontend
```bash
cd client
cp .env.example .env   # VITE_API_URL=http://localhost:4000
npm install
npm run dev
```

**Seeded users:** admin@example.com, agent@example.com, customer@example.com (all with password123).
