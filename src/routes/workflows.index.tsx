import { createRoute } from '@tanstack/react-router'
import { workflowsRoute } from './workflows'
import { TopNav } from '@/components/layout/TopNav'
import { WorkflowsTable } from '@/features/workflows/WorkflowsTable'
import { useWorkflows } from '@/features/workflows/hooks'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

function WorkflowsListPage() {
  const { data, isLoading, isError, error, refetch } = useWorkflows()

  return (
    <div className="min-h-screen bg-background">
      <TopNav
        breadcrumbs={[
          { label: 'Workflows', to: '/workflows' },
        ]}
      />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Workflow Configurations</h1>
          <p className="text-muted-foreground mt-1">
            Manage order routing and fulfillment workflow rules
          </p>
        </div>

        {isError && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Failed to load workflows</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>{error instanceof Error ? error.message : 'Unknown error'}</span>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <WorkflowsTable data={data ?? []} isLoading={isLoading} />
      </main>
    </div>
  )
}

export const workflowsListRoute = createRoute({
  getParentRoute: () => workflowsRoute,
  path: '/',
  component: WorkflowsListPage,
})
