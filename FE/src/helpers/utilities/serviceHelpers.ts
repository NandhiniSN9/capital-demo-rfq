import type { AxiosResponse } from 'axios'
import { ServiceResultStatusENUM, type ServiceResult } from '@/types/service/ServiceResultBO.ts'

export function serviceSuccessResponse<T>(
  data: T,
  message: string = 'Operation successful',
): ServiceResult<T> {
  return {
    data,
    message,
    statusCode: ServiceResultStatusENUM.OK,
  }
}

export function serviceFailureResponse<T>(
  data: T | null = null,
  message: string = 'Service exception occurred',
  statusCode: ServiceResultStatusENUM = ServiceResultStatusENUM.SERVICE_EXCEPTION,
): ServiceResult<T> {
  return {
    data,
    message,
    statusCode,
  }
}

export function adaptApiResponse<T>(response: AxiosResponse<T>): ServiceResult<T> {
  return {
    data: response.data,
    message: response.statusText || 'Operation successful',
    statusCode: response.status as ServiceResultStatusENUM,
  }
}
