import { getApiMode } from './api'
import { mockApi } from './mockApi'
import { httpApi } from './httpApi'

export const api = httpApi; // force backend
// export const api = getApiMode() === 'http' ? httpApi : mockApi
