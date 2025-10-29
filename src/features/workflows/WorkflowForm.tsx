import { useCallback, useMemo, useRef, useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { AlertCircle, CheckCircle2, Loader2, RotateCcw, Save } from 'lucide-react'
import type { WorkflowConfig, WorkflowStep } from '@/types/workflow'
import { checkWorkflowNameUnique } from '@/api/workflows'
import { useUpdateWorkflow } from './hooks'
import { toast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AVAILABLE_NODES } from '@/mocks/workflows'
import { WorkflowStepsField } from './WorkflowStepsField'

const CHANNELS = ['web', 'mobile', 'api', 'wholesale', 'marketplace'] as const
const REGIONS = ['NA', 'EU', 'APAC', 'LATAM', 'MEA'] as const

function FieldError({ errors }: { errors: string[] }) {
  if (!errors.length) return null
  return (
    <p className="text-xs text-destructive mt-1 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" />
      {errors[0]}
    </p>
  )
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      <Separator className="mt-4" />
    </div>
  )
}

interface WorkflowFormProps {
  workflow: WorkflowConfig
}

export function WorkflowForm({ workflow }: WorkflowFormProps) {
  const updateMutation = useUpdateWorkflow()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Debounce timer for async name validation
  const nameDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Stable defaultValues — must not change on re-render or isDirty will never be true
  const defaultValues = useMemo(() => ({
    name: workflow.name,
    status: workflow.status,
    description: workflow.description,
    priority: workflow.priority,
    eligibleChannels: [...workflow.eligibleChannels],
    eligibleRegions: [...workflow.eligibleRegions],
    minOrderValue: workflow.minOrderValue,
    maxOrderValue: workflow.maxOrderValue,
    serviceLevel: workflow.serviceLevel,
    routingStrategy: workflow.routingStrategy,
    preferredNodes: [...workflow.preferredNodes],
    allowSplitShipment: workflow.allowSplitShipment,
    fallbackNode: workflow.fallbackNode,
    exceptionPolicy: { ...workflow.exceptionPolicy },
    notifications: { ...workflow.notifications },
    steps: workflow.steps.map((s) => ({
      ...s,
      conditionGroup: {
        ...s.conditionGroup,
        conditions: s.conditionGroup.conditions.map((c) => ({ ...c })),
      },
    })),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [workflow.id]) // only reinitialize when switching to a different workflow

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      setSaveError(null)
      setSaveSuccess(false)
      try {
        await updateMutation.mutateAsync({
          id: workflow.id,
          data: value as Omit<WorkflowConfig, 'id' | 'updatedAt'>,
        })
        // Reset form baseline to current values so isDirty becomes false
        form.reset(value)
        setSaveSuccess(true)
        toast({
          variant: 'success',
          title: 'Workflow saved',
          description: `"${value.name}" has been updated successfully.`,
        })
        setTimeout(() => setSaveSuccess(false), 3000)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error'
        setSaveError(msg)
        toast({
          variant: 'destructive',
          title: 'Save failed',
          description: msg,
        })
      }
    },
  })

  const handleReset = useCallback(() => {
    form.reset()
    setSaveError(null)
    setSaveSuccess(false)
  }, [form])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="space-y-10"
    >
      {/* Dirty state indicator + actions — uses form.Subscribe for reactive updates */}
      <form.Subscribe selector={(s) => ({ isDirty: s.isDirty, isSubmitting: s.isSubmitting })}>
        {({ isDirty, isSubmitting }) => (
          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/50 border sticky top-14 z-10">
            <div className="flex items-center gap-2 text-sm">
              {isDirty ? (
                <Badge variant="warning" className="gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse inline-block" />
                  Unsaved changes
                </Badge>
              ) : saveSuccess ? (
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved
                </Badge>
              ) : (
                <span className="text-muted-foreground">No changes</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={!isDirty || isSubmitting}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Discard
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!isDirty || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5 mr-1" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </form.Subscribe>

      {/* Save error alert */}
      {saveError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{saveError}</span>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="ml-4 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => form.handleSubmit()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* ── Section 1: General ── */}
      <div>
        <SectionHeader
          title="General"
          description="Basic workflow identification and scheduling priority."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Name */}
          <form.Field
            name="name"
            validators={{
              onChange: ({ value }) => {
                if (!value.trim()) return 'Name is required'
                if (value.trim().length < 3) return 'Name must be at least 3 characters'
                return undefined
              },
              onChangeAsyncDebounceMs: 500,
              onChangeAsync: async ({ value }) => {
                const isUnique = await checkWorkflowNameUnique(value.trim(), workflow.id)
                return isUnique ? undefined : 'A workflow with this name already exists'
              },
            }}
          >
            {(field) => (
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor={field.name}>
                  Workflow Name <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="e.g. East Coast Express"
                    className={field.state.meta.errors.length ? 'border-destructive' : ''}
                  />
                  {field.state.meta.isValidating && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                <FieldError errors={field.state.meta.errors.filter(Boolean).map(String)} />
              </div>
            )}
          </form.Field>

          {/* Status */}
          <form.Field name="status">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) => field.handleChange(v as WorkflowConfig['status'])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* Priority */}
          <form.Field
            name="priority"
            validators={{
              onChange: ({ value }) => {
                if (value === null || value === undefined) return 'Priority is required'
                if (value < 1 || value > 100) return 'Priority must be between 1 and 100'
                return undefined
              },
            }}
          >
            {(field) => (
              <div className="space-y-1.5">
                <Label htmlFor={field.name}>
                  Priority <span className="text-xs text-muted-foreground">(1 = highest)</span>
                </Label>
                <Input
                  id={field.name}
                  type="number"
                  min={1}
                  max={100}
                  value={field.state.value ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(parseInt(e.target.value, 10))}
                  className={field.state.meta.errors.length ? 'border-destructive' : ''}
                />
                <FieldError errors={field.state.meta.errors.filter(Boolean).map(String)} />
              </div>
            )}
          </form.Field>

          {/* Description */}
          <form.Field name="description">
            {(field) => (
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor={field.name}>Description</Label>
                <Textarea
                  id={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Describe what this workflow does and when it applies..."
                  rows={3}
                />
              </div>
            )}
          </form.Field>
        </div>
      </div>

      {/* ── Section 2: Order Eligibility ── */}
      <div>
        <SectionHeader
          title="Order Eligibility"
          description="Define which orders are eligible to be processed by this workflow."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Eligible Channels */}
          <form.Field name="eligibleChannels">
            {(field) => (
              <div className="space-y-2">
                <Label>Eligible Channels</Label>
                <div className="space-y-2">
                  {CHANNELS.map((ch) => (
                    <label key={ch} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={field.state.value.includes(ch)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.handleChange([...field.state.value, ch])
                          } else {
                            field.handleChange(field.state.value.filter((v) => v !== ch))
                          }
                        }}
                      />
                      <span className="text-sm capitalize">{ch}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </form.Field>

          {/* Eligible Regions */}
          <form.Field name="eligibleRegions">
            {(field) => (
              <div className="space-y-2">
                <Label>Eligible Regions</Label>
                <div className="space-y-2">
                  {REGIONS.map((region) => (
                    <label key={region} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={field.state.value.includes(region)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.handleChange([...field.state.value, region])
                          } else {
                            field.handleChange(field.state.value.filter((v) => v !== region))
                          }
                        }}
                      />
                      <span className="text-sm">{region}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </form.Field>

          {/* Min Order Value */}
          <form.Field
            name="minOrderValue"
            validators={{
              onChange: ({ value, fieldApi }) => {
                const max = fieldApi.form.getFieldValue('maxOrderValue')
                if (value !== null && max !== null && value > max) {
                  return 'Min must be less than max order value'
                }
                return undefined
              },
            }}
          >
            {(field) => (
              <div className="space-y-1.5">
                <Label htmlFor={field.name}>Min Order Value (USD)</Label>
                <Input
                  id={field.name}
                  type="number"
                  min={0}
                  placeholder="No minimum"
                  value={field.state.value ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(
                      e.target.value === '' ? null : parseFloat(e.target.value)
                    )
                  }
                  className={field.state.meta.errors.length ? 'border-destructive' : ''}
                />
                <FieldError errors={field.state.meta.errors.filter(Boolean).map(String)} />
              </div>
            )}
          </form.Field>

          {/* Max Order Value */}
          <form.Field
            name="maxOrderValue"
            validators={{
              onChange: ({ value, fieldApi }) => {
                const min = fieldApi.form.getFieldValue('minOrderValue')
                if (value !== null && min !== null && value < min) {
                  return 'Max must be greater than min order value'
                }
                return undefined
              },
            }}
          >
            {(field) => (
              <div className="space-y-1.5">
                <Label htmlFor={field.name}>Max Order Value (USD)</Label>
                <Input
                  id={field.name}
                  type="number"
                  min={0}
                  placeholder="No maximum"
                  value={field.state.value ?? ''}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(
                      e.target.value === '' ? null : parseFloat(e.target.value)
                    )
                  }
                  className={field.state.meta.errors.length ? 'border-destructive' : ''}
                />
                <FieldError errors={field.state.meta.errors.filter(Boolean).map(String)} />
              </div>
            )}
          </form.Field>

          {/* Service Level */}
          <form.Field name="serviceLevel">
            {(field) => (
              <div className="space-y-2 sm:col-span-2">
                <Label>Service Level</Label>
                <div className="flex gap-4">
                  {(['standard', 'express', 'overnight'] as const).map((level) => (
                    <label
                      key={level}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="serviceLevel"
                        value={level}
                        checked={field.state.value === level}
                        onChange={() => field.handleChange(level)}
                        className="accent-primary"
                      />
                      <span className="text-sm capitalize">{level}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </form.Field>
        </div>
      </div>

      {/* ── Section 3: Inventory & Routing ── */}
      <div>
        <SectionHeader
          title="Inventory & Routing"
          description="Configure how orders are routed to fulfillment nodes."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Routing Strategy */}
          <form.Field name="routingStrategy">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Routing Strategy</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) =>
                    field.handleChange(v as WorkflowConfig['routingStrategy'])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nearest">Nearest Node</SelectItem>
                    <SelectItem value="cheapest">Cheapest Route</SelectItem>
                    <SelectItem value="fastest">Fastest Route</SelectItem>
                    <SelectItem value="manual">Manual Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* Allow Split Shipment */}
          <form.Field name="allowSplitShipment">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Split Shipment</Label>
                <div className="flex items-center gap-3 h-9">
                  <Switch
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                    id="allowSplitShipment"
                  />
                  <label
                    htmlFor="allowSplitShipment"
                    className="text-sm cursor-pointer text-muted-foreground"
                  >
                    {field.state.value ? 'Allowed' : 'Not allowed'}
                  </label>
                </div>
              </div>
            )}
          </form.Field>

          {/* Preferred Nodes */}
          <form.Field name="preferredNodes">
            {(field) => (
              <div className="space-y-2 sm:col-span-2">
                <Label>Preferred Fulfillment Nodes</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AVAILABLE_NODES.map((node) => (
                    <label key={node.id} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={field.state.value.includes(node.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            field.handleChange([...field.state.value, node.id])
                          } else {
                            field.handleChange(
                              field.state.value.filter((v) => v !== node.id)
                            )
                          }
                        }}
                      />
                      <span className="text-xs">{node.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </form.Field>

          {/* Fallback Node */}
          <form.Field name="fallbackNode">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Fallback Node</Label>
                <Select
                  value={field.state.value ?? '__none__'}
                  onValueChange={(v) => field.handleChange(v === '__none__' ? null : v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {AVAILABLE_NODES.map((node) => (
                      <SelectItem key={node.id} value={node.id}>
                        {node.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>
        </div>
      </div>

      {/* ── Section 4: Exception Handling ── */}
      <div>
        <SectionHeader
          title="Exception Handling"
          description="Define how the workflow responds to common exception scenarios."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Out of Stock */}
          <form.Field name="exceptionPolicy.outOfStock">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Out of Stock</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) =>
                    field.handleChange(v as WorkflowConfig['exceptionPolicy']['outOfStock'])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hold">Hold Order</SelectItem>
                    <SelectItem value="cancel">Cancel Order</SelectItem>
                    <SelectItem value="substitute">Substitute Item</SelectItem>
                    <SelectItem value="split">Split Shipment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* Address Validation Failure */}
          <form.Field name="exceptionPolicy.addressValidationFailure">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Address Validation Failure</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) =>
                    field.handleChange(
                      v as WorkflowConfig['exceptionPolicy']['addressValidationFailure']
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hold">Hold Order</SelectItem>
                    <SelectItem value="cancel">Cancel Order</SelectItem>
                    <SelectItem value="notify">Notify Customer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* Fraud Review */}
          <form.Field name="exceptionPolicy.fraudReview">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Fraud Review</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) =>
                    field.handleChange(
                      v as WorkflowConfig['exceptionPolicy']['fraudReview']
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hold">Hold Order</SelectItem>
                    <SelectItem value="cancel">Cancel Order</SelectItem>
                    <SelectItem value="flag">Flag for Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          {/* Carrier Failure */}
          <form.Field name="exceptionPolicy.carrierFailure">
            {(field) => (
              <div className="space-y-1.5">
                <Label>Carrier Failure</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(v) =>
                    field.handleChange(
                      v as WorkflowConfig['exceptionPolicy']['carrierFailure']
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retry">Retry Carrier</SelectItem>
                    <SelectItem value="alternate">Use Alternate Carrier</SelectItem>
                    <SelectItem value="hold">Hold Shipment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>
        </div>
      </div>

      {/* ── Section 5: Notifications ── */}
      <div>
        <SectionHeader
          title="Notifications"
          description="Configure alerting and customer communication settings."
        />
        <div className="space-y-5">
          <form.Field name="notifications.internalAlerts">
            {(field) => (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label className="text-sm font-medium">Internal Alerts</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Notify operations team when exceptions occur
                  </p>
                </div>
                <Switch
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
              </div>
            )}
          </form.Field>

          <form.Field name="notifications.customerCommunication">
            {(field) => (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label className="text-sm font-medium">Customer Communication</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Send automated emails/SMS to customers on status changes
                  </p>
                </div>
                <Switch
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
              </div>
            )}
          </form.Field>

          {/* Alert Email - conditional on internalAlerts */}
          <form.Subscribe selector={(s) => s.values.notifications.internalAlerts}>
            {(internalAlerts) =>
              internalAlerts ? (
                <form.Field
                  name="notifications.alertEmail"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return undefined
                      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                      return emailRe.test(value) ? undefined : 'Enter a valid email address'
                    },
                  }}
                >
                  {(field) => (
                    <div className="space-y-1.5">
                      <Label htmlFor={field.name}>Alert Email Address</Label>
                      <Input
                        id={field.name}
                        type="email"
                        placeholder="ops-team@example.com"
                        value={field.state.value ?? ''}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(e.target.value || null)
                        }
                        className={field.state.meta.errors.length ? 'border-destructive' : ''}
                      />
                      <FieldError errors={field.state.meta.errors.filter(Boolean).map(String)} />
                    </div>
                  )}
                </form.Field>
              ) : null
            }
          </form.Subscribe>
        </div>
      </div>

      {/* ── Section 6: Workflow Steps ── */}
      <div>
        <SectionHeader
          title="Workflow Steps"
          description="Define the ordered sequence of actions this workflow executes."
        />
        <form.Field name="steps">
          {(field) => (
            <WorkflowStepsField
              steps={field.state.value as WorkflowStep[]}
              onChange={(steps) => field.handleChange(steps)}
            />
          )}
        </form.Field>
      </div>

      {/* Bottom save actions */}
      <form.Subscribe selector={(s) => ({ isDirty: s.isDirty, isSubmitting: s.isSubmitting })}>
        {({ isDirty, isSubmitting }) => (
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={!isDirty || isSubmitting}
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Discard Changes
            </Button>
            <Button
              type="submit"
              disabled={!isDirty || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 mr-1" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  )
}
