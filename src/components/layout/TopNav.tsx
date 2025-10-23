import { Link, useMatchRoute } from '@tanstack/react-router'
import { ChevronRight, Workflow } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  to?: string
}

interface TopNavProps {
  breadcrumbs?: BreadcrumbItem[]
}

export function TopNav({ breadcrumbs = [] }: TopNavProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center px-6">
        {/* Logo / App Name */}
        <Link to="/workflows" className="flex items-center gap-2 mr-6">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Workflow className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm tracking-tight">FlowOps</span>
        </Link>

        {/* Breadcrumbs */}
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1 text-sm text-muted-foreground">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                {crumb.to ? (
                  <Link
                    to={crumb.to}
                    className="hover:text-foreground transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground font-medium">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
            Demo Environment
          </span>
        </div>
      </div>
    </header>
  )
}
