import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  GripVertical,
} from 'lucide-react'
import type { WorkflowStep } from '@/types/workflow'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function generateId() {
  return `step-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function createEmptyStep(): WorkflowStep {
  return {
    id: generateId(),
    type: 'route',
    enabled: true,
    label: 'New Step',
    conditionGroup: {
      operator: 'and',
      conditions: [],
    },
    action: '',
    parameters: {},
  }
}

const STEP_TYPE_COLORS: Record<WorkflowStep['type'], string> = {
  route: 'bg-blue-100 text-blue-800',
  split: 'bg-purple-100 text-purple-800',
  hold: 'bg-amber-100 text-amber-800',
  notify: 'bg-teal-100 text-teal-800',
  fallback: 'bg-orange-100 text-orange-800',
  expedite: 'bg-rose-100 text-rose-800',
}

const CONDITION_FIELDS = [
  'order.value',
  'order.region',
  'order.channel',
  'order.type',
  'order.itemCount',
  'customer.tier',
  'inventory.multiNode',
  'shipment.carrier',
  'item.storageClass',
  'item.condition',
  'fraud.score',
  'customs.status',
  'carrier.coldCertified',
  'event.type',
]

interface StepConditionRowProps {
  condition: WorkflowStep['conditionGroup']['conditions'][number]
  onChange: (c: WorkflowStep['conditionGroup']['conditions'][number]) => void
  onRemove: () => void
}

function StepConditionRow({ condition, onChange, onRemove }: StepConditionRowProps) {
  return (
    <div className="flex items-center gap-2">
      <Select
        value={condition.field}
        onValueChange={(v) => onChange({ ...condition, field: v })}
      >
        <SelectTrigger className="w-44 text-xs h-8">
          <SelectValue placeholder="field" />
        </SelectTrigger>
        <SelectContent>
          {CONDITION_FIELDS.map((f) => (
            <SelectItem key={f} value={f} className="text-xs">
              {f}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={condition.operator}
        onValueChange={(v) =>
          onChange({ ...condition, operator: v as typeof condition.operator })
        }
      >
        <SelectTrigger className="w-24 text-xs h-8">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="eq">=</SelectItem>
          <SelectItem value="neq">≠</SelectItem>
          <SelectItem value="gt">&gt;</SelectItem>
          <SelectItem value="lt">&lt;</SelectItem>
          <SelectItem value="in">in</SelectItem>
          <SelectItem value="not_in">not in</SelectItem>
        </SelectContent>
      </Select>

      <Input
        className="flex-1 text-xs h-8"
        placeholder="value"
        value={Array.isArray(condition.value) ? condition.value.join(', ') : String(condition.value)}
        onChange={(e) => {
          const raw = e.target.value
          if (condition.operator === 'in' || condition.operator === 'not_in') {
            onChange({ ...condition, value: raw.split(',').map((s) => s.trim()) })
          } else {
            // Try numeric
            const num = parseFloat(raw)
            onChange({ ...condition, value: isNaN(num) ? raw : num })
          }
        }}
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
        onClick={onRemove}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}

interface WorkflowStepCardProps {
  step: WorkflowStep
  index: number
  total: number
  onChange: (step: WorkflowStep) => void
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}

function WorkflowStepCard({
  step,
  index,
  total,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: WorkflowStepCardProps) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div className={`rounded-lg border bg-card transition-all ${!step.enabled ? 'opacity-60' : ''}`}>
      {/* Step header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />

        <span className="text-xs font-mono text-muted-foreground w-5 shrink-0">
          {index + 1}
        </span>

        <Switch
          checked={step.enabled}
          onCheckedChange={(v) => onChange({ ...step, enabled: v })}
          className="shrink-0"
        />

        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STEP_TYPE_COLORS[step.type]}`}>
          {step.type}
        </span>

        <span className="font-medium text-sm flex-1 min-w-0 truncate">{step.label}</span>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === 0}
            onClick={onMoveUp}
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={index === total - 1}
            onClick={onMoveDown}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={onRemove}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Step body */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t">
          <div className="grid grid-cols-2 gap-3 pt-4">
            {/* Label */}
            <div className="space-y-1.5">
              <Label className="text-xs">Step Label</Label>
              <Input
                className="text-sm"
                value={step.label}
                onChange={(e) => onChange({ ...step, label: e.target.value })}
                placeholder="Step label"
              />
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <Label className="text-xs">Step Type</Label>
              <Select
                value={step.type}
                onValueChange={(v) => onChange({ ...step, type: v as WorkflowStep['type'] })}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="route">Route</SelectItem>
                  <SelectItem value="split">Split</SelectItem>
                  <SelectItem value="hold">Hold</SelectItem>
                  <SelectItem value="notify">Notify</SelectItem>
                  <SelectItem value="fallback">Fallback</SelectItem>
                  <SelectItem value="expedite">Expedite</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Action */}
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Action</Label>
              <Input
                className="text-sm font-mono"
                value={step.action}
                onChange={(e) => onChange({ ...step, action: e.target.value })}
                placeholder="ACTION_NAME"
              />
            </div>
          </div>

          {/* Condition Group */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Conditions</Label>
              <Select
                value={step.conditionGroup.operator}
                onValueChange={(v) =>
                  onChange({
                    ...step,
                    conditionGroup: {
                      ...step.conditionGroup,
                      operator: v as 'and' | 'or',
                    },
                  })
                }
              >
                <SelectTrigger className="w-20 h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="and">AND</SelectItem>
                  <SelectItem value="or">OR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 pl-3 border-l-2 border-muted">
              {step.conditionGroup.conditions.map((cond, ci) => (
                <StepConditionRow
                  key={ci}
                  condition={cond}
                  onChange={(updated) => {
                    const conditions = [...step.conditionGroup.conditions]
                    conditions[ci] = updated
                    onChange({
                      ...step,
                      conditionGroup: { ...step.conditionGroup, conditions },
                    })
                  }}
                  onRemove={() => {
                    const conditions = step.conditionGroup.conditions.filter(
                      (_, i) => i !== ci
                    )
                    onChange({
                      ...step,
                      conditionGroup: { ...step.conditionGroup, conditions },
                    })
                  }}
                />
              ))}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground"
                onClick={() =>
                  onChange({
                    ...step,
                    conditionGroup: {
                      ...step.conditionGroup,
                      conditions: [
                        ...step.conditionGroup.conditions,
                        { field: 'order.value', operator: 'eq', value: '' },
                      ],
                    },
                  })
                }
              >
                <Plus className="h-3 w-3 mr-1" />
                Add condition
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface WorkflowStepsFieldProps {
  steps: WorkflowStep[]
  onChange: (steps: WorkflowStep[]) => void
}

export function WorkflowStepsField({ steps, onChange }: WorkflowStepsFieldProps) {
  const handleStepChange = (index: number, updated: WorkflowStep) => {
    const next = [...steps]
    next[index] = updated
    onChange(next)
  }

  const handleRemove = (index: number) => {
    onChange(steps.filter((_, i) => i !== index))
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const next = [...steps]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    onChange(next)
  }

  const handleMoveDown = (index: number) => {
    if (index === steps.length - 1) return
    const next = [...steps]
    ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
    onChange(next)
  }

  return (
    <div className="space-y-3">
      {steps.length === 0 && (
        <div className="text-center py-8 text-muted-foreground border rounded-lg border-dashed">
          <p className="text-sm">No steps configured</p>
          <p className="text-xs mt-1">Add steps to define the workflow execution pipeline</p>
        </div>
      )}

      {steps.map((step, index) => (
        <WorkflowStepCard
          key={step.id}
          step={step}
          index={index}
          total={steps.length}
          onChange={(updated) => handleStepChange(index, updated)}
          onRemove={() => handleRemove(index)}
          onMoveUp={() => handleMoveUp(index)}
          onMoveDown={() => handleMoveDown(index)}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...steps, createEmptyStep()])}
        className="w-full border-dashed"
      >
        <Plus className="h-4 w-4 mr-1" />
        Add Step
      </Button>
    </div>
  )
}
