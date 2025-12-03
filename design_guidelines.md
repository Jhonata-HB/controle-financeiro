# Design Guidelines: Personal Finance Management App

## Design Approach
**System-Based Approach** - Drawing inspiration from modern fintech and productivity applications (Linear, Notion, Stripe Dashboard, Mint) with emphasis on data clarity, professional trustworthiness, and efficient information hierarchy.

**Core Principles:**
- Data-first: Financial information takes visual priority
- Scannable: Quick comprehension of balances and trends
- Trustworthy: Professional, clean aesthetic that builds confidence
- Efficient: Minimal friction for common tasks (add transaction, view balance)

## Layout System

**Spacing Scale:** Use Tailwind units of 2, 4, 6, and 8 for consistency
- Component padding: p-4, p-6
- Section margins: mb-6, mb-8
- Grid gaps: gap-4, gap-6
- Container spacing: px-6, py-8

**Grid Structure:**
- Dashboard: 3-column grid on desktop (lg:grid-cols-3), 1-column mobile
- Transaction list: Full-width table with responsive cards on mobile
- Main container: max-w-7xl with px-6

## Typography Hierarchy

**Font Stack:** Google Fonts - Inter (primary) + JetBrains Mono (numbers/data)

**Type Scale:**
- Page headings: text-3xl, font-bold
- Section titles: text-xl, font-semibold
- Card headers: text-lg, font-medium
- Body text: text-base
- Data labels: text-sm, font-medium
- Financial values: text-2xl or text-3xl, font-bold (JetBrains Mono)
- Small meta: text-xs

## Core Components

### Dashboard Cards
- Statistics cards displaying: Current Balance, Total Income, Total Expenses
- Each card: rounded-xl, p-6, shadow-sm
- Large number display with label above
- Optional trend indicator (arrow + percentage)

### Transaction List
- Desktop: Table with columns (Date, Description, Category, Amount, Actions)
- Mobile: Stacked cards with all info
- Alternating row treatment for readability
- Action buttons (edit/delete) aligned right
- Category badges: rounded-full, px-3, py-1, text-xs

### Charts Section
- Donut/Pie chart for expense distribution by category
- Use chart library (Chart.js or Recharts)
- Legend positioned beside or below chart
- min-h-80 for chart container

### Transaction Form
- Modal overlay or slide-in panel
- Fields: Description (text), Amount (number), Category (select), Date (date picker), Type (Income/Expense toggle)
- Full-width inputs with clear labels
- Primary action button (Save Transaction) prominent and full-width on mobile

### Filter Controls
- Horizontal row of filter chips/buttons
- Period selectors: This Month, Last 3 Months, This Year, Custom
- Active state clearly distinguished
- Positioned above transaction list

### Navigation
- Top navigation bar: Logo left, user profile/settings right
- Sidebar (optional for desktop): Dashboard, Transactions, Analytics, Settings
- Mobile: Bottom tab bar or hamburger menu

## Component Specifications

**Buttons:**
- Primary: px-6, py-3, rounded-lg, font-medium
- Secondary: outlined variant
- Icon buttons: p-2, rounded-lg (for edit/delete actions)
- Blurred backgrounds when over images (not applicable here)

**Input Fields:**
- Consistent height: h-12
- Padding: px-4
- Rounded corners: rounded-lg
- Clear focus states with ring

**Cards:**
- Rounded: rounded-xl
- Shadow: shadow-sm default, shadow-md on hover
- Padding: p-6
- Border treatment as alternative to shadow

**Icons:**
- Font Awesome (via CDN) for consistency
- Size: 16px (w-4 h-4) for inline, 20px (w-5 h-5) for buttons, 24px (w-6 h-6) for cards

## Layout Patterns

**Dashboard View:**
```
[3-column grid of stat cards]
[2-column layout: Expense Chart | Recent Transactions]
```

**Transactions View:**
```
[Filter controls bar]
[Add Transaction button - top right]
[Transaction table/list - full width]
[Pagination if needed]
```

**Visual Hierarchy:**
- Financial amounts: Largest, boldest elements
- Category badges: Small but distinctive
- Supporting labels: Subdued, smaller
- Actions: Present but not distracting

## Accessibility
- All form inputs have associated labels
- Focus indicators on all interactive elements
- Sufficient contrast ratios throughout
- Keyboard navigation support
- Screen reader friendly financial data (proper ARIA labels)

## Images
**Not applicable** - This is a data-focused web application. No hero images or decorative photography needed. Focus entirely on data visualization through charts and clean UI components.

## Animations
**Minimal and purposeful only:**
- Smooth transitions on hover states (150ms)
- Modal/panel entry (slide-in, 200ms)
- Loading states for data fetch
- No decorative animations

This design creates a professional, efficient financial management tool that prioritizes data clarity and user productivity over visual flourishes.