// Service worker du jeu, à la place de celui de Godot (index.service.worker.js). Il ne sert qu'à ajouter les en-têtes d'isolation, que
// l'hébergement ne donne pas. Celui de Godot gardait les fichiers en cache : après une mise à jour, nouvelle page et ancien jeu se mélangeaient.
// Ici, rien n'est gardé : le navigateur redemande si le fichier a changé (sinon il reprend le sien, sans le retélécharger).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
	for (const nom of await caches.keys()) if (nom.startsWith('Cable Manager-sw-cache-')) await caches.delete(nom);
	await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
	const q = e.request;
	if (q.method !== 'GET' || new URL(q.url).origin !== self.location.origin) return;
	e.respondWith((async () => {
		const r = await fetch(q.mode === 'navigate' ? q.url : q, {cache: 'no-cache'});
		const h = new Headers(r.headers);
		h.set('Cross-Origin-Embedder-Policy', 'require-corp');
		h.set('Cross-Origin-Opener-Policy', 'same-origin');
		return new Response(r.body, {status: r.status, statusText: r.statusText, headers: h});
	})());
});
