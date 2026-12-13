/* ==========================================================
   script.js - shared behaviour for every page (DOM manipulation only).
   Each HTML page supplies its own controls and empty content containers;
   this file finds them by ID and only starts page-specific features when
   those elements exist. data.js must load first because it defines the
   attraction records and FALLBACK_IMAGE used to build the cards.
   ========================================================== */
(function () {
    'use strict';

    // Which page are we on? Set in the HTML: <body data-page="home">
    const page = document.body.dataset.page;

    /* ---------- SMALL HELPER FUNCTIONS ---------- */

    // Shortcuts for finding one element ($) or a list of elements ($$).
    // Passing root lets a query stay inside a component, such as a form field.
    function $(selector, root) { return (root || document).querySelector(selector); }
    function $$(selector, root) { return Array.from((root || document).querySelectorAll(selector)); }

    // Builds DOM nodes instead of concatenating HTML strings. Data added with
    // textContent is treated as text, so characters in attraction names cannot become markup.
    function makeEl(tag, className, text) {
        const element = document.createElement(tag);
        if (className) { element.className = className; }
        if (text !== undefined) { element.textContent = text; } // textContent is safe (no HTML injected)
        return element;
    }

    // localStorage wrapper. The page can still work with defaults when storage
    // is blocked or unreadable, but saved settings/favourites may not persist.
    const store = {
        get: function (key, fallback) {
            try {
                const raw = localStorage.getItem(key);
                return raw === null ? fallback : JSON.parse(raw);
            } catch (error) { return fallback; }
        },
        set: function (key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* ignore */ }
        }
    };

    /* ---------- LOCAL COUNTERS ----------
       Stores small counts for page views, favourite changes and valid form
       submissions in this browser only. The footer displays the current
       page's count. Inspect all counts in DevTools > Application, or run
       JSON.parse(localStorage.leicesterStats) in the console. */
    function trackEvent(name) {
        const stats = store.get('leicesterStats', {});
        stats[name] = (stats[name] || 0) + 1;
        store.set('leicesterStats', stats);
        return stats;
    }
    const stats = trackEvent('pageview-' + page);
    const visitEl = $('#visitCount');
    if (visitEl) { visitEl.textContent = stats['pageview-' + page]; }

    /* ---------- TOAST MESSAGE (user feedback) ---------- */
    const toast = $('#toast');
    let toastTimer;
    function showToast(message) {
        toast.textContent = message;          // screen readers announce it (aria-live)
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2500);
    }

    /* ---------- DARK MODE ----------
       CSS switches its colour variables when <html> has data-theme="dark".
       applyTheme updates that attribute and keeps the button's label/state in sync. */
    const themeButton = $('#themeToggle');
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
        themeButton.textContent = theme === 'dark' ? '☀ Light mode' : '☾ Dark mode';
        themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    }
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    themeButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        store.set('theme', next);
    });

    const readingFontButton = $('#readingFontToggle');
    function applyReadingFont(enabled) {
        document.documentElement.setAttribute('data-readable-font', String(enabled));
        readingFontButton.setAttribute('aria-pressed', String(enabled));
        readingFontButton.textContent = enabled ? 'Aa OpenDyslexic: On' : 'Aa OpenDyslexic: Off';
        readingFontButton.setAttribute('aria-label', enabled
            ? 'Turn off the OpenDyslexic font'
            : 'Turn on the OpenDyslexic font');
    }
    applyReadingFont(store.get('readingFont', false) === true);
    readingFontButton.addEventListener('click', function () {
        const enabled = document.documentElement.getAttribute('data-readable-font') !== 'true';
        applyReadingFont(enabled);
        store.set('readingFont', enabled);
    });

    /* ---------- MOBILE MENU (hamburger) ----------
       CSS hides the navigation until it has the "open" class. The matching
       aria-expanded value communicates that same open/closed state to assistive tech. */
    const menuButton = $('.nav-toggle');
    const menu = $('#site-nav');
    function setMenu(open) {
        menu.classList.toggle('open', open);
        menuButton.setAttribute('aria-expanded', String(open)); // tells screen readers the state
        menuButton.textContent = open ? '✕' : '☰';
    }
    menuButton.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') { setMenu(false); } });

    /* ---------- FAVOURITES (localStorage, key "leicesterSaved") ----------
       Store stable IDs (for example ["abbey-park"]), not duplicate card data.
       The attractions array remains the source of names and descriptions.
       loadSaved() rejects unknown IDs and duplicates before rendering. */
    const STORAGE_KEY = 'leicesterSaved';
    function loadSaved() {
        const data = store.get(STORAGE_KEY, []);
        if (!Array.isArray(data)) { return []; }              // must be an array
        const knownIds = attractions.map(function (a) { return a.id; });
        return data.filter(function (id, index) {
            return knownIds.includes(id) && data.indexOf(id) === index; // known + no duplicates
        });
    }
    let saved = loadSaved();

    // Keep the header badge and any page-level total in sync with saved IDs.
    function updateCount() {
        $$('[data-fav-count]').forEach(function (el) { el.textContent = saved.length; });
    }

    function setSaveButton(button, isSaved) {
        button.setAttribute('aria-pressed', String(isSaved));
        button.textContent = isSaved ? '♥ Remove from favourites' : '♡ Add to favourites';
    }

    // Toggle one ID, persist the new list, update counters, then refresh the
    // affected button or favourites list so the screen matches the saved state.
    function toggleFavourite(id) {
        const attraction = attractions.find(function (a) { return a.id === id; });
        const wasSaved = saved.includes(id);
        if (wasSaved) {
            saved = saved.filter(function (savedId) { return savedId !== id; });
        } else {
            saved.push(id);
        }
        store.set(STORAGE_KEY, saved);
        trackEvent(wasSaved ? 'favourite-removed' : 'favourite-added');
        updateCount();
        showToast(attraction.name + (wasSaved ? ' removed from favourites' : ' added to favourites'));
        if (page === 'favourites') {
            showFavourites();                        // removed card should disappear
        } else {
            $$('[data-fav-id="' + id + '"]').forEach(function (b) { setSaveButton(b, !wasSaved); });
        }
    }

    /* ---------- IMAGE FALLBACKS ----------
       Try sources in order: local photo, optional remote backup if one is
       supplied in the data, then the local fallback SVG. The browser's error
       event advances to the next source if an image cannot be loaded. */
    function loadImage(img, sources) {
        let attempt = 0;
        img.addEventListener('error', function () {
            attempt++;
            if (attempt < sources.length) { img.src = sources[attempt]; }
        });
        img.src = sources[0];
    }

    /* ---------- BUILD ONE ATTRACTION CARD ----------
       The same renderer is used on the home, attractions and favourites pages,
       so all three get identical image, detail and favourite-button behaviour. */
    function buildCard(a, prioritizeImage) {
        const card = makeEl('article', 'card reveal');
        card.dataset.id = a.id;
        card.id = a.id;

        // Image + category tag
        const media = makeEl('div', 'card-media');
        const img = makeEl('img');
        img.alt = a.alt;
        img.width = 800; img.height = 600;
        img.loading = prioritizeImage ? 'eager' : 'lazy';
        if (prioritizeImage) { img.fetchPriority = 'high'; }
        loadImage(img, [a.image, a.remoteImage, FALLBACK_IMAGE].filter(Boolean));
        media.append(img, makeEl('span', 'tag', a.categoryLabel));

        // Text part
        const body = makeEl('div', 'card-body');
        body.append(makeEl('h3', null, a.name));
        body.append(makeEl('p', 'meta', '📍 ' + a.area));
        body.append(makeEl('p', null, a.intro));

        // Start with the detail panel hidden. The button below toggles it and
        // updates aria-expanded so its visual and accessible states agree.
        const details = makeEl('div', 'details');
        details.id = 'details-' + a.id;
        details.hidden = true;
        details.append(makeEl('p', null, a.detail));
        const info = makeEl('ul', 'info');
        [['Opening times: ', 'Check the official website before travelling.'], ['Visitor tip: ', a.tip]]
            .forEach(function (pair) {
                const li = makeEl('li');
                li.append(makeEl('strong', null, pair[0]), document.createTextNode(pair[1]));
                info.append(li);
            });
        details.append(info, makeEl('h4', null, 'Highlights'));
        const highlights = makeEl('ul', 'highlights');
        a.highlights.forEach(function (text) { highlights.append(makeEl('li', null, text)); });
        details.append(highlights);
        const link = makeEl('a', null, 'Official website');
        link.href = a.website;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';             // security for links that open a new tab
        details.append(link);

        // Buttons
        const actions = makeEl('div', 'card-actions');
        const viewButton = makeEl('button', 'btn btn-outline', 'View details');
        viewButton.type = 'button';
        viewButton.setAttribute('aria-expanded', 'false');
        viewButton.setAttribute('aria-controls', details.id);
        viewButton.addEventListener('click', function () {
            const open = details.hidden;               // if hidden now, we are about to open it
            details.hidden = !open;
            viewButton.setAttribute('aria-expanded', String(open));
            viewButton.textContent = open ? 'Hide details' : 'View details';
        });

        const saveButton = makeEl('button', 'btn btn-fav');
        saveButton.type = 'button';
        saveButton.dataset.favId = a.id;
        setSaveButton(saveButton, saved.includes(a.id));
        saveButton.addEventListener('click', function () { toggleFavourite(a.id); });

        actions.append(viewButton, saveButton);
        body.append(details, actions);
        card.append(media, body);
        return card;
    }

    // Clear and rebuild a container from a list of data records.
    // This is used for the featured cards and whenever favourites are redrawn.
    function showCards(container, list, prioritizeFirstImage) {
        container.replaceChildren();                   // clear old cards
        list.forEach(function (a, index) {
            container.append(buildCard(a, prioritizeFirstImage && index === 0));
        });
        watchReveals();
    }

    /* ---------- SCROLL ANIMATION ----------
       IntersectionObserver adds the visible class when a card enters view.
       Browsers without that API show the cards immediately instead. */
    const observer = 'IntersectionObserver' in window
        ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 })
        : null;
    function watchReveals() {
        $$('.reveal:not(.is-visible)').forEach(function (el) {
            if (observer) { observer.observe(el); } else { el.classList.add('is-visible'); }
        });
    }

    /* ---------- HOME PAGE: three featured attractions ----------
       index.html provides #featuredGrid; slice(0, 3) selects the first three
       records from data.js without duplicating their markup in the HTML. */
    const featured = $('#featuredGrid');
    if (featured) {
        showCards(featured, attractions.slice(0, 3), true);
    }

    /* ---------- HOME PAGE: rotating featured attraction ----------
       The photo and caption link to the matching attraction card. */
    const heroControls = $('#heroCarousel');
    const homeHero = $('.home-hero');
    if (heroControls) {
        const heroSlide = $('#heroSlide');
        const heroImage = $('#heroImage');
        const heroName = $('#heroAttractionName');
        const heroIntro = $('#heroAttractionIntro');
        const indicators = $('#heroIndicators');
        const pauseButton = $('#heroPause');
        const previousButton = $('#heroPrevious');
        const nextButton = $('#heroNext');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let currentIndex = 0;
        let manuallyPaused = reducedMotion;
        let pointerOverCarousel = false;
        let rotationTimer;
        const indicatorButtons = attractions.map(function (attraction, index) {
            const button = makeEl('button', 'hero-dot');
            button.type = 'button';
            button.setAttribute('aria-label', 'Show ' + attraction.name);
            button.setAttribute('aria-pressed', String(index === currentIndex));
            button.addEventListener('click', function () {
                showHeroSlide(index);
                restartRotation();
            });
            indicators.append(button);
            return button;
        });

        function showHeroSlide(index) {
            // Modulo wraps both next and previous controls at either end.
            currentIndex = (index + attractions.length) % attractions.length;
            const attraction = attractions[currentIndex];
            heroImage.src = attraction.image;
            heroImage.alt = attraction.alt;
            heroSlide.href = 'attractions.html#' + encodeURIComponent(attraction.id);
            heroSlide.setAttribute('aria-label', 'Explore ' + attraction.name);
            heroName.textContent = attraction.name;
            heroIntro.textContent = attraction.intro;
            indicatorButtons.forEach(function (button, buttonIndex) {
                button.setAttribute('aria-pressed', String(buttonIndex === currentIndex));
            });
        }

        function updatePauseButton() {
            pauseButton.textContent = manuallyPaused ? '▶' : 'Ⅱ';
            pauseButton.setAttribute('aria-label', manuallyPaused ? 'Play slideshow' : 'Pause slideshow');
        }

        function stopRotation() {
            clearInterval(rotationTimer);
            rotationTimer = null;
        }

        function startRotation() {
            // Keep one timer and pause while motion is reduced, the tab is hidden, or the visitor is interacting.
            if (manuallyPaused || pointerOverCarousel || document.hidden || rotationTimer) { return; }
            rotationTimer = setInterval(function () {
                showHeroSlide(currentIndex + 1);
            }, 5500);
        }

        function restartRotation() {
            stopRotation();
            startRotation();
        }

        previousButton.addEventListener('click', function () {
            showHeroSlide(currentIndex - 1);
            restartRotation();
        });
        nextButton.addEventListener('click', function () {
            showHeroSlide(currentIndex + 1);
            restartRotation();
        });
        pauseButton.addEventListener('click', function () {
            manuallyPaused = !manuallyPaused;
            updatePauseButton();
            if (manuallyPaused) { stopRotation(); } else { startRotation(); }
        });
        homeHero.addEventListener('pointerenter', function () {
            pointerOverCarousel = true;
            stopRotation();
        });
        homeHero.addEventListener('pointerleave', function () {
            pointerOverCarousel = false;
            startRotation();
        });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { stopRotation(); } else { startRotation(); }
        });

        showHeroSlide(currentIndex);
        updatePauseButton();
        startRotation();
    }

    /* ---------- ATTRACTIONS PAGE: search + category filter ----------
       The search input and category chips are independent controls, but both
       must match for a card to remain visible. */
    const list = $('#attractionList');
    if (list) {
        const searchBox = $('#searchInput');
        const chips = $$('.chip');
        const resultCount = $('#resultCount');
        const emptyState = $('#emptyState');
        let selectedCategory = 'all';

        showCards(list, attractions);

        const hashId = window.location.hash.slice(1);
        const linkedAttraction = attractions.find(function (attraction) { return attraction.id === hashId; });
        if (linkedAttraction) {
            const targetCard = document.getElementById(linkedAttraction.id);
            const details = $('.details', targetCard);
            const viewButton = $('.btn-outline', targetCard);
            details.hidden = false;
            viewButton.setAttribute('aria-expanded', 'true');
            viewButton.textContent = 'Hide details';
            window.setTimeout(function () {
                targetCard.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                    block: 'start'
                });
            }, 0);
        }

        // Search name, category, area and intro text. Then combine that match
        // with the selected category; the [hidden] attribute removes misses
        // from view without changing the order or rebuilding the card nodes.
        function applyFilters() {
            const text = searchBox.value.trim().toLowerCase();   // trim + lower = forgiving search
            let shown = 0;
            attractions.forEach(function (a, index) {
                const searchable = (a.name + ' ' + a.category + ' ' + a.area + ' ' + a.intro).toLowerCase();
                const matches = searchable.includes(text) &&
                    (selectedCategory === 'all' || a.category === selectedCategory);
                list.children[index].hidden = !matches;
                if (matches) { shown++; }
            });
            resultCount.textContent = shown + (shown === 1 ? ' place found' : ' places found');
            emptyState.hidden = shown !== 0;
        }

        searchBox.addEventListener('input', applyFilters);      // updates as you type
        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                selectedCategory = chip.dataset.filter;
                chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
                applyFilters();
            });
        });
        $('#resetFilters').addEventListener('click', function () {
            searchBox.value = '';
            selectedCategory = 'all';
            chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.filter === 'all')); });
            applyFilters();
            searchBox.focus();
        });
        applyFilters();
    }

    /* ---------- FAVOURITES PAGE ----------
       Resolve saved IDs against the main attractions array so saved cards use
       the same current details as the other pages. */
    function showFavourites() {
        const container = $('#favouritesContainer');
        const savedAttractions = attractions.filter(function (a) { return saved.includes(a.id); });
        showCards(container, savedAttractions);
        $('#favEmpty').hidden = savedAttractions.length !== 0;   // helpful empty message
        $('#clearFavs').hidden = savedAttractions.length === 0;
    }
    if (page === 'favourites') {
        showFavourites();
        $('#clearFavs').addEventListener('click', function () {
            saved = [];
            store.set(STORAGE_KEY, saved);
            updateCount();
            showFavourites();
            showToast('All favourites cleared');
        });
    }

    /* ---------- CONTACT FORM VALIDATION ----------
       These browser-side rules provide immediate feedback only; there is no
       server or email service to receive the form. novalidate in the HTML lets
       this code display the project's own messages instead of browser popups. */
    const form = $('#contactForm');
    if (form) {
        // Each validator returns an empty string when valid, otherwise the
        // message that should appear beside that field.
        const rules = {
            name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'; },
            email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email, for example name@example.com.'; },
            type: function (v) { return v !== '' ? '' : 'Please choose an enquiry type.'; },
            message: function (v) { return v.trim().length >= 10 ? '' : 'Please write at least 10 characters.'; }
        };
        const fields = $$('input, select, textarea', form);

        function checkField(field) {
            const error = rules[field.id](field.value);
            const wrapper = field.closest('.field');
            wrapper.classList.toggle('invalid', error !== '');
            field.setAttribute('aria-invalid', String(error !== ''));   // announced by screen readers
            $('.error', wrapper).textContent = error;
            return error === '';
        }
        fields.forEach(function (f) { f.addEventListener('blur', function () { checkField(f); }); });

        form.addEventListener('submit', function (event) {
            event.preventDefault();                   // stop the page reloading
            const status = $('#formMessage');
            const results = fields.map(checkField);
            if (results.includes(false)) {
                status.className = 'form-status';
                status.textContent = 'Please fix the highlighted fields.';
                fields[results.indexOf(false)].focus();   // move focus to the first problem
                return;
            }
            trackEvent('form-valid');
            form.reset();
            status.className = 'form-status ok';
            status.textContent = 'Thank you! Your message passed validation. This demo does not send data anywhere.';
            showToast('Form validated');
        });
    }

    /* ---------- BACK TO TOP BUTTON ----------
       Show the control after scrolling 500px; use smooth scrolling to return. */
    const topButton = $('#backToTop');
    window.addEventListener('scroll', function () { topButton.hidden = window.scrollY < 500; }, { passive: true });
    topButton.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    /* ---------- START-UP ---------- */
    updateCount();
    watchReveals();
})();
