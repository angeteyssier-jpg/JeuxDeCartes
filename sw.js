// Jeux de cartes : le « service worker » qui permet d'installer le jeu comme une appli
// et d'y jouer sans connexion. Il va toujours chercher la dernière version en ligne ;
// s'il n'y a pas de réseau, il sert la dernière version gardée en mémoire.
const CACHE = 'jeuxdecartes-v1';
const FILES = ['./jeuxdecartes.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
    self.skipWaiting();
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
    self.clients.claim();
});

self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    e.respondWith(
        fetch(req)
            .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
            .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./jeuxdecartes.html')))
    );
});
