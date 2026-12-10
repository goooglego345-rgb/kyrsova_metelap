import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { AnalysisService } from '../../../application/services/analysis.service.js';
import {
  DetectBottlenecksDto,
  BottleneckFilterDto,
  BottleneckResponseDto,
  ResolveBottleneckDto,
  GenerateRecommendationsDto,
  RecommendationFilterDto,
  RecommendationResponseDto,
  StartRecommendationDto,
  CompleteRecommendationDto,
  VerifyRecommendationDto,
  AnalysisSummaryResponseDto,
} from '../../../application/dto/analysis.dto.js';

@ApiTags('Analysis')
@Controller('analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Post('bottlenecks/detect')
  @ApiOperation({ summary: 'Detect bottlenecks for a test run' })
  @ApiResponse({ status: 200, type: [BottleneckResponseDto] })
  async detectBottlenecks(@Body() dto: DetectBottlenecksDto) {
    const { bottlenecks } = await this.analysisService.detectBottlenecks(dto);
    return bottlenecks.map((b: any) => this.toBottleneckResponse(b));
  }

  @Get('bottlenecks/run/:runId')
  @ApiOperation({ summary: 'Get bottlenecks for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [BottleneckResponseDto] })
  async getBottlenecks(
    @Param('runId') runId: string,
    @Query() filter: BottleneckFilterDto,
  ) {
    const bottlenecks = await this.analysisService.getBottlenecks(
      runId,
      filter,
    );
    return bottlenecks.map((b: any) => this.toBottleneckResponse(b));
  }

  @Put('bottlenecks/:id/resolve')
  @ApiOperation({ summary: 'Mark a bottleneck as resolved' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: BottleneckResponseDto })
  async resolveBottleneck(@Param('id') id: string) {
    const { bottleneck } = await this.analysisService.resolveBottleneck(id);
    return this.toBottleneckResponse(bottleneck);
  }

  @Post('recommendations/generate')
  @ApiOperation({ summary: 'Generate recommendations for a test run' })
  @ApiResponse({ status: 200, type: [RecommendationResponseDto] })
  async generateRecommendations(@Body() dto: GenerateRecommendationsDto) {
    const { recommendations } =
      await this.analysisService.generateRecommendations(dto);
    return recommendations.map((r: any) => this.toRecommendationResponse(r));
  }

  @Get('recommendations/run/:runId')
  @ApiOperation({ summary: 'Get recommendations for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: [RecommendationResponseDto] })
  async getRecommendations(
    @Param('runId') runId: string,
    @Query() filter: RecommendationFilterDto,
  ) {
    const recommendations = await this.analysisService.getRecommendations(
      runId,
      filter,
    );
    return recommendations.map((r: any) => this.toRecommendationResponse(r));
  }

  @Put('recommendations/:id/start')
  @ApiOperation({ summary: 'Start implementing a recommendation' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: RecommendationResponseDto })
  async startRecommendation(@Param('id') id: string) {
    const { recommendation } =
      await this.analysisService.startRecommendation(id);
    return this.toRecommendationResponse(recommendation);
  }

  @Put('recommendations/:id/complete')
  @ApiOperation({ summary: 'Complete a recommendation implementation' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: RecommendationResponseDto })
  async completeRecommendation(
    @Param('id') id: string,
    @Body() dto: CompleteRecommendationDto,
  ) {
    const { recommendation } =
      await this.analysisService.completeRecommendation(id, dto.afterMetric);
    return this.toRecommendationResponse(recommendation);
  }

  @Put('recommendations/:id/verify')
  @ApiOperation({ summary: 'Verify a recommendation fix' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: RecommendationResponseDto })
  async verifyRecommendation(@Param('id') id: string) {
    const { recommendation } =
      await this.analysisService.verifyRecommendation(id);
    return this.toRecommendationResponse(recommendation);
  }

  @Get('summary/:runId')
  @ApiOperation({ summary: 'Get analysis summary for a test run' })
  @ApiParam({ name: 'runId', format: 'uuid' })
  @ApiResponse({ status: 200, type: AnalysisSummaryResponseDto })
  async getSummary(@Param('runId') runId: string) {
    return this.analysisService.getAnalysisSummary(runId);
  }

  private toBottleneckResponse(b: any): BottleneckResponseDto {
    return {
      id: b.id,
      runId: b.runId,
      type: b.type,
      severity: b.severity,
      title: b.title,
      description: b.description,
      location: b.location,
      evidence: b.evidence,
      detectedAt: b.detectedAt,
      resolvedAt: b.resolvedAt,
      isResolved: b.isResolved,
    };
  }

  private toRecommendationResponse(r: any): RecommendationResponseDto {
    return {
      id: r.id,
      runId: r.runId,
      priority: r.priority,
      category: r.category,
      title: r.title,
      description: r.description,
      impact: r.impact,
      effort: r.effort,
      codeRef: r.codeRef,
      beforeMetric: r.beforeMetric,
      afterMetric: r.afterMetric,
      status: r.status,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  }
}
