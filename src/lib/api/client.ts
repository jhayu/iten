import { fetch } from '@tauri-apps/plugin-http';
import { API_URL, DEFAULT_HEADERS } from '$lib/config';

// cервер ответил, но со статусом не 2xx
// detail - текст ошибки, если сервер его прислал в теле ответа
export class ApiError extends Error {
    constructor(
        public status: number,
        public detail: string
    ) {
        super(detail || `HTTP ${status}`);
    }
}

// oтвета вообще не было (нет сети, сервер лежит, нет прав в capabilities)
export class NetworkError extends Error {}

interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
}
// универсальная функция для запросов к API, которая использует fetch из tauri-plugin-http
// параметры:
// path - путь к ресурсу относительно API_URL
// options - объект с опциями запроса (method(по умолчанию 'GET'), body(если передано, то будет сериализовано в JSON))
// в ответе возвращает промис с данными типа T (по умолчанию void), если запрос успешен, или выбрасывает ApiError/NetworkError в случае ошибки
export async function request<T = void>(
    path: string,
    { method = 'GET', body }: RequestOptions = {}
): Promise<T> {
    let res: Response;

    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers: DEFAULT_HEADERS,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch (err) {
        console.error('network error', path, err);
        throw new NetworkError('Не удалось подключиться к серверу');
    }

    if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new ApiError(res.status, String(data?.detail ?? ''));
    }

    // logout и подобные могут отвечать пустым телом
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
}