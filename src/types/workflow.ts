export interface WorkflowStep {
  id: string
  type: 'route' | 'split' | 'hold' | 'notify' | 'fallback' | 'expedite'
  enabled: boolean
  label: string
  conditionGroup: {
    operator: 'and' | 'or'
    conditions: Array<{
      field: string
      operator: 'eq' | 'neq' | 'gt' | 'lt' | 'in' | 'not_in'
      value: string | number | string[]
    }>
  }
  action: string
  parameters: Record<string, string | number | boolean>
}

export interface WorkflowConfig {
  id: string
  name: string
  status: 'active' | 'inactive' | 'draft'
  description: string
  priority: number
  routingStrategy: 'nearest' | 'cheapest' | 'fastest' | 'manual'
  eligibleChannels: string[]
  eligibleRegions: string[]
  minOrderValue: number | null
  maxOrderValue: number | null
  serviceLevel: 'standard' | 'express' | 'overnight'
  allowSplitShipment: boolean
  preferredNodes: string[]
  fallbackNode: string | null
  exceptionPolicy: {
    outOfStock: 'hold' | 'cancel' | 'substitute' | 'split'
    addressValidationFailure: 'hold' | 'cancel' | 'notify'
    fraudReview: 'hold' | 'cancel' | 'flag'
    carrierFailure: 'retry' | 'alternate' | 'hold'
  }
  notifications: {
    internalAlerts: boolean
    customerCommunication: boolean
    alertEmail: string | null
  }
  steps: WorkflowStep[]
  updatedAt: string
}

export type WorkflowStatus = WorkflowConfig['status']
export type RoutingStrategy = WorkflowConfig['routingStrategy']
export type ServiceLevel = WorkflowConfig['serviceLevel']
