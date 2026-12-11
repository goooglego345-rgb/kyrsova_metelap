import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiSecurity,
} from '@nestjs/swagger';
import { ScenarioService } from '../../../application/services/scenario.service.js';
import {
  CreateScenarioDto,
  UpdateScenarioDto,
  ScenarioFilterDto,
  ScenarioResponseDto,
  DuplicateScenarioDto,
} from '../../../application/dto/scenario.dto.js';
import { Roles, UserRole } from '../../../infrastructure/security/roles.decorator.js';
import { RolesGuard } from '../../../infrastructure/security/roles.guard.js';

@ApiTags('Scenarios')
@ApiSecurity('x-api-key')
@UseGuards(RolesGuard)
@Controller('scenarios')
export class ScenarioController {
  constructor(private readonly scenarioService: ScenarioService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Create a new load test scenario' })
  @ApiResponse({ status: 201, type: ScenarioResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(@Body() dto: CreateScenarioDto) {
    const { scenario } = await this.scenarioService.createScenario(dto);
    return this.toResponse(scenario);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'List all scenarios with optional filtering' })
  @ApiResponse({ status: 200, type: [ScenarioResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async findAll(@Query() filter: ScenarioFilterDto) {
    const scenarios = await this.scenarioService.listScenarios(filter);
    return scenarios.map((s: any) => this.toResponse(s));
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get a scenario by ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Scenario not found' })
  async findOne(@Param('id') id: string) {
    const scenario = await this.scenarioService.getScenario(id);
    if (!scenario) {
      throw new Error('Scenario not found');
    }
    return this.toResponse(scenario);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Update a scenario' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Scenario not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateScenarioDto) {
    const { scenario } = await this.scenarioService.updateScenario(id, dto);
    return this.toResponse(scenario);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a scenario' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Scenario deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Scenario not found' })
  async delete(@Param('id') id: string) {
    await this.scenarioService.deleteScenario(id);
  }

  @Get(':id/validate')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER, UserRole.VIEWER)
  @ApiOperation({ summary: 'Validate a scenario configuration' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async validate(@Param('id') id: string) {
    return this.scenarioService.validateScenario(id);
  }

  @Post(':id/duplicate')
  @Roles(UserRole.ADMIN, UserRole.QA_ENGINEER)
  @ApiOperation({ summary: 'Duplicate a scenario' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 201, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async duplicate(@Param('id') id: string, @Body() dto: DuplicateScenarioDto) {
    const { scenario } = await this.scenarioService.duplicateScenario(
      id,
      dto.newName,
    );
    return this.toResponse(scenario);
  }

  private toResponse(scenario: any): ScenarioResponseDto {
    return {
      id: scenario.id,
      name: scenario.name,
      description: scenario.description,
      type: scenario.type,
      status: scenario.status,
      virtualUsers: scenario.virtualUsers,
      durationSeconds: scenario.durationSeconds,
      rampUpSeconds: scenario.rampUpSeconds,
      rampDownSeconds: scenario.rampDownSeconds,
      dataVolumeConfig: scenario.dataVolumeConfig,
      endpoints: scenario.endpoints,
      assertions: scenario.assertions,
      tags: scenario.tags,
      createdAt: scenario.createdAt,
      updatedAt: scenario.updatedAt,
    };
  }
}
