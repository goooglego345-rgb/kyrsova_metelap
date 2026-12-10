export interface DataVolumeConfig {
  records: number;
  sizeEstimate: string; // e.g., "100MB", "1GB"
  distribution: DataDistribution;
  seed?: number; // For reproducible data generation
  customGenerator?: string; // Custom generator function name
}

export enum DataDistribution {
  UNIFORM = 'UNIFORM',
  NORMAL = 'NORMAL',
  PARETO = 'PARETO', // 80/20 rule
  ZIPFIAN = 'ZIPFIAN', // Skewed access patterns
  CUSTOM = 'CUSTOM',
}

export const DataDistributionDescriptions: Record<DataDistribution, string> = {
  [DataDistribution.UNIFORM]: 'Evenly distributed data',
  [DataDistribution.NORMAL]: 'Bell curve distribution',
  [DataDistribution.PARETO]: '80/20 distribution (hot/cold data)',
  [DataDistribution.ZIPFIAN]: 'Highly skewed access patterns',
  [DataDistribution.CUSTOM]: 'Custom distribution function',
};

export function createDataVolumeConfig(
  records: number,
  sizeEstimate: string,
  distribution: DataDistribution = DataDistribution.UNIFORM,
  options?: { seed?: number; customGenerator?: string },
): DataVolumeConfig {
  return {
    records,
    sizeEstimate,
    distribution,
    ...options,
  };
}
