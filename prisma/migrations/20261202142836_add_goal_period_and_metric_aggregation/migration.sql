-- CreateEnum
CREATE TYPE "MetricAggregation" AS ENUM ('LATEST', 'SUM');

-- CreateEnum
CREATE TYPE "GoalPeriod" AS ENUM ('TOTAL', 'DAILY', 'WEEKLY', 'MONTHLY');

-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "period" "GoalPeriod" NOT NULL DEFAULT 'TOTAL';

-- AlterTable
ALTER TABLE "Metric" ADD COLUMN     "aggregation" "MetricAggregation" NOT NULL DEFAULT 'LATEST';
