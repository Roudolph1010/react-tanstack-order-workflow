import { createRoute, Link } from '@tanstack/react-router'
import { rootRoute } from './root'
import { TopNav } from '@/components/layout/TopNav'
import { Button } from '@/components/ui/button'

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The workflow or page you're looking for doesn't exist.
        </p>
        <Button asChild>
          <Link to="/workflows">Back to Workflows</Link>
        </Button>
      </main>
    </div>
  )
}

export const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'workflows/not-found',
  component: NotFoundPage,
})
