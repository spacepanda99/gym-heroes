// No cached account pages or workout data on shared devices.
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || new URL(event.request.url).pathname !== '/') return
  event.respondWith(fetch(event.request,{cache:'no-store'}).catch(() => new Response(
    '<meta name="viewport" content="width=device-width"><body style="background:#081832;color:white;font:18px system-ui;padding:10%"><h1>Gym Heroes</h1><p>Reconnect to load your squad and sync your workout.</p><a style="color:cyan" href="">Try again</a>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )))
})
