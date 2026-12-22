<script lang="ts">
  import config, { difficulties, type Difficulty } from '../game.config';
  import { formatDecimal } from '../game/format';
  import type { LayoutType } from '../game/layouts';
  import type { Scenario } from '../game/scenarios';
  import CasinoControlDock from '../../../src/lib/CasinoControlDock.svelte';

  import RevealActions from './RevealActions.svelte';
  let { variant, amount, difficulty, phase, payout, revealed, layout, turbo = $bindable(false), onamount, ondifficulty, onprimary, onmenu, oncontinue }: {
    variant?: 'duo' | 'de' | 'pile' | 'original';
    amount: number; difficulty: Difficulty; phase: Scenario; payout: number;
    revealed: number; layout: LayoutType;
    /** Turbo : accélère la révélation des cases. */
    turbo?: boolean;
    onamount: (value: number) => void; ondifficulty: (value: Difficulty) => void; onprimary: () => void; oncontinue?: () => void;
    onmenu: () => void;
  } = $props();
  const difficultyTypes = Object.keys(difficulties) as Difficulty[];
  const difficultyOptions = difficultyTypes.map(value => ({ value, label:difficulties[value].label, detail:`${difficulties[value].traps.length} piège${difficulties[value].traps.length > 1 ? 's' : ''}` }));
  const locked = $derived(phase === 'playing');
  const difficultyLabels = difficultyTypes.map(value => difficulties[value].label);
  // Liste déroulante du dock : chaque niveau affiche son nombre de pièges.
  const difficultyHints = Object.fromEntries(difficultyOptions.map(option => [option.label, option.detail]));
  function chooseDifficultyLabel(label: string) { const next = difficultyTypes.find(value => difficulties[value].label === label); if (next) ondifficulty(next); }
  function chooseAmount(value: number) {
    if (value !== amount) onamount(value);
  }

</script>

<!-- Tous les formats, portrait compris : dock commun (disposition de poulet-banane en portrait). -->
{#if variant && variant !== 'original' && locked}
  <RevealActions {variant} {onmenu} {onprimary} {oncontinue} {payout} enabled={revealed > 0} />
{:else}
<CasinoControlDock portrait={layout === 'portrait'} floating={false} balance={config.balance} bet={amount} onchangebet={chooseAmount}
  betOptions={config.betAmountOptions} showAuto={false} bind:isTurbo={turbo}
  difficulties={difficultyLabels} difficulty={difficulties[difficulty].label} {difficultyHints} onchangedifficulty={chooseDifficultyLabel}
  gameType="reveal" currentWinAmount={payout} canCashout={revealed > 0} oncashout={onprimary} {oncontinue}
  isPlaying={locked} playLabel={locked ? 'Encaisser' : 'Jouer'} playDetail={locked && revealed > 0 ? `${formatDecimal(payout)} FCFA` : undefined}
  playAction={locked ? 'cashout' : 'bet'} playDisabled={locked && revealed === 0}
  playAriaLabel={phase === 'playing' ? `Encaisser ${formatDecimal(payout)} FCFA` : 'Jouer'} onplay={onprimary} {onmenu} />
{/if}
