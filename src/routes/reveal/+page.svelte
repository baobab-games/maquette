<script lang="ts">
  const options = [
    { id:'duo', title:'Duo', description:'Deux actions côte à côte, le montant sous le verbe.' },
    { id:'de', title:'Dé', description:'Le dé reprend la forme ronde du bouton Jouer.' },
    { id:'pile', title:'Deux lignes', description:'Le gain sur toute la largeur, le hasard en dessous.' },
    { id:'original', title:'Ancien', description:'La flèche verte au centre du bouton en portrait.' }
  ];
  let selected = $state(-1);
  let reset = $state(0);
  let scenario = $state('playing');
</script>

<svelte:head><title>Révélation · Comparatif des commandes</title></svelte:head>
<main>
  <header>
    <div><small>RÉVÉLATION</small><h1>Actions en jeu</h1></div>
    <nav aria-label="Maquettes">
      <button aria-pressed={selected === -1} onclick={() => selected = -1}>Comparer</button>
      {#each options as option, i}
        <button aria-pressed={selected === i} onclick={() => selected = i}>{option.title}</button>
      {/each}
    </nav>
    <div class="tools">
      <select aria-label="Moment de la manche" bind:value={scenario}>
        <option value="playing">Après une case</option>
        <option value="ready">Avant de jouer</option>
      </select>
      <button onclick={() => reset++}>↺ Réinitialiser</button>
    </div>
  </header>
  <div class="frames" class:solo={selected !== -1}>
    {#each options as option, i}
      {#if selected === i || (selected === -1 && i < 3)}
        <article>
          <div class="caption"><h2><b>{'ABC·'[i]}</b> {option.title}</h2>
            <a href="/scene/revelation?scenario={scenario}&actions={option.id}" target="_blank" rel="noreferrer">Écran seul ↗</a>
          </div>
          {#key reset}
            <iframe title={option.title} src="/scene/revelation?scenario={scenario}&actions={option.id}"></iframe>
          {/key}
          <p>{option.description}</p>
        </article>
      {/if}
    {/each}
  </div>
</main>

<style>
  main {min-height:100dvh;background:#100e18;color:#faf8ff;padding:18px clamp(10px,2.4vw,48px)}
  header,.frames {max-width:1280px;margin:auto}
  header,.tools,nav,.caption,h2 {display:flex;align-items:center;gap:8px}
  header,.caption {justify-content:space-between}
  header {flex-wrap:wrap;border-bottom:1px solid #342e44;padding-bottom:16px}
  small,b {color:#bda4ff;letter-spacing:.16em;font-size:11px;font-weight:bold}
  h1 {font-size:23px;margin:3px 0 0;letter-spacing:-.03em}
  nav {padding:4px;border-radius:12px;background:#231f30;gap:2px;flex-wrap:wrap}
  button,select {font-size:13px;border:1px solid #453d56;background:#1a1725;min-height:36px;padding:8px 11px}
  nav button {border:none;background:none;color:#c3bcd2}
  button:hover,select:hover {background:#39314b}
  button[aria-pressed=true] {background:#d6c6ff;color:#211738;font-weight:bold}
  .frames {display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
  article {min-width:0}
  .solo {grid-template-columns:1fr}
  h2 {font-size:17px;margin:0}
  b {background:#302545;border-radius:7px;padding:6px 8px;letter-spacing:0}
  .caption {padding:15px 0 10px}
  a,p {color:#bfb6d0;font-size:13px;text-decoration:none}
  a:hover {color:white;text-decoration:underline}
  iframe {display:block;width:100%;height:clamp(550px,calc(100dvh - 200px),850px);border:1px solid #463856;border-radius:18px}
  p {line-height:1.45;margin:10px 0}
  @media(max-width:1020px) {
    .frames:not(.solo) {grid-template-columns:1fr;max-width:410px}
    header {gap:12px}
    nav button {padding:7px;font-size:12px}
    iframe {height:clamp(580px,78dvh,820px)}
  }
</style>
