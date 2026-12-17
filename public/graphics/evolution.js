'use strict';
(() => {
  const hosts = [...document.querySelectorAll('[data-cinematic-host]')];
  if (!hosts.length) return;
  const storageKey = 'ad-astra-graphics-scene-v1';
  function readSavedScene() {
    try { return sessionStorage.getItem(storageKey); } catch { return null; }
  }
  function activate(host, scene) {
    host.style.setProperty('--evolution-art', 'url("' + scene.asset + '")');
    host.dataset.evolutionScene = scene.id;
    host.dataset.evolutionVersion = '1';
    host.dataset.cinematicScene = String(scene.index);
    host.querySelectorAll('[data-cinematic-layer]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.cinematicLayer) === scene.index));
    });
  }
  fetch('/graphics/evolution-manifest.json', {cache:'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('manifest unavailable');
      return response.json();
    })
    .then(manifest => {
      if (manifest.version !== 1 || !Array.isArray(manifest.scenes)) return;
      const scenes = manifest.scenes.filter(scene =>
        Number.isInteger(scene.index) && scene.index >= 0 && scene.index < 3 &&
        /^\/assets\/[a-z0-9-]+\.(?:png|jpg|webp)$/.test(scene.asset) &&
        scene.status === 'public-review'
      );
      if (scenes.length !== 3) return;
      for (const host of hosts) {
        const saved = readSavedScene();
        const current = scenes.find(scene => scene.id === saved);
        const initial = scenes.find(scene => scene.index === Number(host.dataset.cinematicScene));
        const selected = current || initial || scenes[0];
        activate(host, selected);
        host.addEventListener('ad-astra:scene-change', event => {
          const next = scenes.find(scene => scene.index === event.detail.index);
          if (!next) return;
          activate(host, next);
          try { sessionStorage.setItem(storageKey, next.id); } catch {}
        });
      }
    })
    .catch(() => {});
})();