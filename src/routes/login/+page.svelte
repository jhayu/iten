<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { fetch } from '@tauri-apps/plugin-http';
    import { openUrl } from '@tauri-apps/plugin-opener';

    // TODO: вынести константы API_URL и REGISTER_URL в отдельный файл конфигурации (например, src/lib/config.ts)
    const API_URL = 'https://144.31.192.138/api/v1';
    const REGISTER_URL = 'https://144.31.192.138/signup';

    let email = $state('');
    let password = $state('');
    let captcha = $state('');
    let captchaId = $state('');
    let captchaImage = $state('');

    let showPassword = $state(false);
    let showCaptchaPreview = $state(false);
    let error = $state('');
    let loading = $state(false);

    async function openRegisterInBrowser() {
        try {
            await openUrl(REGISTER_URL);
        } catch (err) {
            error = 'Не удалось открыть страницу регистрации в браузере';
        }
    }

    async function loadCaptcha() {
        try {
            const res = await fetch(`${API_URL}/auth/captcha`, {
                method: 'GET',
                headers: {
                    'X-Spaceten-Request': '1',
                    'Origin': 'https://144.31.192.138',
                    'Referer': 'https://144.31.192.138'
                }
            });
            if (res.ok) {
                const data = await res.json();
                captchaId = data.id;
                captchaImage = data.image;
                captcha = '';
                error = '';
            } else {
                error = 'Не удалось загрузить капчу';
            }
        } catch (err) {
            error = 'Не удалось загрузить капчу';
        }
    }

    onMount(() => {
        loadCaptcha();
    });

    async function handleLogin(e: SubmitEvent) {
        e.preventDefault();
        loading = true;
        error = '';

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Spaceten-Request': '1',
                    'Origin': 'https://144.31.192.138',
                    'Referer': 'https://144.31.192.138'
                },
                body: JSON.stringify({
                    email,
                    password,
                    captcha,
                    captcha_id: captchaId
                })
            });

            if (res.ok) {
                await goto('/');
            } else {
                error = 'Неверный логин, пароль или капча';
                await loadCaptcha();
            }
        } catch (err) {
            error = 'Не удалось подключиться к серверу';
        } finally {
            loading = false;
        }
    }
</script>

<!-- Верстка по макету в фигме -->

