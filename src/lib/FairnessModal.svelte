<script lang="ts">
  /*
   * Fenêtre PROVABLY FAIR, copie de démonstration de `ModalFairness` (web-sdk, components-ui-html) :
   * mêmes blocs, mêmes textes FR, même ordre. Dans le SDK, ces valeurs viennent du RGS (/fair/*) ;
   * ici, des seeds d'exemple qui réagissent aux boutons pour montrer le parcours :
   *   seeds actifs (hash, hash suivant, client seed modifiable, nonce) → « Changer de seed » révèle le seed
   *   → les derniers tours deviennent vérifiables, « Vérifier » affiche ✓.
   * Un jeu ne refait pas cette fenêtre : il passe `onfairness` au menu et le SDK ouvre `ModalFairness`.
   */
  import SdkPopup from './SdkPopup.svelte';

  type Round = { nonce: number; game: string; mode: string; simID: number; multiplier: number; seed: string | null; checked: boolean };

  const randomHex = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
  const sample = [
    { game: 'plinko', mode: 'bas', simID: 7, multiplier: 2.9 },
    { game: 'plinko', mode: 'bas', simID: 0, multiplier: 0 },
    { game: 'plinko', mode: 'bas', simID: 3, multiplier: 1.4 },
  ];

  let isOpen = $state(false);
  let serverSeed = randomHex();
  let pair = $state({ hash: randomHex(), next: randomHex(), clientSeed: '9fd89cf8d1ab2678', nonce: sample.length });
  let draft = $state('9fd89cf8d1ab2678');
  let revealed = $state<{ seed: string; hash: string; clientSeed: string; rounds: number } | null>(null);
  let history = $state<Round[]>(sample.map((r, i) => ({ ...r, nonce: sample.length - 1 - i, seed: null, checked: false })));
  let copied = $state('');

  const draftOk = $derived(/^[\x21-\x7e]{1,64}$/.test(draft));
  const draftChanged = $derived(draft !== pair.clientSeed);

  export function open() { isOpen = true; }
  export function close() { isOpen = false; }

  function copy(value: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    copied = value;
    setTimeout(() => (copied = ''), 1200);
  }
  // Rotation : le seed actif est révélé, le suivant devient actif, nonce remis à 0 (POST /fair/rotate ou /fair/client-seed).
  function rotate(clientSeed = pair.clientSeed) {
    revealed = { seed: serverSeed, hash: pair.hash, clientSeed: pair.clientSeed, rounds: pair.nonce };
    history = history.map((r) => (r.seed ? r : { ...r, seed: serverSeed }));
    serverSeed = randomHex();
    pair = { hash: pair.next, next: randomHex(), clientSeed, nonce: 0 };
    draft = clientSeed;
  }
  const multiplier = (m: number) => `×${m.toFixed(2).replace('.', ',')}`;
</script>

