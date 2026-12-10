import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  TestRunRepositoryPort,
  TestRunFilter,
} from '../../../domain/repositories/test-run.repository.js';
import { TestRun } from '../../../domain/entities/test-run.entity.js';
import { RunStatus } from '../../../domain/value-objects/index.js';

@Injectable()
export class TestRunPrismaRepository implements TestRunRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(run: TestRun): Promise<TestRun> {
    const props = run.toPersistence();
    const saved = await this.prisma.testRun.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return TestRun.fromPersistence(this.toDomain(saved));
  }

  async findById(id: string): Promise<TestRun | null> {
    const found = await this.prisma.testRun.findUnique({
      where: { id },
    });
    return found ? TestRun.fromPersistence(this.toDomain(found)) : null;
  }

  async findByScenarioId(
    scenarioId: string,
    filter?: TestRunFilter,
  ): Promise<TestRun[]> {
    const where = { scenarioId, ...this.buildWhere(filter) };
    const found = await this.prisma.testRun.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => TestRun.fromPersistence(this.toDomain(f)));
  }

  async findAll(filter?: TestRunFilter): Promise<TestRun[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.testRun.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => TestRun.fromPersistence(this.toDomain(f)));
  }

  async findLatestByScenario(
    scenarioId: string,
    limit: number = 1,
  ): Promise<TestRun[]> {
    const found = await this.prisma.testRun.findMany({
      where: { scenarioId },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
    return found.map((f) => TestRun.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.testRun.delete({ where: { id } });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.testRun.count({ where: { id } });
    return count > 0;
  }

  async count(filter?: TestRunFilter): Promise<number> {
    return this.prisma.testRun.count({ where: this.buildWhere(filter) });
  }

  async findRunning(): Promise<TestRun[]> {
    const found = await this.prisma.testRun.findMany({
      where: { status: RunStatus.RUNNING },
    });
    return found.map((f) => TestRun.fromPersistence(this.toDomain(f)));
  }

  async findCompletedSince(date: Date): Promise<TestRun[]> {
    const found = await this.prisma.testRun.findMany({
      where: {
        status: RunStatus.COMPLETED,
        completedAt: { gte: date },
      },
    });
    return found.map((f) => TestRun.fromPersistence(this.toDomain(f)));
  }

  private buildWhere(filter?: TestRunFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.status) where.status = filter.status;
    if (filter.startedAfter || filter.startedBefore) {
      where.startedAt = {};
      if (filter.startedAfter) where.startedAt.gte = filter.startedAfter;
      if (filter.startedBefore) where.startedAt.lte = filter.startedBefore;
    }
    if (filter.completedAfter || filter.completedBefore) {
      where.completedAt = {};
      if (filter.completedAfter) where.completedAt.gte = filter.completedAfter;
      if (filter.completedBefore)
        where.completedAt.lte = filter.completedBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: TestRunFilter) {
    const sortBy = filter?.sortBy || 'startedAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      scenarioId: props.scenarioId,
      status: props.status,
      configSnapshot: props.configSnapshot,
      startedAt: props.startedAt,
      completedAt: props.completedAt,
      summary: props.summary,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      status: props.status,
      startedAt: props.startedAt,
      completedAt: props.completedAt,
      summary: props.summary,
      updatedAt: props.updatedAt,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      scenarioId: prisma.scenarioId,
      status: prisma.status as RunStatus,
      configSnapshot: prisma.configSnapshot,
      startedAt: prisma.startedAt,
      completedAt: prisma.completedAt,
      createdAt: prisma.createdAt,
      updatedAt: prisma.updatedAt,
      summary: prisma.summary,
      metrics: [],
      bottlenecks: [],
      recommendations: [],
      profilingSessions: [],
    };
  }
}
