<script lang="ts">
  import { onMount } from 'svelte';

  let { initial, minimum, ceiling, currency, precision, options, nextBet, onconfirm, oncancel }: {
    initial: number;
    minimum: number;
    ceiling: number;
    currency: string;
    precision: number;
    options: readonly number[];
    nextBet: (direction: 1 | -1, from: number) => number | undefined;
    onconfirm: (value: number) => void;
    oncancel: () => void;
  } = $props();

  let dialog: HTMLDialogElement;
  let input: HTMLInputElement;
  const format = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: precision });
  const editable = (value: number) => String(value).replace('.', ',');
  // Seul le formulaire connaît le brouillon. Une fermeture sans confirmation ne change rien au jeu.
  let draft = $state(editable(initial));
  const amount = $derived.by(() => {
    const value = draft.trim().replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(value) || (value.split('.')[1]?.length ?? 0) > precision) return;
    return Number(value);
  });
  const valid = $derived(amount !== undefined && amount >= minimum && amount <= ceiling);
  const hint = $derived.by(() => {
    if (ceiling < minimum) return `Solde insuffisant · Minimum ${format(minimum)} ${currency}`;
    if (draft && amount === undefined) return precision ? `${precision} décimales maximum` : 'Entrez un montant entier';
    if (amount !== undefined && amount > ceiling) return `Mise maximale de ${format(ceiling)} ${currency}`;
    if (amount !== undefined && amount < minimum) return `Mise minimale de ${format(minimum)} ${currency}`;
    return `Min. ${format(minimum)}  ·  Max. ${format(ceiling)} ${currency}`;
  });
  const error = $derived(!valid && (ceiling < minimum || !!draft));
  const presets = $derived(options.filter(value => value >= minimum && value < ceiling));
  const previous = $derived(nextBet(-1, amount ?? initial));
  const next = $derived(nextBet(1, amount ?? initial));
  const keys = $derived(['1', '2', '3', '4', '5', '6', '7', '8', '9', precision ? ',' : 'C', '0', 'backspace']);

  onMount(() => {
    dialog.showModal();
    input.focus({ preventScroll: true });
    input.select();
    return () => dialog.close();
  });

  function pick(value?: number) {
    if (value === undefined) return;
    draft = input.value = editable(value);
    input.focus({ preventScroll: true });
    input.select();
  }

  // Les touches à l'écran utilisent le curseur et la sélection du vrai champ de saisie.
  function press(key: string) {
    const start = input.selectionStart ?? draft.length;
    const end = input.selectionEnd ?? start;
    if (key === 'backspace') {
      input.setRangeText('', start === end ? Math.max(0, start - 1) : start, end, 'end');
    } else if (key === 'C') {
      input.value = '';
    } else {
      input.setRangeText(key === ',' && start === 0 ? '0,' : key, start, end, 'end');
    }
    draft = input.value;
    input.focus({ preventScroll: true });
  }

  function keyboard(event: KeyboardEvent) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      pick(event.key === 'ArrowUp' ? next : previous);
    }
  }

  function confirm(event: SubmitEvent) {
    event.preventDefault();
    if (!valid || amount === undefined) return;
    dialog.close();
    onconfirm(amount);
  }

  function cancel() {
    dialog.close();
    oncancel();
  }
</script>

