import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import type { MetricCardDataBO, WinRateTrendPointBO, ScatterDataPointBO } from '@/types/metrics/MetricsBO.ts'
import type { PerformanceResponseDTO } from '@/services/metricsservice/types/PerformanceResponseDTO.ts'

export interface IMetricsService {
  getPerformanceOverview(traderId: string): Promise<ServiceResult<PerformanceResponseDTO>>
  getDashboardMetrics(): Promise<ServiceResult<MetricCardDataBO[]>>
  getWinRateTrend(): Promise<ServiceResult<WinRateTrendPointBO[]>>
  getScatterData(): Promise<ServiceResult<ScatterDataPointBO[]>>
}
