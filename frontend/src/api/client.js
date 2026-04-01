import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Shared Axios instance for the expense-manager API.
 */
export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
});

export function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'Không thể kết nối máy chủ';
}