<!-- Le dialogue natif isole le jeu au clavier et gère Échap et le retour du focus. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dialog} aria-label="Choisir la mise" oncancel={cancel}
  onclick={event => { if (event.target === dialog) cancel(); }}>
  <form onsubmit={confirm}>
    <header>
      <svg class="token" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="19.5" r="16" fill="#754311" />
        <circle cx="18" cy="17" r="15.5" fill="#ffb434" stroke="#ffe199" />
        <circle cx="18" cy="17" r="13.5" fill="none" stroke="#fff1ba" stroke-width="3.5" stroke-dasharray="5.3 5.3" transform="rotate(-11 18 17)" />
        <circle cx="18" cy="17" r="10.5" fill="#c56b16" stroke="#8f4d0c" />
        <path d="M18 9.5 24 17l-6 7.5L12 17z" fill="#ffdf73" />
        <path d="M18 9.5 24 17H12z" fill="#fff3b7" />
      </svg>
      <h2>Choisir la mise</h2>
      <button class="close" type="button" aria-label="Fermer le choix de mise" onclick={cancel}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>
    </header>

    <div class="entry">
      <div class="stepper">
        <button type="button" aria-label="Mise précédente" disabled={previous === undefined} onclick={() => pick(previous)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <label class:error>
          <input bind:this={input} bind:value={draft} type="text" inputmode="none" autocomplete="off" spellcheck="false"
            placeholder="0" aria-label="Montant de la mise" aria-describedby="bet-hint" aria-invalid={error}
            style:width={Math.max(1, draft.length) + 'ch'} class:long={draft.length > 5}
            onkeydown={keyboard} />
          <span>{currency}</span>
        </label>
        <button type="button" aria-label="Mise suivante" disabled={next === undefined} onclick={() => pick(next)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
        </button>
      </div>
      <p class:error id="bet-hint" aria-live="polite">{hint}</p>
    </div>

    <div class="presets" role="group" aria-label="Montants de mise">
      {#each presets as value}
        <button type="button" aria-label="{format(value)} {currency}" aria-pressed={amount === value}
          onclick={() => pick(value)}>{format(value)}</button>
      {/each}
      {#if ceiling >= minimum}
        <button type="button" class="maximum" aria-pressed={amount === ceiling} aria-label="Maximum {format(ceiling)} {currency}"
          onclick={() => pick(ceiling)}><span>Max</span> {format(ceiling)}</button>
      {/if}
    </div>

    <div class="pad" role="group" aria-label="Pavé numérique">
      {#each keys as key}
        <button type="button" class:utility={key === 'C' || key === 'backspace'}
          aria-label={key === 'C' ? 'Tout effacer' : key === 'backspace' ? 'Effacer un chiffre' : key}
          onclick={() => press(key)}>
          {#if key === 'backspace'}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 12 6-7h12q2 0 2 2v10q0 2-2 2H8zM11 9l6 6m0-6-6 6" /></svg>
          {:else}{key}{/if}
        </button>
      {/each}
    </div>

    <button class="confirm" type="submit" disabled={!valid}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
      Confirmer
    </button>
  </form>
</dialog>

<style>
  dialog {
    --gap: clamp(12px, 2dvh, 18px);
    --key: clamp(44px, 7dvh, 56px);
    --cyan: #66f4ff;
    --danger: #ffaba2;
    width: min(406px, calc(100vw - 24px));
    max-width: none;
    max-height: calc(100dvh - 16px);
    margin: auto;
    padding: 0;
    border: 0;
    border-radius: 24px;
    background: #161229;
    color: #fff;
    box-shadow: 0 22px 76px #040212b3;
    font: 650 16px/1.2 system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
    letter-spacing: normal;
    text-align: center;
    touch-action: manipulation;
    overscroll-behavior: contain;
  }
  dialog[open] { animation: appear .16s ease-out; }
  dialog::backdrop { background: rgb(5 3 16 / 66%); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); }
  @keyframes appear { from { opacity: 0; transform: translateY(12px); } }
  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'title' 'entry' 'presets' 'pad' 'confirm';
    gap: var(--gap);
    padding: 16px 22px 22px;
    border: 1.5px solid #594784;
    border-radius: inherit;
    background: linear-gradient(165deg, #2d254d, #1b1534 45%, #110e24);
    box-shadow: inset 0 1.5px 0 #00f2fe;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: 44px;
    padding: 0;
    color: inherit;
    font: inherit;
    background: linear-gradient(#3a325b, #2c254c);
    border: 1px solid #504476;
    border-radius: 13px;
    box-shadow: inset 0 1px 0 #ffffff0f, 0 2px 0 #09071977;
    transition: filter .12s, transform .1s, background-color .12s;
    user-select: none;
    touch-action: manipulation;
  }
  button:disabled { opacity: .38; }
  button:focus-visible { outline: 2px solid var(--cyan); outline-offset: 2px; }
  button:enabled:active { transform: scale(.96); filter: brightness(1.3); }
  @media (hover: hover) { button:enabled:hover { filter: brightness(1.18); } }
  button svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
  header { grid-area: title; display: flex; align-items: center; gap: 10px; }
  .token { width: 34px; height: 34px; filter: drop-shadow(0 2px 3px #0005); }
  h2 { margin: 0; font: 780 22px/1.2 system-ui, -apple-system, sans-serif; letter-spacing: -.5px; }
  .close { margin-left: auto; width: 44px; border-radius: 50%; color: #e2dcf6; background: #ffffff0a; border-color: #ffffff1a; box-shadow: none; }

  .entry { grid-area: entry; }
  .stepper { display: flex; align-items: stretch; gap: 9px; }
  .stepper button { width: clamp(44px, 13vw, 56px); }
  .stepper label {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-width: 0;
    min-height: calc(var(--key) + 8px);
    padding: 0 10px;
    border: 1.5px solid #74629c;
    border-radius: 14px;
    background: #100d23;
    box-shadow: inset 0 3px 6px #0007;
    color: #c1b6dc;
    font-size: 15px;
    cursor: text;
  }
  .stepper label:focus-within { border-color: var(--cyan); box-shadow: inset 0 3px 6px #0007, 0 0 0 3px #00f2fe16; }
  .stepper label.error { border-color: var(--danger); box-shadow: none; }
  .stepper input:focus { outline: none; }
  input {
    min-width: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: #fff;
    caret-color: var(--cyan);
    font: 800 clamp(28px, 8.5vw, 34px)/1.2 system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
    text-align: center;
    user-select: text;
    -webkit-user-select: text;
  }
  input.long { font-size: 22px; }
  input::selection { color: white; background: #28536e; }
  #bet-hint { margin: 9px 0 0; color: #ccc2e3; font-size: 14px; font-weight: 550; white-space: pre-wrap; }
  #bet-hint.error { color: var(--danger); }

  .presets { grid-area: presets; display: flex; flex-wrap: wrap; gap: 8px; }
  .presets button { flex: 1 1 21%; background: #211a3a; color: #e1d7fc; border-color: #55447c; box-shadow: none; border-radius: 22px; }
  .presets .maximum { flex-basis: 45%; gap: 7px; }
  .maximum span { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
  .presets button[aria-pressed='true'] { background: #16384e; border-color: var(--cyan); color: var(--cyan); }

  .pad { grid-area: pad; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .pad button { min-height: var(--key); font-size: 23px; font-weight: 700; }
  .pad button.utility { font-size: 20px; font-weight: 650; color: #d3c7f5; border-color: #3e345e; background: #251e40; }
  .utility svg { width: 26px; height: 26px; stroke-width: 1.8; }
  .confirm {
    grid-area: confirm;
    min-height: max(48px, var(--key));
    gap: 8px;
    border-color: #81f4b0;
    color: #082718;
    background: linear-gradient(#61ef9e, #2dcc75);
    box-shadow: inset 0 2px 0 #ffffff45, 0 3px 0 #0e7845, 0 5px 18px #17dd6926;
    font-size: 18px;
    font-weight: 800;
  }
  .confirm svg { stroke-width: 3; }
  .confirm:disabled { background: #403758; color: #b7adcc; border-color: #504565; opacity: 1; box-shadow: none; }

  @media (max-width: 520px) and (orientation: portrait) {
    dialog { width: 100%; margin: auto 0 0; max-height: 100dvh; border-radius: 24px 24px 0 0; }
    form { padding-inline: clamp(12px, 4vw, 20px); padding-bottom: max(22px, env(safe-area-inset-bottom)); }
  }
  @media (min-width: 480px) and (max-height: 650px) and (orientation: landscape) {
    dialog { width: min(690px, 97vw); --gap: 12px; --key: clamp(44px, 12dvh, 56px); }
    form {
      grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
      grid-template-areas: 'title title' 'entry pad' 'presets pad' 'confirm pad';
      column-gap: 22px;
      padding: 10px 18px 18px;
    }
  }
  @media (min-width: 480px) and (max-width: 599px) and (orientation: landscape) {
    form { column-gap: 12px; }
    .stepper label { padding-inline: 4px; gap: 5px; font-size: 13px; }
    input { font-size: 24px; }
    #bet-hint { font-size: 12px; }
  }
  @media (max-height: 585px) {
    dialog { --gap: 8px; --key: 44px; }
    form { padding: 8px 12px max(14px, env(safe-area-inset-bottom)); }
    .pad, .presets, .stepper { gap: 6px; }
    .presets button { min-height: 40px; }
    .stepper button { width: 44px; }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] { animation: none; }
    button { transition: none; }
    button:enabled:active { transform: none; }
  }
</style>