{#snippet hashRow(label: string, value: string)}
  <div class="field">
    <span class="label">{label}</span>
    <div class="value-row">
      <code class="value">{value}</code>
      <button type="button" class="copy" onclick={() => copy(value)}>{copied === value ? 'Copié' : 'Copier'}</button>
    </div>
  </div>
{/snippet}

{#if isOpen}
  <SdkPopup label="Provably fair" onclose={close}>
    <div class="fairness">
      <div class="title">Provably fair</div>
      <p class="intro">Chaque tour est tiré par HMAC-SHA256(server seed, client seed:nonce). Le hash du server seed est engagé avant que vous jouiez ; le seed lui-même est révélé quand vous changez de seed, ce qui vous permet de recalculer chaque tour à partir de la table de jeu publiée.</p>

      <section class="card">
        <h3>Seeds actifs</h3>
        {@render hashRow('Hash du server seed', pair.hash)}
        {@render hashRow('Hash du prochain server seed', pair.next)}
        <div class="field">
          <span class="label">Client seed</span>
          <div class="value-row">
            <input class="input" type="text" maxlength="64" spellcheck="false" autocomplete="off" aria-label="Client seed" aria-invalid={!draftOk} bind:value={draft} />
            <button type="button" class="action" disabled={!draftChanged || !draftOk} onclick={() => rotate(draft)}>Appliquer</button>
          </div>
          {#if !draftOk}<span class="hint error">De 1 à 64 caractères, sans espace ni accent.</span>{/if}
        </div>
        <div class="field inline">
          <span class="label">Nonce (prochain tour)</span>
          <code class="value num">{pair.nonce}</code>
        </div>
        <button type="button" class="action wide" onclick={() => rotate()}>Changer de seed</button>
        <span class="hint">Révèle le server seed actuel et démarre une nouvelle paire, nonce remis à 0. Impossible pendant un tour en cours.</span>
      </section>

      {#if revealed}
        <section class="card revealed">
          <h3>Seed révélé</h3>
          {@render hashRow('Server seed', revealed.seed)}
          {@render hashRow('Hash du server seed', revealed.hash)}
          <div class="field inline"><span class="label">Client seed</span><code class="value num">{revealed.clientSeed}</code></div>
          <div class="field inline"><span class="label">Tours joués</span><code class="value num">{revealed.rounds}</code></div>
        </section>
      {/if}

      <section class="card">
        <h3>Derniers tours</h3>
        <ul class="history">
          {#each history as round (round.nonce + (round.seed ?? ''))}
            <li class="round">
              <div class="round-head"><span>{round.game} · {round.mode}</span><span class="muted">#{round.nonce}</span><span class="muted">Réglé</span></div>
              <div class="round-foot">
                {#if !round.seed}
                  <span class="muted">Changez de seed pour révéler le server seed et vérifier ce tour.</span>
                {:else if !round.checked}
                  <button type="button" class="action small" onclick={() => (round.checked = true)}>Vérifier</button>
                {:else}
                  <span class="ok">✓ Vérifié · simID {round.simID} · {multiplier(round.multiplier)}</span>
                {/if}
              </div>
            </li>
          {/each}
        </ul>
      </section>
      <p class="sample">Maquette : seeds et tours d'exemple. En jeu, le SDK les lit sur le RGS.</p>
    </div>
  </SdkPopup>
{/if}

<style>
  .fairness { width: min(560px, calc(100vw - 2rem)); max-height: 82vh; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem; text-align: left; font-size: 0.8rem; letter-spacing: 0.02em; color: #fff; font-family: 'Montserrat', system-ui, sans-serif; }
  .title { text-align: center; font-weight: bold; letter-spacing: 0.1em; text-transform: uppercase; font-size: 1rem; }
  .intro { margin: 0; line-height: 1.4; opacity: 0.85; }
  .card { display: flex; flex-direction: column; gap: 0.6rem; padding: 0.75rem; border-radius: 8px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12); }
  .card.revealed { border-color: rgba(120, 220, 140, 0.5); }
  .card h3 { margin: 0; font-size: 0.85rem; text-transform: uppercase; }
  .field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
  .field.inline { flex-direction: row; justify-content: space-between; align-items: center; }
  .label { font-size: 0.7rem; text-transform: uppercase; opacity: 0.7; }
  .value-row { display: flex; gap: 0.5rem; align-items: center; min-width: 0; }
  .value { flex: 1; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.75rem; word-break: break-all; user-select: text; }
  .value.num { flex: 0 1 auto; text-align: right; }
  .input { flex: 1; min-width: 0; padding: 0.4rem 0.5rem; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.3); background: rgba(0, 0, 0, 0.35); color: #fff; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8rem; }
  .input[aria-invalid='true'] { border-color: #ff6b6b; }
  button { font: inherit; color: #fff; cursor: pointer; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.35); background: rgba(255, 255, 255, 0.1); padding: 0.4rem 0.7rem; white-space: nowrap; min-height: 0; }
  button:disabled { opacity: 0.4; cursor: default; }
  .copy { font-size: 0.65rem; padding: 0.25rem 0.5rem; }
  .action.wide { width: 100%; padding: 0.6rem; }
  .action.small { align-self: flex-start; font-size: 0.7rem; padding: 0.25rem 0.6rem; }
  .hint { font-size: 0.65rem; opacity: 0.7; }
  .hint.error { color: #ff6b6b; opacity: 1; }
  .history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.4rem; }
  .round { display: flex; flex-direction: column; gap: 0.3rem; padding: 0.5rem; border-radius: 6px; background: rgba(0, 0, 0, 0.25); }
  .round-head { display: flex; gap: 0.5rem; align-items: baseline; }
  .round-head span:first-child { flex: 1; }
  .muted { opacity: 0.6; }
  .ok { color: #78dc8c; }
  .sample { margin: 0; font-size: 0.65rem; opacity: 0.55; text-align: center; }
</style>
