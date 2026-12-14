import axios from 'axios';

// Em dev o Vite faz proxy de /api; em produção o backend serve o frontend no mesmo domínio.
// VITE_API_URL permite apontar para uma API em outro domínio, se necessário.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

export function getErrorMessage(err, fallback = 'Algo deu errado. Tente novamente.') {
  if (err?.response?.data?.error?.message) {
    const { message, details } = err.response.data.error;
    const first = details && Object.values(details).flat()[0];
    return first ? `${message}: ${first}` : message;
  }
  if (err?.code === 'ECONNABORTED' || err?.message === 'Network Error') {
    return 'Falha de conexão. Verifique sua internet e tente novamente.';
  }
  return fallback;
}

export const getStatus = (err) => err?.response?.status;
