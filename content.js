(function () {
  'use strict';

  let timer = null;

  // ── Overlay ────────────────────────────────────────────────────────────────
  let overlay = null;
  function log(text, type = '') {
    console.log('[Sniper]', text);
    try { chrome.runtime.sendMessage({ log: text, type }); } catch (e) {}
    if (!overlay) {
      overlay = document.createElement('div');
      Object.assign(overlay.style, {
        position:'fixed', bottom:'14px', right:'14px', zIndex:'2147483647',
        background:'#0f0f11ee', color:'#e8e6f0', fontFamily:'monospace',
        fontSize:'12px', padding:'9px 13px', borderRadius:'8px',
        border:'1px solid #2e2b3a', maxWidth:'300px', lineHeight:'1.5',
        pointerEvents:'none',
      });
      document.body.appendChild(overlay);
    }
    const c = { ok:'#4ade80', err:'#f87171', live:'#facc15', '':'#94a3b8' };
    overlay.innerHTML =
      `<span style="color:#a78bfa;font-weight:bold">⚡ Sniper</span>  ` +
      `<span style="color:${c[type]||c['']}">${text}</span>`;
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ── Botón +1 ───────────────────────────────────────────────────────────────
  function getPlusBtn() {
    return document.querySelector('[data-testid*="increment"]');
  }

  function isEnabled() {
    const el = getPlusBtn();
    return el && el.getAttribute('data-disabled') === 'false';
  }

  async function clickPlus() {
    // Marcar fired=true ANTES del click para que si la página recarga no vuelva a disparar
    await new Promise(resolve => chrome.storage.local.set({ fired: true }, resolve));
    const el = getPlusBtn();
    el.scrollIntoView({ behavior:'instant', block:'center' });
    await sleep(30);
    el.click();
    log('✔ +1 pulsado', 'ok');
    await sleep(600);
    await clickContinue();
  }

  async function clickContinue(retries = 20, delayMs = 300) {
    const SELS = [
      '[data-testid="checkout-btn"]',
      'button[type="submit"]',
      'button[class*="checkout" i]',
      'button[class*="continue" i]',
      'button[class*="proceed" i]',
      'a[class*="checkout" i]',
    ];
    for (let i = 1; i <= retries; i++) {
      // Buscar siempre primero por data-testid exacto — ignorar width (puede ser 0 en Svelte)
      const exact = document.querySelector('[data-testid="checkout-btn"]');
      if (exact) {
        const disabled = exact.disabled || exact.getAttribute('aria-disabled') === 'true' || exact.getAttribute('data-loading') === 'true';
        if (!disabled) {
          exact.scrollIntoView({ behavior:'instant', block:'center' });
          await sleep(50);
          exact.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          log('✔ Continue OK', 'ok');
          return;
        }
        log(`… Continue deshabilitado — intento ${i}/${retries}`, 'live');
        await sleep(delayMs);
        continue;
      }
      log(`… Continue no encontrado — intento ${i}/${retries}`, 'live');
      await sleep(delayMs);
    }
    log('✘ Continue no encontrado', 'err');
  }

  // ── Bucle de recarga ───────────────────────────────────────────────────────
  function reloadLoop() {
    if (isEnabled()) {
      log('🚀 ¡Disponible! Disparando…', 'live');
      clickPlus(); // fired=true se guarda dentro antes del click
    } else {
      log('No disponible, recargando…', 'live');
      setTimeout(() => location.reload(), 800);
    }
  }

  // ── Timer / countdown ──────────────────────────────────────────────────────
  function startTimer(timeStr) {
    if (timer) clearInterval(timer);

    const [h, m, s] = timeStr.split(':').map(Number);

    function getTarget() {
      const t = new Date();
      t.setHours(h, m, s, 0);
      return t;
    }

    // Ya pasó la hora → bucle de recarga
    if (getTarget() - new Date() <= 0) {
      reloadLoop();
      return;
    }

    log(`Armado → disparo a las ${timeStr}`, 'live');

    timer = setInterval(() => {
      const diff = getTarget() - new Date();
      if (diff > 0) {
        const mm = Math.floor(diff / 60000);
        const ss = Math.floor((diff % 60000) / 1000);
        log(`T-${mm}m ${ss}s`, 'live');
        return;
      }
      clearInterval(timer);
      log('⏱ ¡Hora! Recargando…', 'live');
      setTimeout(() => location.reload(), 50);
    }, 1000);
  }

  // ── Mensajes desde popup ───────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'arm') {
      // Resetear fired al armar
      chrome.storage.local.set({ fired: false }, () => {
        startTimer(msg.time);
      });
      sendResponse({ ok: true });
    }
    if (msg.action === 'disarm') {
      if (timer) clearInterval(timer);
      chrome.storage.local.set({ armed: false, fired: false });
      if (overlay) { overlay.remove(); overlay = null; }
    }
  });

  // Al cargar la página: retomar solo si armado Y no disparado aún
  chrome.storage.local.get(['armed', 'fired', 'time'], d => {
    if (d.armed && d.time && !d.fired) {
      startTimer(d.time);
    }
    // Si fired=true significa que ya se disparó — no hacer nada más
  });

})();
