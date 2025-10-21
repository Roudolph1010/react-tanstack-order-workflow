import { rootRoute } from './root'
import { indexRoute } from './index'
import { workflowsRoute } from './workflows'
import { workflowsListRoute } from './workflows.index'
import { workflowDetailRoute } from './workflows.$workflowId'
import { notFoundRoute } from './not-found'

// Build the typed route tree
export const routeTree = rootRoute.addChildren([
  indexRoute,
  workflowsRoute.addChildren([workflowsListRoute, workflowDetailRoute]),
  notFoundRoute,
])
