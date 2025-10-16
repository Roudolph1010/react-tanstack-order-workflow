import type { WorkflowConfig } from '@/types/workflow'
import { MOCK_WORKFLOWS } from '@/mocks/workflows'

// In-memory store that persists across calls within the session
let workflowStore: WorkflowConfig[] = structuredClone(MOCK_WORKFLOWS)

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getWorkflows(): Promise<WorkflowConfig[]> {
  await delay(400)
  return structuredClone(workflowStore)
}

export async function getWorkflow(id: string): Promise<WorkflowConfig> {
  await delay(300)
  const workflow = workflowStore.find((w) => w.id === id)
  if (!workflow) {
    throw new Error(`Workflow with id "${id}" not found`)
  }
  return structuredClone(workflow)
}

export async function updateWorkflow(
  id: string,
  data: Omit<WorkflowConfig, 'id' | 'updatedAt'>
): Promise<WorkflowConfig> {
  await delay(600)

  // 10% chance of simulated server error for realism
  if (Math.random() < 0.1) {
    throw new Error('Server error: failed to persist workflow changes. Please retry.')
  }

  const index = workflowStore.findIndex((w) => w.id === id)
  if (index === -1) {
    throw new Error(`Workflow with id "${id}" not found`)
  }

  const updated: WorkflowConfig = {
    ...data,
    id,
    updatedAt: new Date().toISOString(),
  }

  workflowStore[index] = updated
  return structuredClone(updated)
}

export async function checkWorkflowNameUnique(
  name: string,
  excludeId?: string
): Promise<boolean> {
  await delay(350)
  const trimmed = name.trim().toLowerCase()
  return !workflowStore.some(
    (w) => w.name.trim().toLowerCase() === trimmed && w.id !== excludeId
  )
}
