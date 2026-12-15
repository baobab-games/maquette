<script lang="ts">
  import config from '../game.config';
  import { formatDecimal } from '../game/format';
  import type { LayoutType } from '../game/layouts';
  import { scenarios, type Scenario } from '../game/scenarios';
  import CasinoControlDock from '../../../src/lib/CasinoControlDock.svelte';
  import CrashAutoModal, { type CrashAutoPlan } from '../../../src/lib/CrashAutoModal.svelte';
  import type { HistoryEntry } from '../../../src/lib/CasinoControlDock.svelte';

  let { scenario = 'betting', layout = 'desktop', balance = config.balance, multiplier, history = config.history, autoRunning = false, autoLeft = '',
    onaction, onmenu, onautostart, onautostop }: {
    scenario?: Scenario;
    layout?: LayoutType;
    balance?: number;
    /** Multiplicateur affiché (manche simulée du jeu automatique) ; sinon celui du scénario. */
    multiplier?: number;
    /** Multiplicateurs des dernières manches, la plus récente en premier (bouton HISTORIQUE du portrait). */
    history?: readonly number[];
    autoRunning?: boolean;
    /** Tours restants de la série (« 7 tours », « ∞ tours »). */
    autoLeft?: string;
    onaction?: () => void;
    onmenu: () => void;
    onautostart: (plan: CrashAutoPlan, bet: number) => void;
    onautostop: () => void;
  } = $props();

  let amount = $state(config.bet);
  let autoModal: ReturnType<typeof CrashAutoModal>;
  // Même étagement de couleurs que les pastilles au-dessus de la courbe.
  const rounds = $derived<HistoryEntry[]>(history.map((value) => ({
    label: `${formatDecimal(value)}×`,
    tier: value >= 10 ? 'high' : value >= 2 ? 'mid' : 'low',
  })));
  const canCashout = $derived(scenario === 'running');

  // Le gain garde les centimes : 10 FCFA à ×2,35 donnent 23,50 FCFA.
  const payout = $derived(Math.round(amount * (multiplier ?? scenarios[scenario].multiplier) * 100) / 100);
  // Jeu automatique : pendant la manche JOUER reste ENCAISSER ; entre deux manches il devient « Arrêter ».
  const stopsAuto = $derived(autoRunning && !canCashout);
  const primaryAction = $derived(canCashout ? 'cashout' : stopsAuto || scenario === 'queued' ? 'cancel' : 'bet');
  const action = $derived(canCashout ? 'Encaisser' : stopsAuto ? 'Arrêter' : scenario === 'queued' ? 'Annuler' : 'Miser');
  const actionDetail = $derived(canCashout ? `${formatDecimal(payout)} FCFA` : stopsAuto ? autoLeft : null);
  const actionLabel = $derived(canCashout ? `Encaisser ${actionDetail}` : stopsAuto ? `Arrêter le jeu automatique, encore ${autoLeft}` : scenario === 'queued' ? 'Annuler la mise' : 'Miser');
</script>

<!-- Tous les formats, portrait compris : dock commun (disposition de poulet-banane en portrait). -->
<CasinoControlDock portrait={layout === 'portrait'} floating={false} {balance} bind:bet={amount} betOptions={config.betAmountOptions}
  difficulties={[]} isAuto={autoRunning} onautoclick={() => (autoRunning ? onautostop() : autoModal.open())}
  autoAriaLabel={autoRunning ? 'Arrêter le jeu automatique' : undefined} showTurbo={false}
  history={rounds} historyTitle="Dernières manches"
  gameType="crash" isPlaying={scenario === 'running'} betLocked={scenario === 'queued' || autoRunning} currentWinAmount={payout} oncashout={() => onaction?.()}
  playLabel={primaryAction === 'bet' ? 'Jouer' : action} playDetail={actionDetail ?? undefined} playAction={primaryAction}
  playAriaLabel={primaryAction === 'bet' ? 'Jouer' : actionLabel} onplay={() => onaction?.()} {onmenu} />

<!-- AUTO : nombre de tours, encaissement auto (cible d'avia-djo), AVANCÉ (objectif de gain / limite de perte) et ACTIVER. -->
<CrashAutoModal bind:this={autoModal} bet={amount} onstart={(plan) => onautostart(plan, amount)} />
