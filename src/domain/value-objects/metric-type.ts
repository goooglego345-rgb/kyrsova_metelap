export enum MetricType {
  RESPONSE_TIME = 'RESPONSE_TIME',
  THROUGHPUT = 'THROUGHPUT',
  ERROR_RATE = 'ERROR_RATE',
  CPU_USAGE = 'CPU_USAGE',
  MEMORY_USAGE = 'MEMORY_USAGE',
  DISK_IO = 'DISK_IO',
  NETWORK_IO = 'NETWORK_IO',
  DB_CONNECTIONS = 'DB_CONNECTIONS',
  GC_PAUSE = 'GC_PAUSE',
  EVENT_LOOP_LAG = 'EVENT_LOOP_LAG',
}

export const MetricTypeUnits: Record<MetricType, string> = {
  [MetricType.RESPONSE_TIME]: 'ms',
  [MetricType.THROUGHPUT]: 'req/s',
  [MetricType.ERROR_RATE]: '%',
  [MetricType.CPU_USAGE]: '%',
  [MetricType.MEMORY_USAGE]: 'MB',
  [MetricType.DISK_IO]: 'MB/s',
  [MetricType.NETWORK_IO]: 'MB/s',
  [MetricType.DB_CONNECTIONS]: 'count',
  [MetricType.GC_PAUSE]: 'ms',
  [MetricType.EVENT_LOOP_LAG]: 'ms',
};

export const MetricTypeDescriptions: Record<MetricType, string> = {
  [MetricType.RESPONSE_TIME]: 'Time taken to process a request',
  [MetricType.THROUGHPUT]: 'Number of requests processed per second',
  [MetricType.ERROR_RATE]: 'Percentage of failed requests',
  [MetricType.CPU_USAGE]: 'CPU utilization percentage',
  [MetricType.MEMORY_USAGE]: 'Memory consumption',
  [MetricType.DISK_IO]: 'Disk read/write throughput',
  [MetricType.NETWORK_IO]: 'Network traffic',
  [MetricType.DB_CONNECTIONS]: 'Active database connections',
  [MetricType.GC_PAUSE]: 'Garbage collection pause time',
  [MetricType.EVENT_LOOP_LAG]: 'Event loop scheduling delay',
};

export function isValidMetricType(type: string): type is MetricType {
  return Object.values(MetricType).includes(type as MetricType);
}

export function getMetricUnit(type: MetricType): string {
  return MetricTypeUnits[type];
}
