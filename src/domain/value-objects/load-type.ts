export enum LoadType {
  STRESS = 'STRESS',
  SPIKE = 'SPIKE',
  SOAK = 'SOAK',
  VOLUME = 'VOLUME',
  BREAKPOINT = 'BREAKPOINT',
}

export const LoadTypeDescriptions: Record<LoadType, string> = {
  [LoadType.STRESS]: 'Gradually increase load to find breaking point',
  [LoadType.SPIKE]: 'Sudden burst of traffic to test recovery',
  [LoadType.SOAK]: 'Sustained load over long period to find leaks',
  [LoadType.VOLUME]: 'Large data volumes to test capacity',
  [LoadType.BREAKPOINT]: 'Push beyond limits to observe failure modes',
};

export function isValidLoadType(type: string): type is LoadType {
  return Object.values(LoadType).includes(type as LoadType);
}
