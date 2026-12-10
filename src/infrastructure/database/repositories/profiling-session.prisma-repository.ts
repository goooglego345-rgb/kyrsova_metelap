import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ProfilingSessionRepositoryPort,
  ProfilingSessionFilter,
} from '../../../domain/repositories/profiling-session.repository.js';
import { ProfilingSession } from '../../../domain/entities/profiling-session.entity.js';

@Injectable()
export class ProfilingSessionPrismaRepository implements ProfilingSessionRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(session: ProfilingSession): Promise<ProfilingSession> {
    const props = session.toPersistence();
    const saved = await this.prisma.profilingSession.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return ProfilingSession.fromPersistence(this.toDomain(saved));
  }

  async findById(id: string): Promise<ProfilingSession | null> {
    const found = await this.prisma.profilingSession.findUnique({
      where: { id },
    });
    return found
      ? ProfilingSession.fromPersistence(this.toDomain(found))
      : null;
  }

  async findAll(filter?: ProfilingSessionFilter): Promise<ProfilingSession[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.profilingSession.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => ProfilingSession.fromPersistence(this.toDomain(f)));
  }

  async findByRunId(
    runId: string,
    filter?: ProfilingSessionFilter,
  ): Promise<ProfilingSession[]> {
    const where = { runId, ...this.buildWhere(filter) };
    const found = await this.prisma.profilingSession.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => ProfilingSession.fromPersistence(this.toDomain(f)));
  }

  async findLatestByRun(
    runId: string,
    type?: string,
  ): Promise<ProfilingSession | null> {
    const where: any = { runId };
    if (type) where.type = type;
    const found = await this.prisma.profilingSession.findFirst({
      where,
      orderBy: { startedAt: 'desc' },
    });
    return found
      ? ProfilingSession.fromPersistence(this.toDomain(found))
      : null;
  }

  async findRunningByRun(runId: string): Promise<ProfilingSession[]> {
    const found = await this.prisma.profilingSession.findMany({
      where: { runId, status: 'RUNNING' },
    });
    return found.map((f) => ProfilingSession.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.profilingSession.delete({ where: { id } });
  }

  async deleteByRunId(runId: string): Promise<number> {
    const result = await this.prisma.profilingSession.deleteMany({
      where: { runId },
    });
    return result.count;
  }

  async count(filter?: ProfilingSessionFilter): Promise<number> {
    return this.prisma.profilingSession.count({
      where: this.buildWhere(filter),
    });
  }

  private buildWhere(filter?: ProfilingSessionFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.type) where.type = filter.type;
    if (filter.tool) where.tool = filter.tool;
    if (filter.status) where.status = filter.status;
    if (filter.startedAfter || filter.startedBefore) {
      where.startedAt = {};
      if (filter.startedAfter) where.startedAt.gte = filter.startedAfter;
      if (filter.startedBefore) where.startedAt.lte = filter.startedBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: ProfilingSessionFilter) {
    const sortBy = filter?.sortBy || 'startedAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      runId: props.runId,
      type: props.type,
      tool: props.tool,
      startedAt: props.startedAt,
      endedAt: props.endedAt,
      status: props.status,
      artifacts: props.artifacts,
      config: props.config,
      error: props.error,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      endedAt: props.endedAt,
      status: props.status,
      artifacts: props.artifacts,
      error: props.error,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      runId: prisma.runId,
      type: prisma.type,
      tool: prisma.tool,
      startedAt: prisma.startedAt,
      endedAt: prisma.endedAt,
      status: prisma.status,
      artifacts: prisma.artifacts,
      config: prisma.config,
      error: prisma.error,
    };
  }
}
