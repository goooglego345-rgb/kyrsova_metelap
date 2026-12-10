import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  BottleneckRepositoryPort,
  BottleneckFilter,
} from '../../../domain/repositories/bottleneck.repository.js';
import { Bottleneck } from '../../../domain/entities/bottleneck.entity.js';
import {
  BottleneckType,
  RecommendationPriority,
} from '../../../domain/value-objects/index.js';

@Injectable()
export class BottleneckPrismaRepository implements BottleneckRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(bottleneck: Bottleneck): Promise<Bottleneck> {
    const props = bottleneck.toPersistence();
    const saved = await this.prisma.bottleneck.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return Bottleneck.fromPersistence(this.toDomain(saved));
  }

  async saveMany(bottlenecks: Bottleneck[]): Promise<Bottleneck[]> {
    if (bottlenecks.length === 0) return [];
    const data = bottlenecks.map((b) => this.toPrismaCreate(b.toPersistence()));
    await this.prisma.bottleneck.createMany({ data });
    return bottlenecks;
  }

  async findById(id: string): Promise<Bottleneck | null> {
    const found = await this.prisma.bottleneck.findUnique({ where: { id } });
    return found ? Bottleneck.fromPersistence(this.toDomain(found)) : null;
  }

  async findAll(filter?: BottleneckFilter): Promise<Bottleneck[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.bottleneck.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Bottleneck.fromPersistence(this.toDomain(f)));
  }

  async findByRunId(
    runId: string,
    filter?: BottleneckFilter,
  ): Promise<Bottleneck[]> {
    const where = { runId, ...this.buildWhere(filter) };
    const found = await this.prisma.bottleneck.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Bottleneck.fromPersistence(this.toDomain(f)));
  }

  async findUnresolvedByRunId(runId: string): Promise<Bottleneck[]> {
    const found = await this.prisma.bottleneck.findMany({
      where: { runId, isResolved: false },
      orderBy: { severity: 'desc' },
    });
    return found.map((f) => Bottleneck.fromPersistence(this.toDomain(f)));
  }

  async findByType(
    type: BottleneckType,
    filter?: BottleneckFilter,
  ): Promise<Bottleneck[]> {
    const where = { type, ...this.buildWhere(filter) };
    const found = await this.prisma.bottleneck.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Bottleneck.fromPersistence(this.toDomain(f)));
  }

  async countByType(runId: string): Promise<Record<BottleneckType, number>> {
    const bottlenecks = await this.prisma.bottleneck.groupBy({
      by: ['type'],
      where: { runId },
      _count: true,
    });

    const result: Partial<Record<BottleneckType, number>> = {};
    for (const b of bottlenecks) {
      result[b.type as BottleneckType] = b._count;
    }
    return result as Record<BottleneckType, number>;
  }

  async countBySeverity(
    runId: string,
  ): Promise<Record<RecommendationPriority, number>> {
    const bottlenecks = await this.prisma.bottleneck.groupBy({
      by: ['severity'],
      where: { runId },
      _count: true,
    });

    const result: Partial<Record<RecommendationPriority, number>> = {};
    for (const b of bottlenecks) {
      result[b.severity as RecommendationPriority] = b._count;
    }
    return result as Record<RecommendationPriority, number>;
  }

  async getTopBottlenecks(runId: string, limit: number): Promise<Bottleneck[]> {
    const found = await this.prisma.bottleneck.findMany({
      where: { runId },
      orderBy: [{ severity: 'desc' }, { detectedAt: 'desc' }],
      take: limit,
    });
    return found.map((f) => Bottleneck.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.bottleneck.delete({ where: { id } });
  }

  async deleteByRunId(runId: string): Promise<number> {
    const result = await this.prisma.bottleneck.deleteMany({
      where: { runId },
    });
    return result.count;
  }

  async count(filter?: BottleneckFilter): Promise<number> {
    return this.prisma.bottleneck.count({ where: this.buildWhere(filter) });
  }

  private buildWhere(filter?: BottleneckFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.type) where.type = filter.type;
    if (filter.severity) where.severity = filter.severity;
    if (filter.isResolved !== undefined) where.isResolved = filter.isResolved;
    if (filter.location)
      where.location = { contains: filter.location, mode: 'insensitive' };
    if (filter.detectedAfter || filter.detectedBefore) {
      where.detectedAt = {};
      if (filter.detectedAfter) where.detectedAt.gte = filter.detectedAfter;
      if (filter.detectedBefore) where.detectedAt.lte = filter.detectedBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: BottleneckFilter) {
    const sortBy = filter?.sortBy || 'detectedAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      runId: props.runId,
      type: props.type,
      severity: props.severity,
      title: props.title,
      description: props.description,
      location: props.location,
      evidence: props.evidence,
      detectedAt: props.detectedAt,
      resolvedAt: props.resolvedAt,
      isResolved: props.isResolved,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      severity: props.severity,
      title: props.title,
      description: props.description,
      location: props.location,
      evidence: props.evidence,
      resolvedAt: props.resolvedAt,
      isResolved: props.isResolved,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      runId: prisma.runId,
      type: prisma.type as BottleneckType,
      severity: prisma.severity as RecommendationPriority,
      title: prisma.title,
      description: prisma.description,
      location: prisma.location,
      evidence: prisma.evidence,
      detectedAt: prisma.detectedAt,
      resolvedAt: prisma.resolvedAt,
      isResolved: prisma.isResolved,
    };
  }
}
