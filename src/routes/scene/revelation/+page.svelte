<script lang="ts">
  import { page } from '$app/state';
  import Game from '$revelation/game/Game.svelte';
  import { scenarios, type Scenario } from '$revelation/game/scenarios';
  const scenario = $derived.by(() => {
    const value = page.url.searchParams.get('scenario');
    return value && Object.hasOwn(scenarios, value) ? value as Scenario : 'ready';
  });
  const variant = $derived.by(() => {
    const value = page.url.searchParams.get('actions');
    return value === 'duo' || value === 'de' || value === 'pile' || value === 'original' ? value : undefined;
  });
</script>

<svelte:head><title>Maquette Révélation — écran</title></svelte:head>
<Game {scenario} {variant} />
