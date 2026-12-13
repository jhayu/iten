<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { page } from '$app/state';
    import { fetch } from '@tauri-apps/plugin-http';

	import { API_URL, DEFAULT_HEADERS } from '$lib/config';

    let { children } = $props();
    let isChecking = $state(true);

    onMount(async () => {
      const currentPath = page.url.pathname.replace(/\/+$/, '') || '/';
      const isLoginPage = currentPath === '/login';

      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          headers: DEFAULT_HEADERS
        });

        if (res.ok) {
          if (isLoginPage) {
            await goto('/');
          }
        } else if (!isLoginPage) {
          await goto('/login');
        }
      } catch (err) {
        console.error('Ошибка проверки сессии:', err);
        if (!isLoginPage) {
          await goto('/login');
        }
      } finally {
        isChecking = false;
      }
    });
</script>

{#if isChecking}
  <div class="loader" role="status" aria-live="polite">
    <span class="loader-spinner" aria-hidden="true"></span>
    <span>Проверка сессии...</span>
  </div>
{:else}
  {@render children()}
{/if}

<style>
  .loader {
    min-height: 100dvh;
    width: 100%;
    background-color: #0d0e11;
    color: #9ca3af;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
    font-size: 13px;
  }

  .loader-spinner {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.14);
    border-top-color: #f3f4f6;
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>