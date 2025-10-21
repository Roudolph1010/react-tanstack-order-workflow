import { createRoute, Link } from '@tanstack/react-router'
import { workflowsRoute } from './workflows'
import { TopNav } from '@/components/layout/TopNav'
import { WorkflowForm } from '@/features/workflows/WorkflowForm'
import { useWorkflow } from '@/features/workflows/hooks'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

function WorkflowDetailPage() {
  const { workflowId } = workflowDetailRoute.useParams()
  const { data: workflow, isLoading, isError, error, refetch } = useWorkflow(workflowId)

  const statusVariants = {
    active: 'success' as const,
    inactive: 'muted' as const,
    draft: 'warning' as const,
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNav
        breadcrumbs={[
          { label: 'Workflows', to: '/workflows' },
          { label: isLoading ? '...' : (workflow?.name ?? 'Not Found') },
        ]}
      />
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Back link */}
        <Button variant="ghost" size="sm" className="mb-4 -ml-2" asChild>
          <Link to="/workflows">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Workflows
          </Link>
        </Button>

        {isLoading && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        )}

        {isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Failed to load workflow</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>{error instanceof Error ? error.message : 'Unknown error'}</span>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {workflow && (
          <>
            <div className="mb-6 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-bold tracking-tight">{workflow.name}</h1>
                  <Badge variant={statusVariants[workflow.status]} className="capitalize">
                    {workflow.status}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-sm">
                  ID: <span className="font-mono">{workflow.id}</span>
                  {' · '}
                  Last updated: {formatDate(workflow.updatedAt)}
                </p>
              </div>
            </div>

            <WorkflowForm workflow={workflow} />
          </>
        )}
      </main>
    </div>
  )
}

export const workflowDetailRoute = createRoute({
  getParentRoute: () => workflowsRoute,
  path: '$workflowId',
  component: WorkflowDetailPage,
})
