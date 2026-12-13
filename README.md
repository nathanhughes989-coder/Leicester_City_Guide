# Discover Leicester

A responsive guide to places to visit in Leicester. Browse local attractions, read practical details, and save favourites for later.

## Getting started

Open `Leicester_City_Guide_Git` as the VS Code workspace, then open its `index.html` with a local server such as the Live Server extension. The surrounding folder is only a container. The site uses local HTML, CSS, JavaScript and media files; it has no build step or external runtime libraries.

## What you can do

- Browse an automatically rotating homepage photo carousel. Use its controls to pause, select, or move between attractions; select a photo to open that attraction's details.
- Search and filter attractions by name, area, or category.
- Expand attraction cards for visitor tips, highlights, and official links.
- Save and remove favourites. Your choices are stored in this browser.
- View attraction photo cards and Leicester background information.
- Switch between light and dark themes, or enable the optional OpenDyslexic font.
- Try the contact form's browser-side validation demo.

## Project files

- `index.html`, `attractions.html`, `favourites.html`, `about.html`, `contact.html`, and `photo-credits.html` are the site pages.
- `css/mobile.css` contains the mobile-first layout, components, themes and font rules; `css/desktop.css` adds wider-screen layouts.
- `js/data.js` contains attraction information; `js/script.js` handles page interactions.
- `media/images/` contains the WebP images used by the site, the favicon and fallback illustration. Original image files are retained as source material.
- `media/fonts/` contains the optional OpenDyslexic font files and SIL Open Font License.
- `media/leicester-city-aerial.mp4` is the locally stored aerial city clip.
- `WIREFRAME_FOR_INDEX.drawio.svg` is the homepage wireframe; it is a design reference, not a file the site loads.
- `evidence/` and `Lighthouse-Evidence/` contain the evidence checklist and baseline screenshots.

## Technical overview

- Attraction details live in one array in `js/data.js`. Cards, search results, favourites and the homepage slideshow reuse those records rather than maintaining separate copies.
- `js/script.js` builds cards with DOM methods and `textContent`, and starts a page feature only when that page has its required elements.
- Favourites store attraction IDs in `localStorage`; theme and font preferences are also saved in this browser. There is no user account or server-side database.
- The CSS is mobile-first. Shared colours and spacing use custom properties, with breakpoints adding columns and desktop navigation as space allows.
- The slideshow pauses for reduced-motion preferences, pointer hover, hidden tabs or the pause button. Lower-page cards lazy-load their images; missing photos fall back to a local illustration.

## Accessibility

The site includes keyboard-visible focus styles, descriptive image text, labelled controls, reduced-motion support, and responsive layouts. The homepage slideshow can be paused or controlled manually. The OpenDyslexic font and colour theme are optional preferences saved in the browser; the font is a reading option and may not suit everyone.

## Photos and video

Photo creators, source pages, and licences are listed in [Photo and video credits](photo-credits.html). The pages use WebP image derivatives; original image files are retained for source quality and provenance. The aerial clip is credited to David Pickup via Pexels. Its listing does not identify the city, and the video file has no audio track.

## Presentation walkthrough

1. Use the homepage slideshow controls, then open an attraction from its photo and show the matching detail panel.
2. Search attractions and combine a search term with a category filter; explain how the result count and empty state update.
3. Save a place, reload the page, and show that the same browser remembers it through `localStorage`.
4. Demonstrate the theme and OpenDyslexic controls, keyboard focus, and the mobile layout.
5. Explain the limits clearly: the contact form validates in the browser but does not send messages, and saved data is not shared between devices.

## Limitations

The contact form does not send or store messages. Favourites and preferences are local to the current browser. Opening times and prices can change, so check each attraction's official website before travelling.
