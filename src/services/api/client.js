import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})

export default apiClient
