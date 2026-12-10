import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  LoadScenarioRepositoryPort,
  LoadScenarioFilter,
} from '../../../domain/repositories/load-scenario.repository.js';
import { LoadScenario } from '../../../domain/entities/load-scenario.entity.js';
import { LoadType, RunStatus } from '../../../domain/value-objects/index.js';

@Injectable()
export class LoadScenarioPrismaRepository implements LoadScenarioRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(scenario: LoadScenario): Promise<LoadScenario> {
    const props = scenario.toPersistence();
    const saved = await this.prisma.loadScenario.upsert({
      where: { id: props.id },
      create: this.toPrismaCreate(props),
      update: this.toPrismaUpdate(props),
    });
    return LoadScenario.fromPersistence(this.toDomain(saved));
  }

  async findById(id: string): Promise<LoadScenario | null> {
    const found = await this.prisma.loadScenario.findUnique({
      where: { id },
      include: { tags: true },
    });
    return found ? LoadScenario.fromPersistence(this.toDomain(found)) : null;
  }

  async findAll(filter?: LoadScenarioFilter): Promise<LoadScenario[]> {
    const where = this.buildWhere(filter);
    const found = await this.prisma.loadScenario.findMany({
      where,
      include: { tags: true },
      orderBy: this.buildOrderBy(filter),
      take: filter?.limit,
      skip: filter?.offset,
    });
    return found.map((f) => LoadScenario.fromPersistence(this.toDomain(f)));
  }

  async findByIds(ids: string[]): Promise<LoadScenario[]> {
    const found = await this.prisma.loadScenario.findMany({
      where: { id: { in: ids } },
      include: { tags: true },
    });
    return found.map((f) => LoadScenario.fromPersistence(this.toDomain(f)));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.loadScenario.delete({ where: { id } });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.loadScenario.count({ where: { id } });
    return count > 0;
  }

  async count(filter?: LoadScenarioFilter): Promise<number> {
    return this.prisma.loadScenario.count({ where: this.buildWhere(filter) });
  }

  private buildWhere(filter?: LoadScenarioFilter) {
    if (!filter) return {};

    const where: any = {};

    if (filter.type) where.type = filter.type;
    if (filter.status) where.status = filter.status;
    if (filter.name)
      where.name = { contains: filter.name, mode: 'insensitive' };
    if (filter.tags?.length)
      where.tags = { some: { name: { in: filter.tags } } };
    if (filter.createdAfter || filter.createdBefore) {
      where.createdAt = {};
      if (filter.createdAfter) where.createdAt.gte = filter.createdAfter;
      if (filter.createdBefore) where.createdAt.lte = filter.createdBefore;
    }

    return where;
  }

  private buildOrderBy(filter?: LoadScenarioFilter) {
    const sortBy = filter?.sortBy || 'createdAt';
    const sortOrder = filter?.sortOrder || 'desc';
    return { [sortBy]: sortOrder };
  }

  private toPrismaCreate(props: any) {
    return {
      id: props.id,
      name: props.name,
      description: props.description,
      type: props.type,
      status: props.status,
      virtualUsers: props.virtualUsers,
      durationSeconds: props.durationSeconds,
      rampUpSeconds: props.rampUpSeconds,
      rampDownSeconds: props.rampDownSeconds,
      dataVolumeConfig: props.dataVolumeConfig,
      endpoints: props.endpoints,
      assertions: props.assertions,
      tags: props.tags?.length
        ? {
            connectOrCreate: props.tags.map((name: string) => ({
              where: { name },
              create: { name },
            })),
          }
        : undefined,
    };
  }

  private toPrismaUpdate(props: any) {
    return {
      name: props.name,
      description: props.description,
      type: props.type,
      status: props.status,
      virtualUsers: props.virtualUsers,
      durationSeconds: props.durationSeconds,
      rampUpSeconds: props.rampUpSeconds,
      rampDownSeconds: props.rampDownSeconds,
      dataVolumeConfig: props.dataVolumeConfig,
      endpoints: props.endpoints,
      assertions: props.assertions,
      updatedAt: props.updatedAt,
    };
  }

  private toDomain(prisma: any): any {
    return {
      id: prisma.id,
      name: prisma.name,
      description: prisma.description,
      type: prisma.type as LoadType,
      status: prisma.status as RunStatus,
      virtualUsers: prisma.virtualUsers,
      durationSeconds: prisma.durationSeconds,
      rampUpSeconds: prisma.rampUpSeconds,
      rampDownSeconds: prisma.rampDownSeconds,
      dataVolumeConfig: prisma.dataVolumeConfig,
      endpoints: prisma.endpoints,
      assertions: prisma.assertions,
      tags: prisma.tags?.map((t: any) => t.name) || [],
      createdAt: prisma.createdAt,
      updatedAt: prisma.updatedAt,
    };
  }
}
