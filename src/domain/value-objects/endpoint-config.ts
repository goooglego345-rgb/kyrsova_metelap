import { MetricType } from './metric-type.js';

export interface EndpointConfig {
  path: string;
  method: HttpMethod;
  weight: number; // Relative weight for traffic distribution (sum should be 100)
  headers?: Record<string, string>;
  payload?: Record<string, unknown> | string;
  queryParams?: Record<string, string>;
  auth?: AuthConfig;
  assertions?: EndpointAssertion[];
  thinkTimeMs?: number; // Simulated user think time
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
  HEAD = 'HEAD',
  OPTIONS = 'OPTIONS',
}

export interface AuthConfig {
  type: 'BEARER' | 'BASIC' | 'API_KEY' | 'CUSTOM';
  token?: string;
  username?: string;
  password?: string;
  apiKey?: string;
  headerName?: string;
  customHeaders?: Record<string, string>;
}

export interface EndpointAssertion {
  metric: MetricType;
  operator: AssertionOperator;
  threshold: number;
  window?: string; // e.g., "1m", "5m", "full"
  percentile?: number; // For percentile-based assertions (p50, p95, p99)
}

export enum AssertionOperator {
  LT = '<', // Less than
  LTE = '<=', // Less than or equal
  GT = '>', // Greater than
  GTE = '>=', // Greater than or equal
  EQ = '==', // Equal
  NEQ = '!=', // Not equal
}

export function createEndpointConfig(
  path: string,
  method: HttpMethod,
  weight: number,
  options?: Partial<EndpointConfig>,
): EndpointConfig {
  return {
    path,
    method,
    weight,
    ...options,
  };
}

export function validateEndpointWeights(endpoints: EndpointConfig[]): boolean {
  const totalWeight = endpoints.reduce((sum, ep) => sum + ep.weight, 0);
  return Math.abs(totalWeight - 100) < 0.01;
}

export function normalizeEndpointWeights(
  endpoints: EndpointConfig[],
): EndpointConfig[] {
  const totalWeight = endpoints.reduce((sum, ep) => sum + ep.weight, 0);
  if (totalWeight === 0) return endpoints;

  return endpoints.map((ep) => ({
    ...ep,
    weight: (ep.weight / totalWeight) * 100,
  }));
}
