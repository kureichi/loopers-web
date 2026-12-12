<script lang="ts">
    import './layout.css';
    import type { LayoutProps } from './$types';

    let { children }: LayoutProps = $props();
</script>

<svelte:head>
    <title>New Tab</title>
    <script src="https://unpkg.com/phosphor-icons"></script>
</svelte:head>

{@render children()}

<style>
    :global(html) {
        background-color: var(--background-color);
        color: var(--color-text-primary);
        font-family: 'Open Sauce Sans';
    }
</style>
