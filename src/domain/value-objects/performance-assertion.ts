import { MetricType } from './metric-type.js';
import { AssertionOperator } from './endpoint-config.js';

export { AssertionOperator } from './endpoint-config.js';

export interface PerformanceAssertion {
  id: string;
  name: string;
  metric: MetricType;
  operator: AssertionOperator;
  threshold: number;
  window: string; // "1m", "5m", "15m", "full"
  percentile?: number; // p50, p95, p99
  endpoint?: string; // Specific endpoint or "all"
  severity: 'FAIL' | 'WARN'; // FAIL = test fails, WARN = just warning
  enabled: boolean;
}

export const DefaultAssertions: Omit<PerformanceAssertion, 'id'>[] = [
  {
    name: 'Response Time p95 < 1s',
    metric: MetricType.RESPONSE_TIME,
    operator: AssertionOperator.LT,
    threshold: 1000,
    window: 'full',
    percentile: 95,
    severity: 'FAIL',
    enabled: true,
  },
  {
    name: 'Error Rate < 1%',
    metric: MetricType.ERROR_RATE,
    operator: AssertionOperator.LT,
    threshold: 1,
    window: 'full',
    severity: 'FAIL',
    enabled: true,
  },
  {
    name: 'Throughput > 100 req/s',
    metric: MetricType.THROUGHPUT,
    operator: AssertionOperator.GT,
    threshold: 100,
    window: 'full',
    severity: 'WARN',
    enabled: true,
  },
  {
    name: 'CPU Usage < 80%',
    metric: MetricType.CPU_USAGE,
    operator: AssertionOperator.LT,
    threshold: 80,
    window: '5m',
    severity: 'WARN',
    enabled: true,
  },
  {
    name: 'Memory Growth < 50MB/30min',
    metric: MetricType.MEMORY_USAGE,
    operator: AssertionOperator.LT,
    threshold: 50,
    window: '30m',
    severity: 'WARN',
    enabled: true,
  },
];

export function createAssertion(
  name: string,
  metric: MetricType,
  operator: AssertionOperator,
  threshold: number,
  options?: Partial<PerformanceAssertion>,
): PerformanceAssertion {
  return {
    id: crypto.randomUUID(),
    name,
    metric,
    operator,
    threshold,
    window: 'full',
    severity: 'FAIL',
    enabled: true,
    ...options,
  };
}

export function evaluateAssertion(
  assertion: PerformanceAssertion,
  actualValue: number,
): { passed: boolean; message: string } {
  let passed = false;
  switch (assertion.operator) {
    case AssertionOperator.LT:
      passed = actualValue < assertion.threshold;
      break;
    case AssertionOperator.LTE:
      passed = actualValue <= assertion.threshold;
      break;
    case AssertionOperator.GT:
      passed = actualValue > assertion.threshold;
      break;
    case AssertionOperator.GTE:
      passed = actualValue >= assertion.threshold;
      break;
    case AssertionOperator.EQ:
      passed = actualValue === assertion.threshold;
      break;
    case AssertionOperator.NEQ:
      passed = actualValue !== assertion.threshold;
      break;
  }

  return {
    passed,
    message: `${assertion.name}: ${actualValue} ${assertion.operator} ${assertion.threshold} ${passed ? '✓' : '✗'}`,
  };
}
