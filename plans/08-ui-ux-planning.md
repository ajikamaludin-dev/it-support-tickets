# 8. UI / UX Planning

## Layout Structure

```
┌──────────────────────────────────────────────────────────────┐
│  [Logo]  [Search Tickets...]            [Agent Name ▼]       │  ← Top navbar
├────────────┬─────────────────────────────────────────────────┤
│            │                                                 │
│  Dashboard │   Main Content Area                             │
│  Tickets    │   (React Router <Outlet />)                     │
│            │                                                 │
│            │   ┌──────────────────────────────────────┐      │
│            │   │  Total  │  Open  │  In Progress │ High│     │  ← KPI Cards
│            │   │   72    │   15   │      8       │  4  │     │
│            │   └──────────────────────────────────────┘      │
│            │                                                 │
│            │   ┌──Filters─────────────────────────────┐      │
│            │   │  [Status ▼] [Priority ▼] [Search...] │      │
│            │   └──────────────────────────────────────┘      │
│            │                                                 │
│            │   ┌──Data Table──────────────────────────┐      │
│            │   │  Title  │ Status │ Priority │ Date   │     │
│            │   │  ─────  │ ────── │ ──────── │ ─────  │     │
│            │   │  ...    │  ●Open  │  !High   │  ...   │     │
│            │   │  ...    │  ●In Pr │  !Med    │  ...   │     │
│            │   └──────────────────────────────────────┘      │
│            │                                                 │
│            │   ┌──Pagination─────────────────────────┐       │
│            │   │  < 1 2 3 ... 10 >                    │       │
│            │   └──────────────────────────────────────┘       │
│            │                                                 │
│            │                                                 │
├────────────┴─────────────────────────────────────────────────┤
│  Footer / Status                                              │
└──────────────────────────────────────────────────────────────┘
     Sidebar
  (collapsible)
```

## Color Semantics

### Status Colors

| Status | Badge Variant | Hex |
|--------|--------------|-----|
| Open | `default` / blue | `#3b82f6` |
| In Progress | `secondary` / amber | `#f59e0b` |
| Resolved | (custom `success`) / green | `#22c55e` |
| Closed | `outline` / gray | `#6b7280` |

### Priority Colors

| Priority | Badge Variant | Hex |
|----------|--------------|-----|
| Low | `outline` | `#94a3b8` |
| Medium | `default` | `#3b82f6` |
| High | `destructive` / orange | `#f97316` |
| Critical | `destructive` / red | `#ef4444` |

## shadcn Components Used

| UI Element | shadcn Component | Notes |
|------------|-----------------|-------|
| App shell | `Card` | Main content area wrapper |
| KPI cards | `Card`, `CardHeader`, `CardTitle`, `CardContent` | 4 stat cards in a grid |
| Ticket table | `Table` + `DataTable` from TanStack | Sortable, paginated |
| Status/priority badges | `Badge` | With variant per status/priority |
| Create/edit form | `Dialog` | Modal with form |
| Form fields | `Form`, `Input`, `Textarea`, `Select` | React Hook Form integration |
| Filter drawer (mobile) | `Sheet` | Slides in from side |
| User menu | `DropdownMenu` | Avatar + name dropdown |
| Navigation | `Sheet` (mobile), static sidebar (desktop) | Collapsible |
| Pagination | `Button` | Custom pagination control |
| Toast notifications | `Toast` or Sonner | After mutations |
| Loading state | `Skeleton` | Placeholder cards/rows |
| Empty state | `Card` + custom illustration | When no tickets |
| Comment thread | `Card`, `Separator`, `Avatar` | Chronological list |
| Search input | `Input` with search icon | Debounced, 300ms |
| Tabs | `Tabs` | Future: separate "My Tickets" / "All Tickets" |
| Date picker | `Popover` + `Calendar` | For date range filter (future) |
| Column visibility | `DropdownMenu` | Toggle columns in data table |
| Confirm actions | `AlertDialog` | Delete confirmation |

## Responsive Design Strategy

| Breakpoint | Layout Changes |
|------------|----------------|
| ≥1024px (desktop) | Full sidebar, data table, inline filters |
| 768-1023px (tablet) | Collapsed sidebar (icons only), data table with fewer columns |
| <768px (mobile) | Hamburger menu (Sheet), card list instead of table, filters in Sheet |

### Mobile Considerations

- Data table transforms to a stack of cards on mobile
- Filters accessible via a "Filter" button that opens a Sheet
- Status and priority badges remain readable at small sizes
- Touch targets ≥44px (accessibility)
- Dialog forms go fullscreen on mobile

## Accessibility

- All interactive elements keyboard-navigable
- Proper ARIA labels on icons
- Focus visible indicators
- Color not the only indicator (text labels on badges)
- Responsive font sizes using Tailwind's `text-sm` / `text-base`
