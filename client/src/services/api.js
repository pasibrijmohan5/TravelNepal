
import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
})

export const aiApi = axios.create({
    baseURL: import.meta.env.VITE_AI_API_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
})

export default api
