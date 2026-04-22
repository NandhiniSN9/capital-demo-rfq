import type { IMetricsService } from '@/services/metricsservice/IMetricsService.ts'
import type { MetricCardDataBO, WinRateTrendPointBO, ScatterDataPointBO } from '@/types/metrics/MetricsBO.ts'
import type { PerformanceResponseDTO } from '@/services/metricsservice/types/PerformanceResponseDTO.ts'
import type { ServiceResult } from '@/types/service/ServiceResultBO.ts'
import { apiClient } from '@/helpers/apiClient/ApiClient.ts'
import { adaptApiResponse, serviceFailureResponse } from '@/helpers/utilities/serviceHelpers.ts'

export class MetricsService implements IMetricsService {
  async getPerformanceOverview(traderId: string): Promise<ServiceResult<PerformanceResponseDTO>> {
    try {
      const response = await apiClient.get<PerformanceResponseDTO>('/performance', {
        params: { trader_id: traderId },
      })
      return adaptApiResponse(response)
    } catch (error) {
      console.error('Service exception in MetricsService.getPerformanceOverview', { error })
      return serviceFailureResponse<PerformanceResponseDTO>()
    }
  }

  async getDashboardMetrics(): Promise<ServiceResult<MetricCardDataBO[]>> {
    try {
      const result = await this.getPerformanceOverview('default')
      if (result.data?.metrics) {
        return { data: result.data.metrics as unknown as MetricCardDataBO[], message: result.message, statusCode: result.statusCode }
      }
      return serviceFailureResponse<MetricCardDataBO[]>(null, result.message, result.statusCode)
    } catch (error) {
      console.error('Service exception in MetricsService.getDashboardMetrics', { error })
      return serviceFailureResponse<MetricCardDataBO[]>()
    }
  }

  async getWinRateTrend(): Promise<ServiceResult<WinRateTrendPointBO[]>> {
    try {
      const result = await this.getPerformanceOverview('default')
      if (result.data?.winRateTrend) {
        return { data: result.data.winRateTrend as unknown as WinRateTrendPointBO[], message: result.message, statusCode: result.statusCode }
      }
      return serviceFailureResponse<WinRateTrendPointBO[]>(null, result.message, result.statusCode)
    } catch (error) {
      console.error('Service exception in MetricsService.getWinRateTrend', { error })
      return serviceFailureResponse<WinRateTrendPointBO[]>()
    }
  }

  async getScatterData(): Promise<ServiceResult<ScatterDataPointBO[]>> {
    try {
      const result = await this.getPerformanceOverview('default')
      if (result.data?.scatterData) {
        return { data: result.data.scatterData as unknown as ScatterDataPointBO[], message: result.message, statusCode: result.statusCode }
      }
      return serviceFailureResponse<ScatterDataPointBO[]>(null, result.message, result.statusCode)
    } catch (error) {
      console.error('Service exception in MetricsService.getScatterData', { error })
      return serviceFailureResponse<ScatterDataPointBO[]>()
    }
  }
}
