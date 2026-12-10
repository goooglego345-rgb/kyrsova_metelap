import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  SystemBaselineRepositoryPort,
  SystemBaselineFilter,
} from '../../../domain/repositories/system-baseline.repository.js';
import { SystemBaseline } from '../../../domain/entities/system-baseline.entity.js';

@Injectable()
export class SystemBaselinePrismaRepository implements SystemBaselineRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(baseline: SystemBaseline): Promise<SystemBaseline> {
    const props = baseline.toPersistence();
    const saved = await this.prisma.systemBaseline.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return SystemBaseline.fromPersistence(this.toDomain(saved));
  }

  async findById(id: string): Promise<SystemBaseline | null> {
    const found = await this.prisma.systemBaseline.findUnique({
      where: { id },
    });
    return found ? SystemBaseline.fromPersistence(this.toDomain(found)) : null;
  }

  async findByName(name: string): Promise<SystemBaseline | null> {
    const found = await this.prisma.systemBaseline.findUnique({
      where: { name },
    });
    return found ? SystemBaseline.fromPersistence(this.toDomain(found)) : null;
  }

  async findAll(filter?: SystemBaselineFilter): Promise<SystemBaseline[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.systemBaseline.findMany({
      where,
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => SystemBaseline.fromPersistence(this.toDomain(f)));
  }

  async findActiveByEnvironment(
    environment: string,
  ): Promise<SystemBaseline | null> {
    const found = await this.prisma.systemBaseline.findFirst({
      where: { environment, isActive: true },
      orderBy: { updatedAt: 'desc' },
    });
    return found ? SystemBaseline.fromPersistence(this.toDomain(found)) : null;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.systemBaseline.delete({ where: { id } });
  }

  async count(filter?: SystemBaselineFilter): Promise<number> {
    return this.prisma.systemBaseline.count({ where: this.buildWhere(filter) });
  }

  private buildWhere(filter?: SystemBaselineFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.environment) where.environment = filter.environment;
    if (filter.isActive !== undefined) where.isActive = filter.isActive;
    if (filter.name)
      where.name = { contains: filter.name, mode: 'insensitive' };

    return where;
  }

  private buildOrderBy(filter?: SystemBaselineFilter) {
    const sortBy = filter?.sortBy || 'createdAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      name: props.name,
      description: props.description,
      environment: props.environment,
      metrics: props.metrics,
      isActive: props.isActive,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      name: props.name,
      description: props.description,
      environment: props.environment,
      metrics: props.metrics,
      isActive: props.isActive,
      updatedAt: props.updatedAt,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      name: prisma.name,
      description: prisma.description,
      environment: prisma.environment,
      metrics: prisma.metrics,
      createdAt: prisma.createdAt,
      updatedAt: prisma.updatedAt,
      isActive: prisma.isActive,
    };
  }
}
