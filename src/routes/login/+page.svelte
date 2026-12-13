<script lang="ts">
    import './login.css';

    import { onMount, onDestroy } from 'svelte';
    import { goto } from '$app/navigation';
    import { openUrl } from '@tauri-apps/plugin-opener';

    import { REGISTER_URL, CAPTCHA_TTL_MS } from '$lib/config';
    import { getCaptcha, login } from '$lib/api/auth';
    import { ApiError, NetworkError } from '$lib/api/client';

    let email = $state('');
    let password = $state('');
    let captcha = $state('');
    let captchaId = $state('');
    let captchaImage = $state('');

    let showPassword = $state(false);
    let captchaInvalid = $state(false);
    let captchaExpired = $state(false);
    let error = $state('');
    let loading = $state(false);

    let captchaTimer: ReturnType<typeof setTimeout> | null = null;

    function clearCaptchaTimer() {
        if (captchaTimer) {
            clearTimeout(captchaTimer);
            captchaTimer = null;
        }
    }

    function scheduleCaptchaRefresh() {
        clearCaptchaTimer();
        captchaTimer = setTimeout(() => {
            captchaExpired = true;
            captchaInvalid = true;
            error = 'Время действия капчи истекло, обновляем...';
            void loadCaptcha({ preserveExpiredNotice: true });
        }, CAPTCHA_TTL_MS);
    }

    async function openRegisterInBrowser() {
        try {
            await openUrl(REGISTER_URL);
        } catch (err) {
            error = 'Не удалось открыть страницу регистрации в браузере';
        }
    }

    async function loadCaptcha(options: {
        keepInvalid?: boolean;
        preserveExpiredNotice?: boolean;
    } = {}) {
        const { keepInvalid = false, preserveExpiredNotice = false } = options;

        try {
            const data = await getCaptcha();
            captchaId = data.id;
            captchaImage = data.image;
            captcha = '';

            if (!keepInvalid) {
                captchaInvalid = false;
                captchaExpired = false;
                error = '';
            } else if (preserveExpiredNotice && captchaExpired) {
                error = 'Капча обновилась — введите новый код';
            }

            scheduleCaptchaRefresh();
        } catch {
            error = 'Не удалось загрузить капчу';
        }
    }

    function handleCaptchaInput() {
        captchaInvalid = false;
        captchaExpired = false;
        if (error) error = '';
    }

    onMount(() => {
        void loadCaptcha();
    });

    onDestroy(() => {
        clearCaptchaTimer();
    });

    async function handleLogin(e: SubmitEvent) {
        e.preventDefault();
        loading = true;
        error = '';

        if (!captchaId || captchaExpired) {
            await loadCaptcha({ keepInvalid: true });
            captchaInvalid = true;
            error = 'Капча устарела, загружена новая — введите код заново';
            loading = false;
            return;
        }

        try {
            await login({ email, password, captcha, captchaId });

            clearCaptchaTimer();
            captchaInvalid = false;
            captchaExpired = false;
            await goto('/');
        } catch (err) {
            if (err instanceof ApiError) {
                const detail = err.detail;
                const expiredByServer =
                    err.status === 400 &&
                    /expired|invalid|not found/i.test(detail) &&
                    !/incorrect captcha/i.test(detail);

                captchaInvalid = true;
                captchaExpired = expiredByServer;

                if (expiredByServer) {
                    error = 'Капча устарела — выдана новая, введите её';
                } else if (err.status === 400 && detail === 'Incorrect CAPTCHA.') {
                    error = 'Неверная капча — выдана новая';
                } else {
                    error = 'Неверный логин, пароль или капча';
                }

                await loadCaptcha({ keepInvalid: true });
            } else if (err instanceof NetworkError) {
                error = err.message;
            } else {
                error = 'Что-то пошло не так';
                console.error(err);
            }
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
            <div class="input-group" class:is-invalid={captchaInvalid || captchaExpired}>
				<span class="input-icon left" aria-hidden="true">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
						<circle cx="12" cy="12" r="9"></circle>
						<path d="m9 12 2 2 4-4"></path>
					</svg>
				</span>
                <input
                    type="text"
                    bind:value={captcha}
                    oninput={handleCaptchaInput}
                    placeholder="Captcha"
                    maxlength="6"
                    autocomplete="off"
                    aria-invalid={captchaInvalid || captchaExpired}
                    required
                />
                <button
                    type="button"
                    class="input-icon right action-btn"
                    onclick={() => void loadCaptcha()}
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

            <!-- отрисовка картинки капчи -->
            {#if captchaImage}
				<div class="captcha-box" class:is-invalid={captchaInvalid || captchaExpired}>
					<img
						src={captchaImage}
						alt="Капча"
						onclick={() => void loadCaptcha()}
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