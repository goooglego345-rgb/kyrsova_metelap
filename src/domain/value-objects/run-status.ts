export enum RunStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export const RunStatusTransitions: Record<RunStatus, RunStatus[]> = {
  [RunStatus.PENDING]: [RunStatus.RUNNING, RunStatus.CANCELLED],
  [RunStatus.RUNNING]: [
    RunStatus.COMPLETED,
    RunStatus.FAILED,
    RunStatus.CANCELLED,
  ],
  [RunStatus.COMPLETED]: [],
  [RunStatus.FAILED]: [RunStatus.RUNNING], // Retry
  [RunStatus.CANCELLED]: [RunStatus.PENDING], // Restart
};

export function canTransition(from: RunStatus, to: RunStatus): boolean {
  return RunStatusTransitions[from]?.includes(to) ?? false;
}

export function isTerminalStatus(status: RunStatus): boolean {
  return [RunStatus.COMPLETED, RunStatus.FAILED, RunStatus.CANCELLED].includes(
    status,
  );
}

export function isActiveStatus(status: RunStatus): boolean {
  return [RunStatus.PENDING, RunStatus.RUNNING].includes(status);
}
