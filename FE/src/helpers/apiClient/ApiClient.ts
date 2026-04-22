import axios from 'axios'
import type { AxiosInstance } from 'axios'

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const requestId = crypto.randomUUID()
  config.headers.set('x-request-id', requestId)
  config.headers.set('x-correlation-id', crypto.randomUUID())

  // Token injection — reads from secure storage when auth is wired up
  // import secureStorage from 'react-secure-storage'
  // const token = secureStorage.getItem('authToken')
  // if (token) {
  //   config.headers.set('Authorization', `Bearer ${token}`)
  // }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle token expiry — clear storage and redirect to login
      console.error('[ApiClient] Unauthorized — token may be expired')
    }
    return Promise.reject(error)
  },
)

export { apiClient }
