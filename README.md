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
| All copy, contacts, colours, images, towers, form options and guide | `content/reem-island.json` |
| Rules the content must meet | `src/lib/schema.ts` |
| Enquiry form | `src/components/EnquiryForm.tsx` |
| Enquiry handler: validation, reCAPTCHA and email | `public/contact.php` |
| Area guide pages (`/guides/`) | `content/guides/<area>/*.md` |
| Tower pages (`/towers/` and one page per tower) | Towers in `buildings` in the content file; page text in `src/app/towers/[slug]/page.tsx`; districts in `src/lib/districts.ts` |
| Off-plan pages (`/off-plan/` and one page per project) | `content/off-plan/<area>/*.md` |
| Area guide page (`/area-guide/`) | `guide` and `transport` in the content file |
| Contact page (`/contact/`) | `src/app/contact/page.tsx`, text in `contactPage` |
| Country codes and flags | `src/lib/countries.ts`, then `node scripts/make-flags.mjs` |
| Light and dark colours | `src/app/globals.css` |
| Analytics events | `src/lib/analytics.ts` |
| Facts, images and inputs to approve | `LAUNCH.md` |

## Edit content

Change `content/reem-island.json`, then rebuild and redeploy.

Add images to `public/images` with these names. A slot stays a plain block until its file exists, and the `src` and `alt` can be changed in the content file.

| File | Where it shows | Suggested size |
| --- | --- | --- |
| `hero.avif` | Beside the form | 1800 x 1600 |
| `tower-<name>.avif` | Tower cards, one per tower | 1200 x 900 |
| `offplan-<file name>.avif` | Off-plan cards and pages, plus a 1200 x 630 JPEG in `og/` | 1200 x 800 |
| `parks.avif`, `schools.avif`, `dining.avif` | Guide topic banners | 1536 x 864 |
| `amenities.avif` | Guide topic banner | 1536 x 864 |

### Area guides

Each file in `content/guides/reem-island/` becomes a page at `/guides/<file name>/`, and is added to the guides page and the sitemap automatically. A file starts with a JSON header (search title up to 60 characters, description up to 160, category, image alt text, three related guides and FAQs), then a line with `---`, then the text. The build stops if a header breaks these rules or a link points to a guide that does not exist.

Each guide's image is `public/images/guide-<file name>.avif` (1200 x 800), with a 1200 x 630 JPEG copy in `public/images/og/` for link previews on social media and in messaging apps.

### Off-plan projects

Each file in `content/off-plan/reem-island/` becomes a page at `/off-plan/<file name>/` and a card in the home page's off-plan section, in the order of its `order` number. The header holds the developer, district, property types, launch price, payment plan, handover and FAQs, in the same format as the area guides. The page's enquiry form names the project and starts on Buy.

### Enquiry form

Visitors choose Residential or Commercial and Rent or Buy. Residential asks for bedrooms, Commercial for a property type, each with its own budget lists in `form`. The phone field has a searchable country code list. It starts on the visitor's country, looked up from their IP address at country.is, then the browser's language, then the UAE. An optional additional information box takes up to 1000 characters.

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
5. Write that area's guides in `content/guides/<area>/`.
6. Run through `LAUNCH.md` for the new area, add a property for its domain in Search Console and submit `/sitemap.xml`.

## Measure results

Set a GA4 ID in the content file under `analytics`. Without one, nothing is sent; events wait in `window.dataLayer`. Check whether you need cookie consent before turning it on.

| Event | When |
| --- | --- |
| `form_start` | First change or Continue |
| `form_step_complete` | Step 1 or 2 finished (`step`) |
| `enquiry_submitted` | Server confirmed delivery, once per enquiry |
| `phone_click`, `whatsapp_click` | Contact links |

Contact details, budgets and building names are never sent. Qualified enquiries are judged by agents: count them in the lead inbox, and divide by GA4 visitors for the same period.
