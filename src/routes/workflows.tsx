import { createRoute, Outlet } from '@tanstack/react-router'
import { rootRoute } from './root'

export const workflowsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'workflows',
  component: () => <Outlet />,
})
