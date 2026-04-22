// Using const object instead of enum for erasableSyntaxOnly compatibility
export const ServiceResultStatusENUM = {
  // 2xx Success
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  // 4xx Client Errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,

  // 5xx Server Errors
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,

  // 6xx Custom
  SERVICE_EXCEPTION: 600,
  NETWORK_ERROR: 601,
  TIMEOUT: 602,
} as const

export type ServiceResultStatusENUM = typeof ServiceResultStatusENUM[keyof typeof ServiceResultStatusENUM]

export interface ServiceResult<T> {
  data: T | null
  message: string
  statusCode: ServiceResultStatusENUM
}