<div class="auth-page">
    <div class="bg-decor" aria-hidden="true">
        <span class="circle circle-1"></span>
        <span class="circle circle-2"></span>
        <span class="circle circle-3"></span>
        <span class="dot dot-1"></span>
        <span class="dot dot-2"></span>
    </div>

    <header class="top-bar">
        <button type="button" class="icon-btn" title="Тема" aria-label="Переключить тему">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
            </svg>
        </button>

        <div class="lang-select" title="Язык">
            <span>EN</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6"></path>
            </svg>
        </div>
    </header>

    <!-- блок входа -->
    <main class="auth-container">
        <div class="brand">
            <!-- лого, свг формат -->
            <svg
                class="logo-svg"
                viewBox="0 0 360 88"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="I·TEN"
            >
                <!-- буква I -->
                <path
                    d="M14 6H74M44 6L20 82M4 82H36"
                    stroke="currentColor"
                    stroke-width="6.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
                <!-- точка между I и T -->
                <circle
                    cx="92"
                    cy="52"
                    r="7.5"
                    stroke="currentColor"
                    stroke-width="4.5"
                />
                <!-- буква T -->
                <path
                    d="M114 6H198M114 6V24M156 6V82M142 82H170"
                    stroke="currentColor"
                    stroke-width="6.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
                <!-- буква E в рамке -->
                <path
                    d="M219 22H245M219 22V62M219 42H240M219 62H245"
                    stroke="currentColor"
                    stroke-width="5.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
                <path
                    d="M188 46V64C188 70.6 193.4 76 200 76H266C272.6 76 278 70.6 278 64V18"
                    stroke="currentColor"
                    stroke-width="5.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
                <!-- буква N -->
                <path
                    d="M294 82V6L348 82V6"
                    stroke="currentColor"
                    stroke-width="6.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                />
            </svg>

            <h1 class="subtitle">Sign in to your account</h1>
        </div>

        <form class="auth-form" onsubmit={handleLogin}>
            <!-- поле ввода жмайллл -->
            <div class="input-group">
                <span class="input-icon left" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="8" r="4"></circle>
                        <path d="M20 21a8 8 0 0 0-16 0"></path>
                    </svg>
                </span>
                <input
                    type="email"
                    bind:value={email}
                    placeholder="Mail"
                    autocomplete="email"
                    required
                />
            </div>

            <!-- поле ввода пароля -->
            <div class="input-group">
                <span class="input-icon left" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="4" y="11" width="16" height="10" rx="2"></rect>
                        <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
                    </svg>
                </span>
                <input
                    type={showPassword ? 'text' : 'password'}
                    bind:value={password}
                    placeholder="Password"
                    autocomplete="current-password"
                    required
                />
                <button
                    type="button"
                    class="input-icon right action-btn"
                    onclick={() => (showPassword = !showPassword)}
                    title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                    aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                    {#if showPassword}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
                            <line x1="1" y1="1" x2="23" y2="23"></line>
                        </svg>
                    {:else}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    {/if}
                </button>
            </div>

            <!-- поле ввода каптчи -->
            <div class="input-group">
                <button
                    type="button"
                    class="input-icon left action-btn"
                    onclick={() => (showCaptchaPreview = !showCaptchaPreview)}
                    title="Показать/скрыть картинку капчи"
                    aria-label="Показать или скрыть картинку капчи"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="m9 12 2 2 4-4"></path>
                    </svg>
                </button>
                <input
                    type="text"
                    bind:value={captcha}
                    placeholder="Captcha"
                    maxlength="6"
                    autocomplete="off"
                    required
                />
                <button
                    type="button"
                    class="input-icon right action-btn"
                    onclick={loadCaptcha}
                    title="Обновить капчу"
                    aria-label="Обновить капчу"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                        <path d="M3 3v5h5"></path>
                        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                        <path d="M16 16h5v5"></path>
                    </svg>
                </button>
            </div>

            <!-- отрисовка картинки капчи: показывается по клику на иконку слева или при ошибке -->
            {#if captchaImage}
                <div class="captcha-box">
                    <img
                        src={captchaImage}
                        alt="Капча"
                        onclick={loadCaptcha}
                        title="Нажмите, чтобы обновить"
                    />
                </div>
            {/if}

            {#if error}
                <p class="error-msg">{error}</p>
            {/if}

            <button class="submit-btn" type="submit" disabled={loading || !captchaId}>
                <span>{loading ? 'Signing in...' : 'Login'}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14"></path>
                    <path d="m13 6 6 6-6 6"></path>
                </svg>
            </button>

            <button type="button" class="signup-link" onclick={openRegisterInBrowser}>
                Sign up
            </button>
        </form>
    </main>

    <!-- нижняя панель -->
    <footer class="bottom-bar">
        <button type="button" class="config-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            <span>Configure interface</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6"></path>
            </svg>
        </button>
    </footer>
</div>

<!-- пиздец, тяжело мне дается это всё -->
<style>
    :global(body) {
        margin: 0;
        background-color: #0d0e11;
        color: #f3f4f6;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    }

    .auth-page {
        position: relative;
        min-height: 100dvh;
        width: 100%;
        background-color: #0d0e11;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        overflow-x: clip;
        padding: clamp(14px, 3vw, 24px) clamp(16px, 3.5vw, 28px);
        box-sizing: border-box;
    }

    .bg-decor {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 0;
    }

    .circle {
        position: absolute;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.045);
    }

    .circle-1 {
        width: clamp(280px, 42vw, 560px);
        height: clamp(280px, 42vw, 560px);
        top: -140px;
        right: -90px;
    }

    .circle-2 {
        width: clamp(320px, 50vw, 680px);
        height: clamp(320px, 50vw, 680px);
        bottom: -180px;
        left: -170px;
    }

    .circle-3 {
        width: clamp(260px, 38vw, 520px);
        height: clamp(260px, 38vw, 520px);
        bottom: -160px;
        right: -110px;
    }

    .dot {
        position: absolute;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: rgba(167, 139, 250, 0.45);
    }

    .dot-1 {
        top: 20%;
        right: 38%;
    }

    .dot-2 {
        bottom: 39%;
        left: 18%;
    }

    /* панели */
    .top-bar,
    .bottom-bar {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        flex-shrink: 0;
    }

    .top-bar {
        justify-content: flex-end;
        gap: 10px;
    }

    .icon-btn,
    .lang-select {
        height: 34px;
        border-radius: 999px;
        background: rgba(24, 26, 31, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.07);
        color: #d1d5db;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        flex-shrink: 0;
    }

    .icon-btn {
        width: 34px;
        padding: 0;
        cursor: pointer;
    }

    .lang-select {
        padding: 0 12px;
        gap: 6px;
        font-weight: 500;
    }

    /* кнопки регистр */
    .signup-link {
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        border: none;
        padding: 4px 8px;
        margin-top: 6px;
        align-self: center;
        font-family: inherit;
        font-size: 12px;
        font-weight: 400;
        line-height: 1.4;
        color: #9ca3af;
        cursor: pointer;
        border-radius: 6px;
        transition: color 0.15s ease, background-color 0.15s ease;
    }

    .signup-link:hover {
        color: #f3f4f6;
        background: rgba(255, 255, 255, 0.04);
    }

    .signup-link:focus-visible {
        outline: 1px solid rgba(255, 255, 255, 0.35);
        outline-offset: 2px;
    }
    /* центр. карточка */
    .auth-container {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 340px;
        margin: auto;
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .brand {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: clamp(20px, 4vh, 28px);
        width: 100%;
    }

    .logo-svg {
        width: clamp(150px, 48vw, 190px);
        max-width: 100%;
        height: auto;
        color: #ffffff;
        margin-bottom: 14px;
    }

    .subtitle {
        margin: 0;
        font-size: clamp(15px, 2.2vw, 16px);
        font-weight: 600;
        color: #f3f4f6;
        letter-spacing: -0.01em;
        text-align: center;
    }

    /* форма */
    .auth-form {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .input-group {
        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
        min-height: 44px;
        height: 44px;
        border-radius: 999px;
        background: rgba(23, 25, 30, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.08);
        transition: border-color 0.18s ease, background-color 0.18s ease;
        box-sizing: border-box;
    }

    .input-group:focus-within {
        border-color: rgba(255, 255, 255, 0.24);
        background: rgba(28, 30, 36, 0.96);
    }

    .input-group input {
        width: 100%;
        min-width: 0;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: #f3f4f6;
        /* 16пх на тач-экрана предотвращает автозум инпутов в вебвьюхах и айос */
        font-size: 16px;
        padding: 0 40px;
        box-sizing: border-box;
    }

    @media (min-width: 768px) and (hover: hover) {
        .input-group input {
            font-size: 13px;
        }
    }

    .input-group input::placeholder {
        color: #6b7280;
    }

    .input-icon {
        position: absolute;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #7c828d;
    }

    .input-icon.left {
        left: 15px;
    }

    .input-icon.right {
        right: 14px;
    }

    .action-btn {
        background: transparent;
        border: none;
        padding: 4px;
        cursor: pointer;
        border-radius: 50%;
        transition: color 0.15s ease;
    }

    .action-btn:hover {
        color: #e5e7eb;
    }

    /* префью капчи */
    .captcha-box {
        display: flex;
        justify-content: center;
        padding: 6px;
        border-radius: 14px;
        background: rgba(23, 25, 30, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.08);
        max-width: 100%;
        box-sizing: border-box;
    }

    .captcha-box img {
        max-width: 100%;
        max-height: 48px;
        height: auto;
        border-radius: 8px;
        cursor: pointer;
        display: block;
    }

    .error-msg {
        margin: 2px 4px;
        font-size: 12px;
        color: #f87171;
        text-align: center;
        overflow-wrap: anywhere;
    }

    /* кнопка Login */
    .submit-btn {
        margin-top: 10px;
        width: 100%;
        min-height: 44px;
        height: 44px;
        border-radius: 999px;
        border: none;
        background: #f9fafb;
        color: #111827;
        font-size: 13px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        transition: transform 0.12s ease, background-color 0.15s ease, opacity 0.15s ease;
    }

    .submit-btn:hover:not(:disabled) {
        background: #ffffff;
    }

    .submit-btn:active:not(:disabled) {
        transform: scale(0.99);
    }

    .submit-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    /* ссылка Sign up */
    .signup-link {
        margin-top: 6px;
        padding: 4px 8px;
        align-self: center;
        font-size: 12px;
        color: #9ca3af;
        text-decoration: none;
        transition: color 0.15s ease;
    }

    .signup-link:hover {
        color: #f3f4f6;
    }

    /* кнопка внизу слева(настройки интерфейса) */
    .config-btn {
        background: transparent;
        border: none;
        padding: 6px 0;
        color: #9ca3af;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        cursor: pointer;
        transition: color 0.15s ease;
    }

    .config-btn:hover {
        color: #e5e7eb;
    }

    /* адаптив зщцоиаипвргаиь с0фпсынгусышгрп шыгп. нет слов. дай бог шоб работало. */

    @media (max-width: 480px) {
        .auth-page {
            padding: 14px 16px;
        }

        .dot-1,
        .dot-2 {
            display: none;
        }
    }

    @media (max-height: 620px) {
        .auth-container {
            margin: 12px auto;
            padding: 8px 0;
        }

        .brand {
            margin-bottom: 16px;
        }

        .logo-svg {
            width: 140px;
            margin-bottom: 8px;
        }
    }
</style>