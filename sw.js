// Sempre a página mais nova. Sem internet, a última que abriu.
const PAGINA = 'pagina';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const guardadas = await caches.open(PAGINA);
    // O endereço de volta do login traz um código: a página é a mesma e fica guardada sem ele.
    const endereco = self.registration.scope;
    try {
      const nova = await fetch(endereco, { cache: 'no-cache', signal: AbortSignal.timeout(15_000) });
      if (nova.ok) await guardadas.put(endereco, nova.clone());
      return nova.ok ? nova : (await guardadas.match(endereco)) ?? nova;
    } catch (semInternet) {
      const antiga = await guardadas.match(endereco);
      if (antiga) return antiga;
      throw semInternet;
    }
  })());
});
