export type ImportanceLevel = 'A' | 'B' | 'C' | 'D';
export type UrgencyLevel = 0 | 1 | 2 | 3;

export const IMPORTANCE_LEVELS: ImportanceLevel[] = ['A', 'B', 'C', 'D'];
export const URGENCY_LEVELS: UrgencyLevel[] = [0, 1, 2, 3];

export interface Task {
  id: string;
  title: string;
  importance: ImportanceLevel;
  urgency: UrgencyLevel;
  done: boolean;
  /** Position offset within the matrix cell (relative px) */
  matrixOffset: { x: number; y: number };
  createdAt: string;
}

export function taskCode(task: Task): string {
  return `${task.importance}-${task.urgency}`;
}

/** Criticality score: lower = more critical. A=0, B=1, C=2, D=3. urgency stays as-is. */
export function criticalityScore(importance: ImportanceLevel, urgency: UrgencyLevel): number {
  const impScore = IMPORTANCE_LEVELS.indexOf(importance);
  return impScore + urgency;
}
