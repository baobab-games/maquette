<script lang="ts">
  import { formatDecimal } from '../game/format';

  let { variant, onmenu, onprimary, oncontinue, payout, enabled }: {
    variant: 'duo' | 'de' | 'pile';
    onmenu: () => void;
    onprimary: () => void;
    oncontinue?: () => void;
    payout: number;
    enabled: boolean;
  } = $props();
  const amount = $derived(formatDecimal(payout));
</script>

<section aria-label="Commandes de la manche" class={variant}>
  <button class="menu" aria-label="Menu" onclick={onmenu}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
  </button>
  <button class="cash" onclick={onprimary} disabled={!enabled}>
    <span>Encaisser</span>
    <strong class:long={amount.length > 7}>{amount} <small>FCFA</small></strong>
  </button>
  <button class="random" onclick={oncontinue} aria-label="Révéler une case au hasard">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {#if variant === 'de'}
        <g transform="rotate(12 12 12)">
          <rect x="3" y="3" width="18" height="18" rx="4"/>
          <path stroke-width="3" d="M8 8h0m4 4h0m4 4h0M8 16h0m8 -8h0"/>
        </g>
      {:else}
        <path d="M2 6h3c6 0 7 12 14 12h3m-4-4 4 4-4 4M2 18h3q2 0 4-3m6-7q2-2 4-2h3m-4-4 4 4-4 4"/>
      {/if}
    </svg>
    <span>Au hasard</span>
  </button>
</section>

<style>
  section {
    width:min(100%,560px); margin:0 auto 6px; container-type:inline-size;
    display:grid; grid-template-columns:clamp(44px,13vw,60px) 1.3fr 1fr;
    align-items:center; gap:clamp(6px,1vw,12px);
  }
  button {
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    padding:0; gap:4px; min-width:0; height:clamp(58px,17cqw,76px);
    font:800 clamp(12px,3.8cqw,18px)/1.1 Arial,sans-serif;
    border-radius:16px; background:linear-gradient(#392b53,#1a132f);
    border:1px solid #8470a5; color:white; box-shadow:inset 0 2px #ffffff28,0 4px #100920,0 7px 12px #10082366;
    transition:transform .12s,filter .12s;
  }
  button:hover:enabled {filter:brightness(1.13)}
  button:active:enabled {transform:translateY(3px)}
  svg {width:clamp(20px,6cqw,28px); fill:none; stroke:currentColor; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round}
  .cash {
    color:#422002; background:linear-gradient(#fff19c,#ffcd41 45%,#ffa918);
    border-color:#ffe889; box-shadow:inset 0 2px #fff9,0 4px #ad5004,0 6px 14px #15081288;
  }
  .cash span {font-size:.8em; text-transform:uppercase; letter-spacing:.08em}
  strong {font-size:1.45em; font-weight:900; white-space:nowrap; font-variant-numeric:tabular-nums}
  strong.long {font-size:min(1.06em,3.8cqw)}
  small {font-size:.6em}
  .duo .random {background:linear-gradient(#a466ff,#6831c7); border-color:#d2aaff; box-shadow:inset 0 2px #ffffff4d,0 4px #401877}
  .de {
    padding:7px; background:#161028eb; border:1px solid #80629f; border-radius:50px;
    grid-template-columns:clamp(44px,13vw,56px) 1fr clamp(74px,22vw,96px);
  }
  .de button {border-radius:50px; box-shadow:none}
  .de .menu {height:auto; aspect-ratio:1}
  .de .cash {background:#ffc0400a; color:#ffdc76; border-color:#d49b47}
  .de .random {
    height:auto; aspect-ratio:1; font-size:clamp(11px,3.2cqw,14px);
    color:#07362f; border-color:#cbffef; background:linear-gradient(#9fffd6,#25d7ac);
    box-shadow:inset 0 -4px #108568,0 0 20px #37eab136;
  }
  .de .random svg {width:clamp(27px,8cqw,36px)}
  .pile {grid-template-columns:clamp(44px,13vw,56px) 1fr; gap:7px}
  .pile button {height:clamp(44px,12cqw,54px); flex-direction:row; gap:10px; border-radius:12px}
  .pile .cash {grid-column:1/-1; grid-row:1; height:clamp(50px,14cqw,62px)}
  .pile .cash span {font-size:.95em}
  .pile .random {background:#211738e6; border-color:#a58dbd}
  .cash:disabled {background:#30283d; color:#c2b9cd; border-color:#655677; box-shadow:none; opacity:1}
  @media(max-height:480px){
    section {margin-bottom:0}
    .pile {grid-template-columns:48px 1.4fr 1fr}
    .pile .cash {grid-area:auto; height:50px; font-size:15px; flex-direction:column; gap:1px}
    .pile button {height:50px}
    .de {padding:3px;grid-template-columns:48px 1fr 70px}
    .de .random svg {width:24px}
  }
</style>
