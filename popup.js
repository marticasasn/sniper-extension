const $ = id => document.getElementById(id);

// Cargar hora guardada
chrome.storage.local.get(['time', 'armed'], d => {
  if (d.time)  $('time').value = d.time;
  if (d.armed) setArmedUI(true);
});

$('time').addEventListener('input', () => {
  chrome.storage.local.set({ time: $('time').value });
});

$('btn-arm').addEventListener('click', () => {
  chrome.storage.local.get('armed', d => {
    if (d.armed) {
      chrome.storage.local.set({ armed: false });
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'disarm' }).catch(() => {});
      });
      setArmedUI(false);
      addLog('Desarmado', '');
      return;
    }

    const time = $('time').value;
    if (!time) { addLog('Pon una hora', 'err'); return; }

    chrome.storage.local.set({ time, armed: true });

    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (!tabs[0]) { addLog('No hay pestaña activa', 'err'); return; }
      chrome.tabs.sendMessage(tabs[0].id, { action: 'arm', time }, res => {
        if (chrome.runtime.lastError) {
          addLog('Error: recarga la página del evento primero', 'err');
          chrome.storage.local.set({ armed: false });
          return;
        }
        setArmedUI(true);
        addLog(`Armado → disparo a las ${time}`, 'live');
      });
    });
  });
});

// Recibir logs desde content.js
chrome.runtime.onMessage.addListener(msg => {
  if (msg.log) addLog(msg.log, msg.type || '');
});

function setArmedUI(armed) {
  $('btn-arm').textContent = armed ? 'Desarmar' : 'Armar';
  $('btn-arm').classList.toggle('armed', armed);
}

function addLog(text, type) {
  const panel = $('log-panel');
  const t = new Date().toLocaleTimeString('es-ES', { hour12: false });
  const div = document.createElement('div');
  div.className = 'll ' + (type || '');
  div.innerHTML = `<span class="lt">${t}</span>${text}`;
  panel.appendChild(div);
  while (panel.children.length > 60) panel.removeChild(panel.firstChild);
  panel.scrollTop = panel.scrollHeight;
}
