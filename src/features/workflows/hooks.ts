import { useMutation, useQuery } from '@tanstack/react-query'
import { getWorkflow, getWorkflows, updateWorkflow } from '@/api/workflows'
import { queryClient } from '@/lib/queryClient'
import { workflowKeys } from './queryKeys'
import type { WorkflowConfig } from '@/types/workflow'

export function useWorkflows() {
  return useQuery({
    queryKey: workflowKeys.lists(),
    queryFn: getWorkflows,
  })
}

export function useWorkflow(id: string) {
  return useQuery({
    queryKey: workflowKeys.detail(id),
    queryFn: () => getWorkflow(id),
    enabled: !!id,
  })
}

export function useUpdateWorkflow() {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Omit<WorkflowConfig, 'id' | 'updatedAt'>
    }) => updateWorkflow(id, data),
    onSuccess: (updated) => {
      // Update the detail cache immediately
      queryClient.setQueryData(workflowKeys.detail(updated.id), updated)
      // Invalidate the list so it refetches
      queryClient.invalidateQueries({ queryKey: workflowKeys.lists() })
    },
  })
}
