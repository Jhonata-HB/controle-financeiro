# Personal Finance Management Application - Sistema de Gestão de Finanças Pessoais

## Overview

Sistema completo de gestão de finanças pessoais em português brasileiro, desenvolvido com React, Express e PostgreSQL. Permite controle total de receitas e despesas, metas de poupança, orçamentos por categoria, transações recorrentes automáticas e relatórios exportáveis em PDF. Todos os valores em Reais (R$) com formatação brasileira.

## User Preferences

Preferred communication style: Simple, everyday language in Brazilian Portuguese.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing with multiple pages (Dashboard, Reports)
- **TanStack Query (React Query)** for server state management with automatic caching and invalidation

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Class Variance Authority (CVA)** for type-safe variant-based component styling
- Custom theme system supporting light/dark modes via CSS variables

**Design System**
- Typography: Inter (primary) and JetBrains Mono (for financial data)
- Spacing scale: Tailwind units (2, 4, 6, 8) for consistency
- Responsive grid: 3-column desktop layout, single-column mobile
- Color system: HSL-based with semantic naming (primary, secondary, muted, accent, destructive)

**State Management**
- React Query for server state (transactions, goals, budgets, recurring transactions)
- React Context for theme management
- Local component state via hooks (form state, UI toggles)

**Form Handling**
- **React Hook Form** for performant form state management
- **Zod** for runtime schema validation integrated with forms via @hookform/resolvers
- Shared validation schemas between frontend and backend
- Support for custom categories alongside predefined options

**PDF Reporting**
- **jsPDF** and **html2canvas** for generating downloadable PDF reports
- Monthly and annual report generation
- Transaction summaries, category breakdown, financial metrics

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for RESTful API
- Separate development (index-dev.ts) and production (index-prod.ts) entry points
- Vite middleware integration in development for hot module replacement

**API Design**
- RESTful endpoints organized by feature:
  - Transactions: GET/POST/PUT/DELETE /api/transactions
  - Goals: GET/POST/PUT/DELETE /api/goals
  - Budgets: GET/POST/PUT/DELETE /api/budgets
  - Recurring Transactions: GET/POST/PUT/DELETE /api/recurring
- JSON request/response format
- Zod schema validation for all request bodies

**Storage Layer**
- Abstracted storage interface (IStorage) for flexibility
- DatabaseStorage implementation with Drizzle ORM
- Transaction safety and consistent error handling

### Data Storage

**Database Setup**
- **PostgreSQL** configured via Drizzle ORM
- Connection via Neon serverless driver (@neondatabase/serverless)
- Schema-first approach with migrations managed by drizzle-kit

**Schema Design**
```typescript
// Transactions
transactions table:
- id: UUID (auto-generated)
- description, amount, category, type (income/expense), date

// Savings Goals
goals table:
- id: UUID (auto-generated)
- name, targetAmount, currentAmount, deadline, createdAt

// Monthly Budgets
budgets table:
- id: UUID (auto-generated)
- category (unique), monthlyLimit, createdAt

// Recurring Transactions
recurringTransactions table:
- id: UUID (auto-generated)
- description, amount, category, type, frequency, nextDate, isActive, createdAt
```

**Data Validation**
- Shared Zod schemas ensure consistency between client and server
- Type inference from Drizzle schema provides TypeScript safety
- Custom category support: users can use predefined categories or create custom ones

### Features Implemented

1. **Dashboard with Statistics**
   - Real-time balance, income, and expense totals
   - Monthly spending trends with pie charts
   - Transaction filtering by period (week, month, year, custom)
   - Quick summary of savings goals progress

2. **Savings Goals Management**
   - Create goals with target amount and optional deadline
   - Track progress with visual indicators
   - Deposit/withdraw functionality
   - Edit or delete goals

3. **Category Budgets**
   - Set monthly spending limits per expense category
   - Visual alerts when approaching or exceeding limits
   - Red/yellow status indicators
   - Real-time spending tracking

4. **Recurring Transactions**
   - Create income or expense transactions that repeat
   - Support for daily, weekly, monthly, and yearly frequencies
   - Pause/resume active transactions
   - Edit or delete recurring transactions

