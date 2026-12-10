import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  TestComparisonRepositoryPort,
  TestComparisonFilter,
} from '../../../domain/repositories/test-comparison.repository.js';
import { TestComparison } from '../../../domain/entities/test-comparison.entity.js';

@Injectable()
export class TestComparisonPrismaRepository implements TestComparisonRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(comparison: TestComparison): Promise<TestComparison> {
    const props = comparison.toPersistence();
    const saved = await this.prisma.testComparison.create({
      data: this.toPrismaCreate(props),
    });
    return TestComparison.fromPersistence(this.toDomain(saved));
  }

  async findById(id: string): Promise<TestComparison | null> {
    const found = await this.prisma.testComparison.findUnique({
      where: { id },
    });
    return found ? TestComparison.fromPersistence(this.toDomain(found)) : null;
  }

  async findAll(filter?: TestComparisonFilter): Promise<TestComparison[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.testComparison.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => TestComparison.fromPersistence(this.toDomain(f)));
  }

  async findByBaselineRun(baselineRunId: string): Promise<TestComparison[]> {
    const found = await this.prisma.testComparison.findMany({
      where: { baselineRunId },
      orderBy: { createdAt: 'desc' },
    });
    return found.map((f) => TestComparison.fromPersistence(this.toDomain(f)));
  }

  async findByCompareRun(compareRunId: string): Promise<TestComparison[]> {
    const found = await this.prisma.testComparison.findMany({
      where: { compareRunId },
      orderBy: { createdAt: 'desc' },
    });
    return found.map((f) => TestComparison.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.testComparison.delete({ where: { id } });
  }

  async count(filter?: TestComparisonFilter): Promise<number> {
    return this.prisma.testComparison.count({ where: this.buildWhere(filter) });
  }

  private buildWhere(filter?: TestComparisonFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.baselineRunId) where.baselineRunId = filter.baselineRunId;
    if (filter.compareRunId) where.compareRunId = filter.compareRunId;
    if (filter.name)
      where.name = { contains: filter.name, mode: 'insensitive' };
    if (filter.createdAfter || filter.createdBefore) {
      where.createdAt = {};
      if (filter.createdAfter) where.createdAt.gte = filter.createdAfter;
      if (filter.createdBefore) where.createdAt.lte = filter.createdBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: TestComparisonFilter) {
    const sortBy = filter?.sortBy || 'createdAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      name: props.name,
      baselineRunId: props.baselineRunId,
      compareRunId: props.compareRunId,
      results: props.results,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      name: prisma.name,
      baselineRunId: prisma.baselineRunId,
      compareRunId: prisma.compareRunId,
      results: prisma.results,
      createdAt: prisma.createdAt,
    };
  }
}
