# FlowOps - Order Workflow Configuration

A production-leaning SaaS frontend demo for an **Order Workflow Configuration** platform targeting logistics and fulfillment operations. Built to showcase the TanStack ecosystem working together in a real-world admin application.

## What This Demo Is

FlowOps lets operations teams configure, view, and edit order routing workflow rules. Each workflow defines:
- Which orders are eligible (by channel, region, value range, service level)
- How orders are routed to fulfillment nodes
- Exception handling policies (out-of-stock, fraud, carrier failures)
- Notification settings
- An ordered pipeline of workflow steps with conditional logic

The app ships with 8 realistic mock workflows (East Coast Express, B2B Priority Routing, International Standard, etc.) and a fully functional edit form with async validation and simulated save mutations.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

```bash
npm run build    # Production build
npm run preview  # Preview the production build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript (strict) |
| Build Tool | Vite 6 |
| Routing | TanStack Router v1 (typed routes) |
| Server State | TanStack Query v5 |
| Form State | TanStack Form v1 |
| Tables | TanStack Table v8 |
| Styling | Tailwind CSS v3 |
| UI Primitives | Radix UI (via shadcn/ui patterns) |
| API Layer | Local mock with simulated async delays |

## Architecture

### Project Structure

```
src/
  routes/           # TanStack Router route definitions
  features/
    workflows/      # Workflow-specific components, hooks, query keys
  components/
    ui/             # shadcn/ui components (Button, Input, Select, etc.)
    layout/         # TopNav with breadcrumbs
  lib/              # queryClient, router, utils
  api/              # Typed async API layer (in-memory mock store)
  mocks/            # Seed data for workflows and available nodes
  types/            # Shared TypeScript interfaces
```

### TanStack Router

Code-based routing is used (not file-based). The route tree is constructed in `src/routes/routeTree.ts` and composed from individual route files. The router is typed via module augmentation. Key routes:

- `/` - redirects to `/workflows`
- `/workflows` - list page
- `/workflows/$workflowId` - detail/edit page (typed `$workflowId` param)
- `/workflows/not-found` - explicit 404 fallback

The router context carries `queryClient` so loaders can prefetch data.

### TanStack Query

`QueryClient` lives in `src/lib/queryClient.ts`. Query keys are namespaced in `src/features/workflows/queryKeys.ts` following the factory pattern (`workflowKeys.lists()`, `workflowKeys.detail(id)`).

Custom hooks (`useWorkflows`, `useWorkflow`, `useUpdateWorkflow`) wrap `useQuery` and `useMutation`. After a successful mutation the detail cache is updated immediately with `setQueryData` and the list query is invalidated.

The `updateWorkflow` API function has a 10% random error rate to demonstrate error states and the retry flow.

### TanStack Form

The detail page uses `useForm` from `@tanstack/react-form` with the `form.Field` render-prop pattern throughout. Features demonstrated:

- `validators.onChange` for synchronous inline validation
- `validators.onChangeAsync` + `onChangeAsyncDebounceMs` for the workflow name uniqueness check (debounced 500ms, shows spinner)
- `form.state.isDirty` drives the "Unsaved changes" indicator and disables the Save button when pristine
- `form.state.isSubmitting` shows a loading spinner on the Save button
- `form.reset()` on the Discard button restores all fields to the last-loaded server state
- `form.Subscribe` for conditional rendering (alert email shown only when internal alerts is enabled)
- Cross-field validation between `minOrderValue` and `maxOrderValue`

### TanStack Table

The workflows list uses `useReactTable` with:
- `getCoreRowModel` + `getSortedRowModel` + `getFilteredRowModel`
- Typed `ColumnDef<WorkflowConfig>[]` column definitions
- Controlled sorting state (default: priority ascending)
- Global filter for name/description text search
- Status filter implemented via pre-filtered data passed to the table

### State Boundaries

- **Server state** (list of workflows, individual workflow): TanStack Query
- **Form state** (edits in progress, validation, dirty tracking): TanStack Form
- **UI state** (search text, sort, status filter, step expand/collapse): local `useState`
- No global client state store needed (no Zustand/Redux)
