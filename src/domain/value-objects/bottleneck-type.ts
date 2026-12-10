import { MetricType } from './metric-type.js';

export enum BottleneckType {
  CPU_BOUND = 'CPU_BOUND',
  MEMORY_LEAK = 'MEMORY_LEAK',
  DB_QUERY_SLOW = 'DB_QUERY_SLOW',
  DB_CONNECTION_POOL = 'DB_CONNECTION_POOL',
  NETWORK_LATENCY = 'NETWORK_LATENCY',
  GC_PRESSURE = 'GC_PRESSURE',
  EVENT_LOOP_BLOCK = 'EVENT_LOOP_BLOCK',
  THREAD_POOL_EXHAUSTION = 'THREAD_POOL_EXHAUSTION',
  LOCK_CONTENTION = 'LOCK_CONTENTION',
  CACHE_MISS = 'CACHE_MISS',
}

export const BottleneckTypeDescriptions: Record<BottleneckType, string> = {
  [BottleneckType.CPU_BOUND]: 'High CPU usage limiting throughput',
  [BottleneckType.MEMORY_LEAK]: 'Memory continuously growing without release',
  [BottleneckType.DB_QUERY_SLOW]: 'Database queries taking too long',
  [BottleneckType.DB_CONNECTION_POOL]: 'Connection pool exhaustion',
  [BottleneckType.NETWORK_LATENCY]: 'High network latency between services',
  [BottleneckType.GC_PRESSURE]: 'Frequent/long garbage collection pauses',
  [BottleneckType.EVENT_LOOP_BLOCK]:
    'Event loop blocked by synchronous operations',
  [BottleneckType.THREAD_POOL_EXHAUSTION]: 'Worker thread pool exhausted',
  [BottleneckType.LOCK_CONTENTION]: 'High lock contention reducing concurrency',
  [BottleneckType.CACHE_MISS]: 'Low cache hit ratio causing extra load',
};

export const BottleneckDetectionRules: Record<
  BottleneckType,
  { metric: MetricType; threshold: number; window: string }[]
> = {
  [BottleneckType.CPU_BOUND]: [
    { metric: MetricType.CPU_USAGE, threshold: 80, window: '5m' },
  ],
  [BottleneckType.MEMORY_LEAK]: [
    { metric: MetricType.MEMORY_USAGE, threshold: 100, window: '30m' }, // MB growth per 30min
  ],
  [BottleneckType.DB_QUERY_SLOW]: [
    { metric: MetricType.RESPONSE_TIME, threshold: 1000, window: '1m' },
  ],
  [BottleneckType.DB_CONNECTION_POOL]: [
    { metric: MetricType.DB_CONNECTIONS, threshold: 90, window: '1m' }, // % of pool used
  ],
  [BottleneckType.NETWORK_LATENCY]: [
    { metric: MetricType.RESPONSE_TIME, threshold: 200, window: '1m' },
  ],
  [BottleneckType.GC_PRESSURE]: [
    { metric: MetricType.GC_PAUSE, threshold: 100, window: '1m' },
  ],
  [BottleneckType.EVENT_LOOP_BLOCK]: [
    { metric: MetricType.EVENT_LOOP_LAG, threshold: 50, window: '1m' },
  ],
  [BottleneckType.THREAD_POOL_EXHAUSTION]: [
    { metric: MetricType.EVENT_LOOP_LAG, threshold: 100, window: '1m' },
  ],
  [BottleneckType.LOCK_CONTENTION]: [
    { metric: MetricType.RESPONSE_TIME, threshold: 1000, window: '1m' },
  ],
  [BottleneckType.CACHE_MISS]: [
    { metric: MetricType.RESPONSE_TIME, threshold: 500, window: '5m' },
  ],
};

export function isValidBottleneckType(type: string): type is BottleneckType {
  return Object.values(BottleneckType).includes(type as BottleneckType);
}
