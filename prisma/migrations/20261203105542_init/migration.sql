-- CreateEnum
CREATE TYPE "LoadType" AS ENUM ('STRESS', 'SPIKE', 'SOAK', 'VOLUME', 'BREAKPOINT');

-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MetricType" AS ENUM ('RESPONSE_TIME', 'THROUGHPUT', 'ERROR_RATE', 'CPU_USAGE', 'MEMORY_USAGE', 'DISK_IO', 'NETWORK_IO', 'DB_CONNECTIONS', 'GC_PAUSE', 'EVENT_LOOP_LAG');

-- CreateEnum
CREATE TYPE "BottleneckType" AS ENUM ('CPU_BOUND', 'MEMORY_LEAK', 'DB_QUERY_SLOW', 'DB_CONNECTION_POOL', 'NETWORK_LATENCY', 'GC_PRESSURE', 'EVENT_LOOP_BLOCK', 'THREAD_POOL_EXHAUSTION', 'LOCK_CONTENTION', 'CACHE_MISS');

-- CreateEnum
CREATE TYPE "RecommendationPriority" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');

-- CreateTable
CREATE TABLE "LoadScenario" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "LoadType" NOT NULL,
    "status" "RunStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "virtualUsers" INTEGER NOT NULL,
    "durationSeconds" INTEGER NOT NULL,
    "rampUpSeconds" INTEGER NOT NULL DEFAULT 0,
    "rampDownSeconds" INTEGER NOT NULL DEFAULT 0,
    "dataVolumeConfig" JSONB,
    "endpoints" JSONB NOT NULL,
    "assertions" JSONB,

    CONSTRAINT "LoadScenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scenario_tags" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT DEFAULT '#3B82F6',

    CONSTRAINT "scenario_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestRun" (
    "id" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "status" "RunStatus" NOT NULL DEFAULT 'PENDING',
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "configSnapshot" JSONB NOT NULL,
    "summary" JSONB,

    CONSTRAINT "TestRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance_metrics" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "type" "MetricType" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "value" DOUBLE PRECISION NOT NULL,
    "labels" JSONB,
    "metadata" JSONB,

    CONSTRAINT "performance_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bottlenecks" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "type" "BottleneckType" NOT NULL,
    "severity" "RecommendationPriority" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT,
    "evidence" JSONB,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "isResolved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "bottlenecks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "priority" "RecommendationPriority" NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "effort" TEXT NOT NULL,
    "codeRef" TEXT,
    "beforeMetric" JSONB,
    "afterMetric" JSONB,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiling_sessions" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'RUNNING',
    "artifacts" JSONB,
    "config" JSONB,

    CONSTRAINT "profiling_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_baselines" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "environment" TEXT NOT NULL,
    "metrics" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "system_baselines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_comparisons" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "baselineRunId" TEXT NOT NULL,
    "compareRunId" TEXT NOT NULL,
    "results" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_comparisons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_LoadScenarioToScenarioTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LoadScenarioToScenarioTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "LoadScenario_type_idx" ON "LoadScenario"("type");

-- CreateIndex
CREATE INDEX "LoadScenario_status_idx" ON "LoadScenario"("status");

-- CreateIndex
CREATE INDEX "LoadScenario_createdAt_idx" ON "LoadScenario"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "scenario_tags_name_key" ON "scenario_tags"("name");

-- CreateIndex
CREATE INDEX "TestRun_scenarioId_idx" ON "TestRun"("scenarioId");

-- CreateIndex
CREATE INDEX "TestRun_status_idx" ON "TestRun"("status");

-- CreateIndex
CREATE INDEX "TestRun_startedAt_idx" ON "TestRun"("startedAt");

-- CreateIndex
CREATE INDEX "TestRun_createdAt_idx" ON "TestRun"("createdAt");

-- CreateIndex
CREATE INDEX "performance_metrics_runId_idx" ON "performance_metrics"("runId");

-- CreateIndex
CREATE INDEX "performance_metrics_runId_type_idx" ON "performance_metrics"("runId", "type");

-- CreateIndex
CREATE INDEX "performance_metrics_timestamp_idx" ON "performance_metrics"("timestamp");

-- CreateIndex
CREATE INDEX "bottlenecks_runId_idx" ON "bottlenecks"("runId");

-- CreateIndex
CREATE INDEX "bottlenecks_type_idx" ON "bottlenecks"("type");

-- CreateIndex
CREATE INDEX "bottlenecks_severity_idx" ON "bottlenecks"("severity");

-- CreateIndex
CREATE INDEX "recommendations_runId_idx" ON "recommendations"("runId");

-- CreateIndex
CREATE INDEX "recommendations_priority_idx" ON "recommendations"("priority");

-- CreateIndex
CREATE INDEX "recommendations_category_idx" ON "recommendations"("category");

-- CreateIndex
CREATE INDEX "profiling_sessions_runId_idx" ON "profiling_sessions"("runId");

-- CreateIndex
CREATE INDEX "profiling_sessions_type_idx" ON "profiling_sessions"("type");

-- CreateIndex
CREATE UNIQUE INDEX "system_baselines_name_key" ON "system_baselines"("name");

-- CreateIndex
CREATE INDEX "test_comparisons_baselineRunId_idx" ON "test_comparisons"("baselineRunId");

-- CreateIndex
CREATE INDEX "test_comparisons_compareRunId_idx" ON "test_comparisons"("compareRunId");

-- CreateIndex
CREATE INDEX "_LoadScenarioToScenarioTag_B_index" ON "_LoadScenarioToScenarioTag"("B");

-- AddForeignKey
ALTER TABLE "TestRun" ADD CONSTRAINT "TestRun_scenarioId_fkey" FOREIGN KEY ("scenarioId") REFERENCES "LoadScenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_metrics" ADD CONSTRAINT "performance_metrics_runId_fkey" FOREIGN KEY ("runId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bottlenecks" ADD CONSTRAINT "bottlenecks_runId_fkey" FOREIGN KEY ("runId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_runId_fkey" FOREIGN KEY ("runId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profiling_sessions" ADD CONSTRAINT "profiling_sessions_runId_fkey" FOREIGN KEY ("runId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_comparisons" ADD CONSTRAINT "test_comparisons_baselineRunId_fkey" FOREIGN KEY ("baselineRunId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_comparisons" ADD CONSTRAINT "test_comparisons_compareRunId_fkey" FOREIGN KEY ("compareRunId") REFERENCES "TestRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LoadScenarioToScenarioTag" ADD CONSTRAINT "_LoadScenarioToScenarioTag_A_fkey" FOREIGN KEY ("A") REFERENCES "LoadScenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LoadScenarioToScenarioTag" ADD CONSTRAINT "_LoadScenarioToScenarioTag_B_fkey" FOREIGN KEY ("B") REFERENCES "scenario_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
