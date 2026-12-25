import type { Task } from '../types'

/** Only the helper that soc/ioc.ts imports. */
export function flattenTasks(tasks: Task[], parentId: string | null = null): { task: Task; parentId: string | null }[] {
  return tasks.flatMap((task) => [{ task, parentId }, ...flattenTasks(task.subtasks, task.id)])
}