5. **PDF Reports**
   - Generate monthly or annual financial reports
   - Includes totals, category breakdown, transaction list
   - Download as PDF file
   - Professional formatting with company branding

6. **Custom Categories**
   - Use predefined categories (Alimentação, Transporte, etc.)
   - Add custom categories specific to user needs
   - Works for transactions and recurring transactions

7. **Responsive Design**
   - Mobile-first approach
   - Desktop and tablet optimization
   - Light/dark mode support

### Authentication & Authorization

Currently, the application does not implement authentication. All financial data is accessible without user authentication. Future implementation would require:
- User session management
- Data isolation per user
- Route protection middleware

### External Dependencies

**Core Production Dependencies**
- **@neondatabase/serverless** - PostgreSQL database driver for serverless
- **drizzle-orm** - TypeScript ORM for type-safe database queries
- **express** - Backend web framework
- **@tanstack/react-query** - Async state management for React
- **react-hook-form** - Performant form library
- **zod** - Schema validation library
- **date-fns** - Date manipulation utilities
- **jspdf** - PDF generation
- **html2canvas** - HTML to canvas for PDF rendering

**UI Component Libraries**
- **@radix-ui/** packages - Accessible component primitives
- **tailwindcss** - Utility-first CSS framework
- **recharts** - Charting library for React
- **lucide-react** - Icon library

**Development Tools**
- **vite** - Build tool and dev server
- **typescript** - Static type checking
- **drizzle-kit** - Database migration management
- **esbuild** - JavaScript bundler for production

**Configuration Files**
- `drizzle.config.ts` - Database connection and migration settings
- `tailwind.config.ts` - Theme customization and content paths
- `vite.config.ts` - Build configuration with path aliases
- `tsconfig.json` - TypeScript compiler options

**Environment Variables Required**
- `DATABASE_URL` - PostgreSQL connection string (Neon)
- `NODE_ENV` - Environment mode (development/production)
- `SESSION_SECRET` - Session encryption key

## Recent Enhancements

### Phase 1: MVP Foundation (Completed)
- Basic CRUD for transactions
- Dashboard with statistics
- PostgreSQL integration with Drizzle ORM

### Phase 2: Advanced Features (Completed)
- Savings goals with progress tracking
- Monthly budgets with alerts
- Recurring transactions automation
- Support for custom categories

### Phase 3: Reporting (Completed)
- PDF report generation (monthly/annual)
- Financial summary metrics
- Transaction listing in reports
- Category-wise expense breakdown

## File Structure

```
client/src/
├── pages/
│   ├── dashboard.tsx      # Main dashboard with tabbed interface
│   ├── reports.tsx        # Reports generation page
│   └── not-found.tsx
├── components/
│   ├── transaction-form.tsx, transaction-list.tsx
│   ├── goal-card.tsx, goal-form.tsx
│   ├── budget-card.tsx, budget-form.tsx
│   ├── recurring-list.tsx, recurring-form.tsx
│   ├── report-generator.tsx
│   ├── expense-chart.tsx
│   ├── filter-bar.tsx
│   ├── stat-card.tsx
│   ├── theme-provider.tsx, theme-toggle.tsx
│   └── ui/              # shadcn/ui components
└── lib/queryClient.ts

server/
├── index-dev.ts         # Development server entry
├── index-prod.ts        # Production server entry
├── vite.ts              # Vite integration
├── routes.ts            # All API route definitions
├── storage.ts           # Database storage implementation
└── db.ts                # Database connection

shared/
└── schema.ts            # Zod schemas and Drizzle tables

public/
└── index.html
```

## Development Workflow

1. **Local Development**: `npm run dev` starts both frontend and backend with hot module replacement
2. **Database Migrations**: `npm run db:push` syncs schema changes to PostgreSQL
3. **Type Safety**: TypeScript and Zod provide end-to-end type safety
4. **Component Architecture**: Shared schemas ensure frontend-backend consistency

## Future Enhancements

- User authentication and multi-user support
- Transaction import (CSV/Excel)
- Advanced analytics and forecasting
- Mobile app version
- Integration with banking APIs
- Data export in multiple formats
- Scheduled transaction execution
- Budget templates and recommendations
