# Discover Leicester - City Guide Website

Student project for **CPU4104 Web Development** (Level 4). A front-end only city guide for Leicester built with HTML, CSS and JavaScript (DOM manipulation only). No frameworks, libraries or backend.

## How to run
1. Open the folder in VS Code.
2. Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.
   (Double-clicking `index.html` also works, but the embedded YouTube video needs Live Server / http.)
3. The video, fonts and the online photo backup need an internet connection.

## Folder structure
```
index.html  attractions.html  favourites.html  about.html  contact.html  photo-credits.html
css/    style.css (mobile-first base)   desktop.css (min-width media queries)
js/     data.js (attraction data)       script.js (all behaviour)
media/  images/ (photos + SVG fallback) video/ (optional own clips)
evidence/  Lighthouse screenshots (Problem1.png, Fix1.png ...)
README.md
```

## Features (mapped to the brief)
- **Home:** logo/title, navigation, hero banner, 3 featured attractions, footer, embedded city video.
- **Attractions:** 6 cards, each with image, name, description, category, location, **View details** and **Add to favourites** buttons.
- **Details:** the View details button shows/hides extra info (tip, highlights, official website) with DOM events.
- **Search** as you type + **category filter** buttons, combined, with a result count and empty state.
- **Favourites:** add, remove, clear all, live total count, saved with `localStorage` (key `leicesterSaved`).
- **About** page (definition list, table, quick facts), **Contact** page with validation, **Photo credits** page.
- Extras: dark mode, back-to-top, toast messages, scroll animations, simple local analytics.

## Browser storage
`localStorage` keeps the favourites list (IDs only), the dark-mode choice and a small page-view counter. Data stays in your browser and is never sent anywhere. `script.js` checks the stored data is valid (an array, known IDs, no duplicates) so corrupt storage cannot break the page.

## Images
Photos are in `media/images/`. **Leicester Cathedral photo:** download "Leicester Cathedral and Guildhall.jpg" by Duncan Harris (CC BY 2.0) from https://commons.wikimedia.org/wiki/File:Leicester_Cathedral_and_Guildhall.jpg and save it as `media/images/leicester-cathedral.jpg`. Resize to about 1200px wide first. Until then the site loads it online from Wikimedia, and if that fails it shows `fallback-leicester.svg` (an illustration, not a photograph).

## Contact form limitation
The form validates in the browser only. It does not send or store messages.

## Accessibility
Semantic HTML5, skip link, visible focus, labels linked to inputs, `aria-live` messages, `aria-pressed`/`aria-expanded` states, alt text, colour-contrast-checked palette, 44px touch targets, reduced-motion support, dark mode.

## Testing checklist (Chrome and Edge)
- [ ] Every page opens, no console errors (F12 > Console)
- [ ] Search: type `park`, `richard`, nonsense (empty state appears)
- [ ] Category buttons + search together; Clear button resets
- [ ] View details opens/closes; official link opens a new tab
- [ ] Add/remove favourites; count updates; refresh keeps them
- [ ] Corrupt storage: in Console run `localStorage.leicesterSaved="oops"` and refresh - page still works
- [ ] Contact form: empty, bad email, short message, then valid
- [ ] Keyboard only (Tab, Enter, Esc); skip link works
- [ ] Resize to 320px, 768px, 1024px, 1440px - no sideways scrolling
- [ ] Dark mode on/off and after refresh
- [ ] Lighthouse run (see evidence/HOW_TO_COLLECT_EVIDENCE.txt)

## Known limitations
No backend, so the form cannot send. Opening times are not shown (users are told to check official sites). Some photo sources still need adding to `photo-credits.html`.

## Academic integrity
Be ready to explain every file and function in your own words (viva). Add your own improvements and comments, and declare any AI help as your university requires.

## Credits
See `photo-credits.html`. Video: "The Leicester City Experience", Visit Leicester / Leicester City Council.
