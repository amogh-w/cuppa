# Security

Rules for programs that listen on a network and let a phone or another device act on a PC. Entries use `entry-template.md`, newest first.

## Never trust the client

- **Detail:** Validate and clamp every message; a bad value is dropped, not repaired into something else. Clients refer to apps, icons and windows only by server-issued ids, never paths. Accept only `http` and `https` URLs; whitelist hotkeys, clipboard text patterns and character sets; clamp move, scroll and text sizes. Window titles and app names are untrusted: render with `textContent`, never `innerHTML`.
- **Use it when:** adding any message, route or setting.

## One guard in front of every route

- **Found by:** designing against DNS rebinding and cross-site requests
- **Detail:** A middleware checks `Host` (IP, `localhost`, the PC's name or `.local`) and, for any request with an `Origin`, that it matches the served page. Everything except the page, manifest, icons and pairing routes needs a paired phone. Keep new routes behind it; a test starts the real server and extends to each new route.

## Pairing without secrets in URLs

- **Detail:** One offer carries a typed 6-digit code, a QR and a link, valid a few minutes and once; a global lockout follows 5 wrong guesses. A phone that proves the offer gets a 256-bit random key in an HttpOnly SameSite=Strict cookie, so no secret stays in a URL (screenshots and history are safe, and socket and image routes are covered automatically). Store only SHA-256 hashes. Open sockets re-check their key every couple of seconds so a removed phone is cut off at once. Loopback is trusted, so tests use a pairing instance without that exemption. A first design that put a token in the URL was removed as not good enough. Never log a key or pairing secret.

## Admin page: loopback only

- **Detail:** Answer only loopback peers with a loopback `Host`, and require a custom header plus a matching `Origin` on every change. Do not widen it.

## A server that fetches URLs from the network must be SSRF-safe

- **Detail:** Allow only http and https, resolve the host and reject loopback, private, link-local and metadata ranges (re-check after every redirect), cap size and time, accept only `image/*` for an image proxy, prefer a host allowlist, require pairing. Never proxy URLs that carry credentials.
- **Use it when:** a page needs images or data from hosts you do not control.

## Elevated helpers are opt-in and tightly scoped

- **Detail:** A SYSTEM helper for UAC prompts or the lock screen should be off by default, its pipe limited to SYSTEM and the signed-in user and closed to remote clients, and its service binary installed where a normal program cannot replace it. Document the risk (a paired phone can click through a UAC prompt). Never install, start or remove it on the user's machine while testing; test with ping or zero-movement frames.

## LAN servers without authentication

- **Detail:** Acceptable only when documented, scoped by a firewall rule to private networks, and never port-forwarded. Plain HTTP on a LAN exposes input to sniffers; pairing keeps strangers out but does not hide traffic (TLS with a fingerprint shown at pairing is the hardening step).

## Logs and fixtures

- **Detail:** A log holds events only: never keys, pairing secrets, stream links or private data. Every `unsafe` block gets a `// SAFETY:` comment. Tests and screenshots use fictional names, hosts and window titles.
