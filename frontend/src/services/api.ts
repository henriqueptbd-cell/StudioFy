import axios from 'axios';
import { toast } from 'react-hot-toast';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

export const TOKEN_KEY = '@StudioFy:token';

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let handlingSessionExpiry = false;

// Token expirado (ou inválido) encerra a sessão do painel em vez de deixar as
// telas travarem com mensagens genéricas de erro.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            axios.isAxiosError(error) &&
            error.response?.status === 401 &&
            !error.config?.url?.startsWith('/auth/') &&
            typeof window !== 'undefined' &&
            window.location.pathname !== '/admin/login' &&
            !handlingSessionExpiry
        ) {
            handlingSessionExpiry = true;
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem('@StudioFy:user');
            delete api.defaults.headers.Authorization;
            toast.error('Sua sessão expirou. Entre novamente.');
            window.location.assign('/admin/login');
        }
        return Promise.reject(error);
    },
);

// Normaliza os erros retornados pela API para uma mensagem amigável.
export function extractErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as
            | { error?: { message?: string } }
            | undefined;
        const message =
            data?.error?.message ||
            (typeof data === 'string' ? data : undefined) ||
            'Falha inesperada. Tente novamente.';
        return message;
    }
    if (error instanceof Error) return error.message;
    return 'Ocorreu um erro inesperado.';
}

// Conveniência para chamadas com feedback automático.
export function showApiError(error: unknown) {
    toast.error(extractErrorMessage(error));
}
