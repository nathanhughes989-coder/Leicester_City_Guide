/* ==========================================================
   script.js - behaviour for ALL pages (DOM manipulation only).
   No libraries or frameworks. Cards are built with createElement,
   textContent and appendChild (not innerHTML), which is safer and
   shows how the DOM works. data.js must load first (it defines
   the "attractions" array and FALLBACK_IMAGE).
   ========================================================== */
(function () {
    'use strict';

    // Which page are we on? Set in the HTML: <body data-page="home">
    const page = document.body.dataset.page;

    /* ---------- SMALL HELPER FUNCTIONS ---------- */

    // Shortcut for document.querySelector
    function $(selector, root) { return (root || document).querySelector(selector); }
    function $$(selector, root) { return Array.from((root || document).querySelectorAll(selector)); }

    // Makes an element, optionally with a class and text. Used for every card part.
    function makeEl(tag, className, text) {
        const element = document.createElement(tag);
        if (className) { element.className = className; }
        if (text !== undefined) { element.textContent = text; } // textContent is safe (no HTML injected)
        return element;
    }

    // localStorage wrapper. try/catch stops the site crashing if storage is blocked.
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

    /* ---------- SIMPLE ANALYTICS (criterion 5) ----------
       Counts page views and button clicks in this browser's localStorage.
       No data leaves the computer. View it in DevTools > Application,
       or in the console with: JSON.parse(localStorage.leicesterStats) */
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

    /* ---------- DARK MODE ---------- */
    const themeButton = $('#themeToggle');
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
        themeButton.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    themeButton.addEventListener('click', function () {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        store.set('theme', next);
    });

    /* ---------- MOBILE MENU (hamburger) ---------- */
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
       Stores only the attraction IDs, e.g. ["abbey-park"].
       loadSaved() checks the data is valid before using it, so corrupt
       storage cannot break the page. */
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

    // Updates every favourite counter on the page (header badge + page total)
    function updateCount() {
        $$('[data-fav-count]').forEach(function (el) { el.textContent = saved.length; });
    }

    function setSaveButton(button, isSaved) {
        button.setAttribute('aria-pressed', String(isSaved));
        button.textContent = isSaved ? '♥ Remove from favourites' : '♡ Add to favourites';
    }

    // Add OR remove, then refresh the screen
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
       Tries the local photo, then an online backup (if any), then the SVG.
       The browser fires an "error" event whenever an image fails to load. */
    function loadImage(img, sources) {
        let attempt = 0;
        img.addEventListener('error', function () {
            attempt++;
            if (attempt < sources.length) { img.src = sources[attempt]; }
        });
        img.src = sources[0];
    }

    /* ---------- BUILD ONE ATTRACTION CARD ---------- */
    function buildCard(a) {
        const card = makeEl('article', 'card reveal');
        card.dataset.id = a.id;

        // Image + category tag
        const media = makeEl('div', 'card-media');
        const img = makeEl('img');
        img.alt = a.alt;
        img.width = 800; img.height = 600;
        img.loading = 'lazy';                         // only loads when scrolled near
        loadImage(img, [a.image, a.remoteImage, FALLBACK_IMAGE].filter(Boolean));
        media.append(img, makeEl('span', 'tag', a.categoryLabel));

        // Text part
        const body = makeEl('div', 'card-body');
        body.append(makeEl('h3', null, a.name));
        body.append(makeEl('p', 'meta', '📍 ' + a.area));
        body.append(makeEl('p', null, a.intro));

        // Hidden details panel (shown by the View details button)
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

    // Puts a list of attractions into a container
    function showCards(container, list) {
        container.replaceChildren();                   // clear old cards
        list.forEach(function (a) { container.append(buildCard(a)); });
        watchReveals();
    }

    /* ---------- SCROLL ANIMATION ---------- */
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

    /* ---------- HOME PAGE: three featured attractions ---------- */
    const featured = $('#featuredGrid');
    if (featured) {
        showCards(featured, attractions.slice(0, 3));
    }

    /* ---------- ATTRACTIONS PAGE: search + category filter ---------- */
    const list = $('#attractionList');
    if (list) {
        const searchBox = $('#searchInput');
        const chips = $$('.chip');
        const resultCount = $('#resultCount');
        const emptyState = $('#emptyState');
        let selectedCategory = 'all';

        showCards(list, attractions);

        // Shows only cards that match BOTH the search text and the category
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

    /* ---------- FAVOURITES PAGE ---------- */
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

    /* ---------- CONTACT FORM VALIDATION ---------- */
    const form = $('#contactForm');
    if (form) {
        // Each rule returns '' if OK, or an error message to show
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

    /* ---------- BACK TO TOP BUTTON ---------- */
    const topButton = $('#backToTop');
    window.addEventListener('scroll', function () { topButton.hidden = window.scrollY < 500; }, { passive: true });
    topButton.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    /* ---------- START-UP ---------- */
    updateCount();
    watchReveals();
})();
