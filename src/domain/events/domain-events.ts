import { LoadScenario } from '../entities/load-scenario.entity.js';
import { TestRun } from '../entities/test-run.entity.js';
import { Bottleneck } from '../entities/bottleneck.entity.js';
import { Recommendation } from '../entities/recommendation.entity.js';
import { ProfilingSession } from '../entities/profiling-session.entity.js';

export interface DomainEvent {
  eventId: string;
  eventType: string;
  occurredAt: Date;
  payload: Record<string, unknown>;
}

export abstract class DomainEventBase implements DomainEvent {
  readonly eventId: string;
  readonly eventType: string;
  readonly occurredAt: Date;
  readonly payload: Record<string, unknown>;

  constructor(eventType: string, payload: Record<string, unknown>) {
    this.eventId = crypto.randomUUID();
    this.eventType = eventType;
    this.occurredAt = new Date();
    this.payload = payload;
  }
}

// Scenario Events
export class ScenarioCreatedEvent extends DomainEventBase {
  constructor(scenario: LoadScenario) {
    super('ScenarioCreated', {
      scenarioId: scenario.id,
      name: scenario.name,
      type: scenario.type,
    });
  }
}

export class ScenarioUpdatedEvent extends DomainEventBase {
  constructor(scenario: LoadScenario, changes: Record<string, unknown>) {
    super('ScenarioUpdated', {
      scenarioId: scenario.id,
      changes,
    });
  }
}

export class ScenarioDeletedEvent extends DomainEventBase {
  constructor(scenarioId: string) {
    super('ScenarioDeleted', { scenarioId });
  }
}

// Test Run Events
export class TestRunStartedEvent extends DomainEventBase {
  constructor(run: TestRun) {
    super('TestRunStarted', {
      runId: run.id,
      scenarioId: run.scenarioId,
      configSnapshot: run.configSnapshot,
    });
  }
}

export class TestRunCompletedEvent extends DomainEventBase {
  constructor(run: TestRun) {
    super('TestRunCompleted', {
      runId: run.id,
      scenarioId: run.scenarioId,
      summary: run.summary,
      durationMs: run.getDurationMs(),
    });
  }
}

export class TestRunFailedEvent extends DomainEventBase {
  constructor(run: TestRun, error?: Error) {
    super('TestRunFailed', {
      runId: run.id,
      scenarioId: run.scenarioId,
      error: error?.message,
    });
  }
}

export class TestRunCancelledEvent extends DomainEventBase {
  constructor(run: TestRun) {
    super('TestRunCancelled', {
      runId: run.id,
      scenarioId: run.scenarioId,
    });
  }
}

// Metric Events
export class MetricsCollectedEvent extends DomainEventBase {
  constructor(runId: string, metricsCount: number, types: string[]) {
    super('MetricsCollected', {
      runId,
      metricsCount,
      types,
    });
  }
}

// Bottleneck Events
export class BottleneckDetectedEvent extends DomainEventBase {
  constructor(bottleneck: Bottleneck) {
    super('BottleneckDetected', {
      bottleneckId: bottleneck.id,
      runId: bottleneck.runId,
      type: bottleneck.type,
      severity: bottleneck.severity,
      title: bottleneck.title,
      location: bottleneck.location,
    });
  }
}

export class BottleneckResolvedEvent extends DomainEventBase {
  constructor(bottleneck: Bottleneck) {
    super('BottleneckResolved', {
      bottleneckId: bottleneck.id,
      runId: bottleneck.runId,
    });
  }
}

// Recommendation Events
export class RecommendationCreatedEvent extends DomainEventBase {
  constructor(recommendation: Recommendation) {
    super('RecommendationCreated', {
      recommendationId: recommendation.id,
      runId: recommendation.runId,
      priority: recommendation.priority,
      category: recommendation.category,
      title: recommendation.title,
    });
  }
}

export class RecommendationImplementedEvent extends DomainEventBase {
  constructor(recommendation: Recommendation) {
    super('RecommendationImplemented', {
      recommendationId: recommendation.id,
      runId: recommendation.runId,
      afterMetric: recommendation.afterMetric,
    });
  }
}

export class RecommendationVerifiedEvent extends DomainEventBase {
  constructor(recommendation: Recommendation) {
    super('RecommendationVerified', {
      recommendationId: recommendation.id,
      runId: recommendation.runId,
    });
  }
}

// Profiling Events
export class ProfilingSessionStartedEvent extends DomainEventBase {
  constructor(session: ProfilingSession) {
    super('ProfilingSessionStarted', {
      sessionId: session.id,
      runId: session.runId,
      type: session.type,
      tool: session.tool,
    });
  }
}

export class ProfilingSessionCompletedEvent extends DomainEventBase {
  constructor(session: ProfilingSession) {
    super('ProfilingSessionCompleted', {
      sessionId: session.id,
      runId: session.runId,
      durationMs: session.getDurationMs(),
      artifacts: session.artifacts,
    });
  }
}

export class ProfilingSessionFailedEvent extends DomainEventBase {
  constructor(session: ProfilingSession, error: string) {
    super('ProfilingSessionFailed', {
      sessionId: session.id,
      runId: session.runId,
      error,
    });
  }
}

// Type union for event handlers
export type PerformanceDomainEvent =
  | ScenarioCreatedEvent
  | ScenarioUpdatedEvent
  | ScenarioDeletedEvent
  | TestRunStartedEvent
  | TestRunCompletedEvent
  | TestRunFailedEvent
  | TestRunCancelledEvent
  | MetricsCollectedEvent
  | BottleneckDetectedEvent
  | BottleneckResolvedEvent
  | RecommendationCreatedEvent
  | RecommendationImplementedEvent
  | RecommendationVerifiedEvent
  | ProfilingSessionStartedEvent
  | ProfilingSessionCompletedEvent
  | ProfilingSessionFailedEvent;

export function isDomainEvent(event: unknown): event is DomainEvent {
  return (
    typeof event === 'object' &&
    event !== null &&
    'eventId' in event &&
    'eventType' in event &&
    'occurredAt' in event &&
    'payload' in event
  );
}
