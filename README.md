# Discover Leicester - City Guide Website

Student project for **CPU4104 Web Development** (Level 4). A front-end only city guide for Leicester built with HTML, CSS and JavaScript (DOM manipulation only). No frameworks, libraries or backend.

## How to run
1. Open the folder in VS Code.
2. Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.
3. The photos and video are stored locally. System fonts avoid external font requests.

## Folder structure
```
index.html  attractions.html  favourites.html  about.html  contact.html  photo-credits.html
css/    mobile.css (mobile-first base)   desktop.css (min-width media queries)
js/     data.js (attraction data)       script.js (all behaviour)
media/  images/ (WebP photos, original SVG wrappers + fallback illustration)
        leicester-city-aerial.mp4 (Pexels aerial city footage)
Lighthouse-Evidence/  before-and-after Lighthouse screenshots
evidence/  HOW_TO_COLLECT_EVIDENCE.txt
README.md
```

## Features (mapped to the brief)
- **Home:** logo/title, navigation, hero banner, 3 featured attractions, footer, local city video.
- **Attractions:** 6 cards, each with image, name, description, category, location, **View details** and **Add to favourites** buttons.
- **Details:** the View details button shows/hides extra info (tip, highlights, official website) with DOM events.
- **Search** as you type + **category filter** buttons, combined, with a result count and empty state.
- **Favourites:** add, remove, clear all, live total count, saved with `localStorage` (key `leicesterSaved`).
- **About** page (definition list, table, quick facts), **Contact** page with validation, **Photo credits** page.
- Extras: dark mode, back-to-top, toast messages, scroll animations, simple local analytics.

## Explaining how the site works
- **HTML provides the structure:** each page has the shared header/footer and the controls or empty containers that JavaScript uses.
- **`js/data.js` provides attraction records:** each object has an ID, category, copy, image/alt text and official link.
- **`js/script.js` provides behaviour:** it turns those records into cards, filters them, toggles details, validates the contact form and saves favourite IDs.
- **CSS provides presentation:** `mobile.css` is the small-screen starting layout; `desktop.css` follows the Manchester reference with two-column cards from 640px and desktop navigation/three-column cards from 900px. CSS variables keep colours consistent and let dark mode swap the palette.
- **Browser storage provides persistence:** `localStorage` keeps favourite IDs and the theme between visits. The contact form is only a front-end demonstration and does not transmit messages.

For a presentation, trace one example from start to finish: a record in `data.js` is rendered by `buildCard()` in `script.js`, placed in a page container such as `#attractionList`, and styled by the `.card` rules in `css/mobile.css`. Then show how the favourite button stores that record's ID and how the favourites page uses the ID to find the same record again.

## Browser storage
`localStorage` keeps the favourites list (IDs only), the dark-mode choice and a small page-view counter. Data stays in your browser and is never sent anywhere. `script.js` checks the stored data is valid (an array, known IDs, no duplicates) so corrupt storage cannot break the page.

## Images
The six attraction photos are served as local WebP files for smaller downloads. The optimized SVG wrappers with embedded raster photos are retained. Photographer, source page and licence details are in `photo-credits.html`.

## Contact form limitation
The form validates in the browser only. It does not send or store messages.

## Accessibility
Semantic HTML5, skip link, visible focus, labels linked to inputs, `aria-live` messages, `aria-pressed`/`aria-expanded` states, alt text, colour-contrast-checked palette, 44px touch targets, reduced-motion support, dark mode, and an optional reading style with Verdana and increased text spacing. Reading preferences are saved in the browser; fonts and spacing preferences vary between people.

## Testing checklist (Chrome and Edge)
- [ ] Every page opens, no console errors (F12 > Console)
- [ ] Search: type `park`, `richard`, nonsense (empty state appears)
- [ ] Category buttons + search together; Clear button resets
- [ ] View details opens/closes; official link opens a new tab
- [ ] Add/remove favourites; count updates; refresh keeps them
- [ ] Corrupt storage: in Console run `localStorage.leicesterSaved="oops"` and refresh - page still works
- [ ] Contact form: empty, bad email, short message, then valid
- [ ] Keyboard only (Tab, Enter, Esc); skip link works
- [ ] Resize to 320px, 390px, 639px, 640px, 768px, 899px, 900px, 1024px and 1440px - no sideways scrolling; cards and navigation change at the expected breakpoints
- [ ] Dark mode on/off and after refresh
- [ ] Lighthouse run (see evidence/HOW_TO_COLLECT_EVIDENCE.txt)

## Known limitations
No backend, so the form cannot send. Opening times are not shown (users are told to check official sites). The Pexels video listing does not identify the city shown, so the footage is described as aerial city video rather than verified Leicester footage.

All HTML pages, CSS, JavaScript and media are at the project root so `index.html` works as the static-site entry point.

## Academic integrity
Be ready to explain every file and function in your own words (viva). Add your own improvements and comments, and declare any AI help as your university requires.

## Credits
See `photo-credits.html`. Video: aerial city footage by David Pickup, downloaded from Pexels under the Pexels licence.
