# Abu Dhabi apartment websites

One-page, agent-led enquiry site for one area. The first is Reem Island. Next.js (App Router), TypeScript and Tailwind CSS.

## Run it

Needs Node 22.1 or later.

```
npm install
npm run dev        # http://localhost:3000
npm test           # builds a separate copy and runs the launch tests (uses Microsoft Edge)
npm run lint
npm run typecheck
```

To test with another browser, set `BROWSER_CHANNEL=chrome`.

`npm run dev` does not run PHP, so the form shows an error when sent. `npm test` runs the real form with PHP (set `PHP_BIN` if PHP is not at `C:/php/php.exe`).

## Where things are

| What | Where |
| --- | --- |
| All copy, contacts, colours, images, buildings and guide | `content/reem-island.json` |
| Rules the content must meet | `src/lib/schema.ts` |
| Enquiry form | `src/components/EnquiryForm.tsx` |
| Enquiry handler: validation, reCAPTCHA and email | `public/contact.php` |
| Analytics events | `src/lib/analytics.ts` |
| Facts, images and inputs to approve | `LAUNCH.md` |

## Edit content

Change `content/reem-island.json`, then rebuild and redeploy.

Add images to `public/images` with these names. A slot stays a plain block until its file exists, and the `src` and `alt` can be changed in the content file.

| File | Where it shows | Suggested size |
| --- | --- | --- |
| `hero.avif` | Beside the form | 1800 x 1600 |
| `sun-tower.avif` | Sun Tower card | 1200 x 675 |
| `sky-tower.avif` | Sky Tower card | 1200 x 675 |
| `the-gate-tower-1.avif` | The Gate Tower 1 card | 1200 x 800 |
| `the-bridges.avif` | The Bridges card | 1200 x 800 |
| `yasmina-residence.avif` | Yasmina Residence card | 1200 x 800 |
| `mangrove-place.avif` | Mangrove Place card | 1200 x 800 |
| `marina-heights-2.avif` | Marina Heights 2 card | 1200 x 800 |
| `sigma-tower.avif` | Sigma Tower card | 1200 x 800 |
| `parks.avif`, `schools.avif`, `dining.avif` | Guide topic banners | 1536 x 864 |
| `amenities.avif` | Guide topic banner | 1536 x 864 |

### Journey maps

After changing `transport.journeys` (including `fromPoint` and `toPoint`, as latitude then longitude), run `node scripts/make-maps.mjs <area>` to redraw the maps. The map data is from OpenStreetMap, so the credit on the map must stay.

## Deploy

Use hosting that runs PHP 7.4 or later, with `allow_url_fopen`, OpenSSL and working `mail()`. Do not host it anywhere that does not run PHP: the secret in `contact.php` would be readable.

1. Create reCAPTCHA **v2 "I'm not a robot"** keys for the domain.
2. Put the site key in `.env.local` as `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, along with `SITE_URL`.
3. Fill in the secret key, lead inbox and domain at the top of `public/contact.php`. Until then the form shows an error.
4. `npm ci && npm run build`, then upload everything in `out`, including `.htaccess`, to the web root.
5. Send one Rent and one Buy enquiry and check they arrive in the lead inbox.

Emails come from `noreply@` your domain. Set up SPF and DKIM for it so they do not land in spam. If the mail server does not accept an enquiry, the visitor sees an error with a retry, never a confirmation. Enquiries are not stored on the server.

## Launch the next area

1. Copy `content/reem-island.json` to `content/<area>.json`. Replace **all** copy, not just the area name: title, description, buildings, guide, transport and privacy.
2. Research the guide again for that area. Keep a list of sources as in `LAUNCH.md`, and link schools and parks to official websites or maps.
3. Add approved images to `public/images`.
4. Deploy a separate copy with its own `SITE` and `SITE_URL`, and its own keys, inbox, domain, name and area in `contact.php`.
5. Run through `LAUNCH.md` for the new area, add a property for its domain in Search Console and submit `/sitemap.xml`.

## Measure results

Set a GA4 ID in the content file under `analytics`. Without one, nothing is sent; events wait in `window.dataLayer`. Check whether you need cookie consent before turning it on.

| Event | When |
| --- | --- |
| `form_start` | First change or Continue |
| `form_step_complete` | Step 1 or 2 finished (`step`) |
| `enquiry_submitted` | Server confirmed delivery, once per enquiry |
| `phone_click`, `whatsapp_click` | Contact links |

Contact details, budgets and building names are never sent. Qualified enquiries are judged by agents: count them in the lead inbox, and divide by GA4 visitors for the same period.
