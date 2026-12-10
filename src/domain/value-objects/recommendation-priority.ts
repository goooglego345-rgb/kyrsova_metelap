export enum RecommendationPriority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export const RecommendationPriorityOrder: Record<
  RecommendationPriority,
  number
> = {
  [RecommendationPriority.CRITICAL]: 0,
  [RecommendationPriority.HIGH]: 1,
  [RecommendationPriority.MEDIUM]: 2,
  [RecommendationPriority.LOW]: 3,
};

export const RecommendationPriorityLabels: Record<
  RecommendationPriority,
  string
> = {
  [RecommendationPriority.CRITICAL]: '🔴 Critical',
  [RecommendationPriority.HIGH]: '🟠 High',
  [RecommendationPriority.MEDIUM]: '🟡 Medium',
  [RecommendationPriority.LOW]: '🟢 Low',
};

export function comparePriority(
  a: RecommendationPriority,
  b: RecommendationPriority,
): number {
  return RecommendationPriorityOrder[a] - RecommendationPriorityOrder[b];
}

export function isValidPriority(
  priority: string,
): priority is RecommendationPriority {
  return Object.values(RecommendationPriority).includes(
    priority as RecommendationPriority,
  );
}

export function getPriorityFromSeverity(
  severity: string,
): RecommendationPriority {
  const normalized = severity.toUpperCase();
  if (isValidPriority(normalized)) return normalized;
  return RecommendationPriority.MEDIUM;
}
