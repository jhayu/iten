import { request } from './client';

// тело запроса для /auth/captcha, см. https://jhayu.github.io/spaceten-api/#ep-auth-captcha
export interface Captcha {
    id: string;
    image: string;
}

// тело запроса для /auth/login, см. https://jhayu.github.io/spaceten-api/#ep-auth-login
export interface LoginPayload {
    email: string;
    password: string;
    captcha: string;
    captchaId: string;
}

// функция для получения капчи, которая возвращает промис с объектом Captcha
export const getCaptcha = () => request<Captcha>('/auth/captcha');

// функция для логина, которая принимает объект LoginPayload и возвращает промис с объектом void
export const login = ({ email, password, captcha, captchaId }: LoginPayload) =>
    request('/auth/login', {
        method: 'POST',
        body: { email, password, captcha, captcha_id: captchaId }
    });

// функция для логаута, которая возвращает промис с объектом void
export const logout = () => request('/auth/logout', { method: 'POST' });