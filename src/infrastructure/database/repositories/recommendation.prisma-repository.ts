import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  RecommendationRepositoryPort,
  RecommendationFilter,
} from '../../../domain/repositories/recommendation.repository.js';
import { Recommendation } from '../../../domain/entities/recommendation.entity.js';
import { RecommendationPriority } from '../../../domain/value-objects/index.js';

@Injectable()
export class RecommendationPrismaRepository implements RecommendationRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(recommendation: Recommendation): Promise<Recommendation> {
    const props = recommendation.toPersistence();
    const saved = await this.prisma.recommendation.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return Recommendation.fromPersistence(this.toDomain(saved));
  }

  async saveMany(recommendations: Recommendation[]): Promise<Recommendation[]> {
    if (recommendations.length === 0) return [];
    const data = recommendations.map((r) =>
      this.toPrismaCreate(r.toPersistence()),
    );
    await this.prisma.recommendation.createMany({ data });
    return recommendations;
  }

  async findById(id: string): Promise<Recommendation | null> {
    const found = await this.prisma.recommendation.findUnique({
      where: { id },
    });
    return found ? Recommendation.fromPersistence(this.toDomain(found)) : null;
  }

  async findAll(filter?: RecommendationFilter): Promise<Recommendation[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.recommendation.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Recommendation.fromPersistence(this.toDomain(f)));
  }

  async findByRunId(
    runId: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]> {
    const where = { runId, ...this.buildWhere(filter) };
    const found = await this.prisma.recommendation.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Recommendation.fromPersistence(this.toDomain(f)));
  }

  async findByCategory(
    category: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]> {
    const where = { category, ...this.buildWhere(filter) };
    const found = await this.prisma.recommendation.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Recommendation.fromPersistence(this.toDomain(f)));
  }

  async findByStatus(
    status: string,
    filter?: RecommendationFilter,
  ): Promise<Recommendation[]> {
    const where = { status, ...this.buildWhere(filter) };
    const found = await this.prisma.recommendation.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => Recommendation.fromPersistence(this.toDomain(f)));
  }

  async countByPriority(
    runId: string,
  ): Promise<Record<RecommendationPriority, number>> {
    const recs = await this.prisma.recommendation.groupBy({
      by: ['priority'],
      where: { runId },
      _count: true,
    });

    const result: Partial<Record<RecommendationPriority, number>> = {};
    for (const r of recs) {
      result[r.priority as RecommendationPriority] = r._count;
    }
    return result as Record<RecommendationPriority, number>;
  }

  async countByCategory(runId: string): Promise<Record<string, number>> {
    const recs = await this.prisma.recommendation.groupBy({
      by: ['category'],
      where: { runId },
      _count: true,
    });

    const result: Record<string, number> = {};
    for (const r of recs) {
      result[r.category] = r._count;
    }
    return result;
  }

  async countByStatus(runId: string): Promise<Record<string, number>> {
    const recs = await this.prisma.recommendation.groupBy({
      by: ['status'],
      where: { runId },
      _count: true,
    });

    const result: Record<string, number> = {};
    for (const r of recs) {
      result[r.status] = r._count;
    }
    return result;
  }

  async getROIRanking(
    runId: string,
    limit?: number,
  ): Promise<Recommendation[]> {
    const found = await this.prisma.recommendation.findMany({
      where: { runId },
      orderBy: [{ priority: 'desc' }, { effort: 'asc' }],
      take: limit,
    });
    return found.map((f) => Recommendation.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.recommendation.delete({ where: { id } });
  }

  async deleteByRunId(runId: string): Promise<number> {
    const result = await this.prisma.recommendation.deleteMany({
      where: { runId },
    });
    return result.count;
  }

  async count(filter?: RecommendationFilter): Promise<number> {
    return this.prisma.recommendation.count({ where: this.buildWhere(filter) });
  }

  private buildWhere(filter?: RecommendationFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.priority) where.priority = filter.priority;
    if (filter.category) where.category = filter.category;
    if (filter.status) where.status = filter.status;
    if (filter.createdAfter || filter.createdBefore) {
      where.createdAt = {};
      if (filter.createdAfter) where.createdAt.gte = filter.createdAfter;
      if (filter.createdBefore) where.createdAt.lte = filter.createdBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: RecommendationFilter) {
    const sortBy = filter?.sortBy || 'createdAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      runId: props.runId,
      priority: props.priority,
      category: props.category,
      title: props.title,
      description: props.description,
      impact: props.impact,
      effort: props.effort,
      codeRef: props.codeRef,
      beforeMetric: props.beforeMetric,
      afterMetric: props.afterMetric,
      status: props.status,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      priority: props.priority,
      category: props.category,
      title: props.title,
      description: props.description,
      impact: props.impact,
      effort: props.effort,
      codeRef: props.codeRef,
      beforeMetric: props.beforeMetric,
      afterMetric: props.afterMetric,
      status: props.status,
      updatedAt: props.updatedAt,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      runId: prisma.runId,
      priority: prisma.priority as RecommendationPriority,
      category: prisma.category,
      title: prisma.title,
      description: prisma.description,
      impact: prisma.impact,
      effort: prisma.effort,
      codeRef: prisma.codeRef,
      beforeMetric: prisma.beforeMetric,
      afterMetric: prisma.afterMetric,
      status: prisma.status,
      createdAt: prisma.createdAt,
      updatedAt: prisma.updatedAt,
    };
  }
}
