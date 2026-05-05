/**
 * ================================================================
 *  AI TOOL HUB v2 — script.js
 *  Vanilla ES6+ · No frameworks · Firebase-ready
 *
 *  WHAT'S NEW IN v2
 *  ─────────────────────────────────────────────────────────────
 *  ✦ Pricing field on every tool object (Free / Freemium / Paid)
 *  ✦ Debounce function wrapping the search handler (300ms)
 *  ✦ Pricing filter (separate from category filter)
 *  ✦ LocalStorage-backed Favorites system
 *  ✦ "Favorites" filter button
 *  ✦ Hero stat counters (total, free count, saved count)
 *  ✦ Debounce indicator bar in search input
 *
 *  ARCHITECTURE AT A GLANCE
 *  ─────────────────────────────────────────────────────────────
 *  toolsData[]        → Static data (replace with Firestore later)
 *  state{}            → Single source of truth for all active filters
 *  applyFilters()     → Reads state → filters data → calls renderTools()
 *  renderTools(data)  → Builds DOM cards and injects them into the grid
 *  favorites (Set)    → In-memory mirror of localStorage favorites list
 *  debounce(fn, ms)   → Utility: delays fn execution until user stops typing
 * ================================================================
 */

'use strict';


/* ================================================================
   SECTION 1: DATA
   ─────────────────────────────────────────────────────────────
   Each tool now includes a `pricing` key.
   Allowed values: "Free" | "Freemium" | "Paid"

   🔥 FIREBASE INTEGRATION POINT:
   Replace this array with a Firestore query, e.g.:
     const snapshot = await getDocs(collection(db, "tools"));
     const toolsData = snapshot.docs.map(doc => ({id:doc.id, ...doc.data()}));
     init(); // call after data is ready
   ================================================================ */

const toolsData = [

  // ── TEXT & WRITING ─────────────────────────────────────────
  {
    id: 'tw-001',
    name: 'ChatGPT',
    category: 'Text & Writing',
    pricing: 'Freemium',     // Free tier + GPT-4 requires Plus plan
    description: "OpenAI's flagship conversational AI. Excels at drafting content, summarising documents, answering complex questions, and brainstorming ideas at lightning speed.",
    imageUrl: 'https://picsum.photos/seed/chatgpt/600/300',
    websiteLink: 'https://chat.openai.com',
  },
  {
    id: 'tw-002',
    name: 'Claude',
    category: 'Text & Writing',
    pricing: 'Freemium',
    description: "Anthropic's safety-focused AI assistant. Outstanding at nuanced long-document analysis, multi-step reasoning, and thoughtful, well-structured writing.",
    imageUrl: 'https://picsum.photos/seed/claude/600/300',
    websiteLink: 'https://claude.ai',
  },
  {
    id: 'tw-003',
    name: 'Jasper',
    category: 'Text & Writing',
    pricing: 'Paid',
    description: 'Marketing-focused AI writing platform. Generates high-converting ad copy, blog posts, emails, and social content tuned to your brand voice and tone guidelines.',
    imageUrl: 'https://picsum.photos/seed/jasper/600/300',
    websiteLink: 'https://www.jasper.ai',
  },
  {
    id: 'tw-004',
    name: 'Grammarly',
    category: 'Text & Writing',
    pricing: 'Freemium',
    description: 'AI-powered writing assistant that goes beyond grammar checks — it suggests tone adjustments, clarity improvements, and full sentence rewrites in any app.',
    imageUrl: 'https://picsum.photos/seed/grammarly/600/300',
    websiteLink: 'https://www.grammarly.com',
  },

  // ── IMAGE GEN ──────────────────────────────────────────────
  {
    id: 'ig-001',
    name: 'Midjourney',
    category: 'Image Gen',
    pricing: 'Paid',
    description: 'The gold standard for artistic image generation. Produces breathtaking painterly visuals from text prompts with consistently stunning aesthetic quality.',
    imageUrl: 'https://picsum.photos/seed/midjourney/600/300',
    websiteLink: 'https://www.midjourney.com',
  },
  {
    id: 'ig-002',
    name: 'DALL·E 3',
    category: 'Image Gen',
    pricing: 'Freemium',
    description: "OpenAI's image model integrated with ChatGPT. Follows complex prompt instructions accurately and produces clean, versatile imagery across many styles.",
    imageUrl: 'https://picsum.photos/seed/dalle3/600/300',
    websiteLink: 'https://openai.com/dall-e-3',
  },
  {
    id: 'ig-003',
    name: 'Stable Diffusion',
    category: 'Image Gen',
    pricing: 'Free',
    description: 'Open-source powerhouse for local image generation. Run it on your own hardware, customize with community LoRAs, and fine-tune on your own image datasets.',
    imageUrl: 'https://picsum.photos/seed/stablediff/600/300',
    websiteLink: 'https://stability.ai',
  },
  {
    id: 'ig-004',
    name: 'Adobe Firefly',
    category: 'Image Gen',
    pricing: 'Freemium',
    description: "Adobe's commercially safe generative AI, trained on licensed stock. Integrates seamlessly with Photoshop and the entire Creative Cloud workflow.",
    imageUrl: 'https://picsum.photos/seed/firefly/600/300',
    websiteLink: 'https://firefly.adobe.com',
  },

  // ── CODING ─────────────────────────────────────────────────
  {
    id: 'cd-001',
    name: 'GitHub Copilot',
    category: 'Coding',
    pricing: 'Paid',          // Free for students/OSS maintainers otherwise
    description: 'AI pair programmer living inside your editor. Autocompletes functions, generates boilerplate, explains code, and writes unit tests — all in real time.',
    imageUrl: 'https://picsum.photos/seed/copilot/600/300',
    websiteLink: 'https://github.com/features/copilot',
  },
  {
    id: 'cd-002',
    name: 'Cursor',
    category: 'Coding',
    pricing: 'Freemium',
    description: 'A VS Code fork rebuilt around AI. Chat with your entire codebase, refactor multi-file projects, and apply sweeping changes with a single plain-English prompt.',
    imageUrl: 'https://picsum.photos/seed/cursor/600/300',
    websiteLink: 'https://cursor.sh',
  },
  {
    id: 'cd-003',
    name: 'Tabnine',
    category: 'Coding',
    pricing: 'Freemium',
    description: "Privacy-first AI code completion that runs fully on-premise. Learns your team's coding patterns without sending proprietary code to any external server.",
    imageUrl: 'https://picsum.photos/seed/tabnine/600/300',
    websiteLink: 'https://www.tabnine.com',
  },
  {
    id: 'cd-004',
    name: 'Replit AI',
    category: 'Coding',
    pricing: 'Freemium',
    description: 'Build, run, and deploy full-stack apps in the browser with AI assistance. Zero setup — go from idea to live deployed app in minutes, no local environment needed.',
    imageUrl: 'https://picsum.photos/seed/replit/600/300',
    websiteLink: 'https://replit.com',
  },

  // ── PRODUCTIVITY ───────────────────────────────────────────
  {
    id: 'pr-001',
    name: 'Notion AI',
    category: 'Productivity',
    pricing: 'Freemium',
    description: 'Embedded AI inside Notion. Summarise meeting notes, generate action items, draft wiki pages, and auto-fill database fields — without leaving your workspace.',
    imageUrl: 'https://picsum.photos/seed/notion/600/300',
    websiteLink: 'https://www.notion.so/product/ai',
  },
  {
    id: 'pr-002',
    name: 'Otter.ai',
    category: 'Productivity',
    pricing: 'Freemium',
    description: 'Real-time AI meeting transcription and smart summaries. Syncs with Zoom, Google Meet, and Teams to deliver fully searchable meeting notes automatically.',
    imageUrl: 'https://picsum.photos/seed/otter/600/300',
    websiteLink: 'https://otter.ai',
  },
  {
    id: 'pr-003',
    name: 'Zapier AI',
    category: 'Productivity',
    pricing: 'Freemium',
    description: 'AI-powered automation connecting 6,000+ apps. Describe your workflow in plain English and Zapier builds the automation — absolutely no code required.',
    imageUrl: 'https://picsum.photos/seed/zapier/600/300',
    websiteLink: 'https://zapier.com',
  },
  {
    id: 'pr-004',
    name: 'Perplexity',
    category: 'Productivity',
    pricing: 'Freemium',
    description: 'An AI-powered research engine that delivers cited answers from the live web. Think of it as a smarter search engine with conversational follow-up questions.',
    imageUrl: 'https://picsum.photos/seed/perplexity/600/300',
    websiteLink: 'https://www.perplexity.ai',
  },
];


/* ================================================================
   SECTION 2: LOCALSTORAGE — FAVORITES
   ─────────────────────────────────────────────────────────────
   HOW IT WORKS:
   • We keep an in-memory ES6 Set called `favorites` that mirrors
     what's stored in localStorage under the key "aith_favorites".
   • A Set is perfect here: O(1) lookup, no duplicates, easy iteration.

   LOCALSTORAGE STRUCTURE:
   Key   : "aith_favorites"
   Value : JSON-stringified array of tool ID strings
           e.g. '["tw-001","cd-002","pr-004"]'

   WHY LOCALSTORAGE?
   localStorage is synchronous, persistent across browser sessions,
   and doesn't require a network — ideal for a "save for later"
   feature that works offline. For a logged-in user, you'd sync
   this to Firestore instead (or in addition).
   ================================================================ */

// Key used for localStorage to avoid collisions with other apps
const LS_KEY = 'aith_favorites';

/**
 * loadFavorites()
 * Reads the stored JSON array from localStorage and returns
 * a new ES6 Set. If nothing is stored (first visit), returns empty Set.
 *
 * @returns {Set<string>} Set of saved tool IDs
 */
function loadFavorites() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    // If localStorage is blocked (e.g. private browsing in some browsers),
    // fail gracefully with an empty set.
    console.warn('[AI Tool Hub] localStorage unavailable. Favorites will not persist.');
    return new Set();
  }
}

/**
 * saveFavorites(set)
 * Serialises the in-memory favorites Set to a JSON array
 * and writes it to localStorage.
 *
 * @param {Set<string>} set - The current favorites Set
 */
function saveFavorites(set) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify([...set]));
  } catch {
    console.warn('[AI Tool Hub] Could not write to localStorage.');
  }
}

/**
 * toggleFavorite(toolId)
 * Adds the ID if it's not saved; removes it if it is.
 * Saves back to localStorage and refreshes the UI.
 *
 * @param {string} toolId - The `id` field of a tool object
 */
function toggleFavorite(toolId) {
  if (favorites.has(toolId)) {
    favorites.delete(toolId);
  } else {
    favorites.add(toolId);
  }

  // Persist the updated set immediately
  saveFavorites(favorites);

  // Update the heart button on the specific card (no full re-render needed)
  updateFavButton(toolId);

  // Update the favorites count badge in the filter bar + hero stats
  updateFavCounts();

  // If "Favorites" filter is active, re-render so removed items disappear
  if (state.showFavoritesOnly) applyFilters();
}

/**
 * updateFavButton(toolId)
 * Finds the heart button for a specific tool card by its data-id
 * attribute and toggles the `.is-favorited` CSS class + tooltip text.
 * This is surgical DOM update — we don't re-render the whole grid.
 *
 * @param {string} toolId
 */
function updateFavButton(toolId) {
  // Each fav button has data-id="${tool.id}" set in renderTools()
  const btn = toolsGrid.querySelector(`.tool-card__fav-btn[data-id="${toolId}"]`);
  if (!btn) return;

  const isSaved = favorites.has(toolId);
  btn.classList.toggle('is-favorited', isSaved);
  btn.setAttribute('aria-label', isSaved ? 'Remove from favorites' : 'Save to favorites');
  btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
  btn.setAttribute('data-tip', isSaved ? 'Remove from saved' : 'Save tool');
}

/**
 * updateFavCounts()
 * Syncs the favorites count in three places:
 *  1. The filter button badge (#fav-count-badge)
 *  2. The hero stat (#stat-favorites)
 */
function updateFavCounts() {
  const count = favorites.size;
  favCountBadge.textContent = count;
  statFavorites.textContent = count;
}

// Initialise favorites from localStorage on script load
const favorites = loadFavorites();


/* ================================================================
   SECTION 3: DEBOUNCE UTILITY
   ─────────────────────────────────────────────────────────────
   WHAT IS DEBOUNCING?
   Without debounce, the search filter runs on every single
   keystroke. For 16 tool objects this is fine, but when your
   data grows (thousands of tools from Firebase, complex scoring
   logic), this causes janky performance.

   Debounce wraps a function so that it only executes AFTER the
   user has stopped triggering it for `delay` milliseconds.

   EXAMPLE:
   User types "Chat" (4 keystrokes in 200ms):
     WITHOUT debounce: filter runs 4 times
     WITH 300ms debounce: filter runs once, 300ms after "t"

   HOW IT WORKS:
   1. Every time the returned wrapper is called, it clears the
      previous timer (if any).
   2. It starts a new timer for `delay` ms.
   3. If the wrapper is called again before the timer fires,
      step 1 cancels it and we restart from step 2.
   4. Only when the user stops calling it does the timer finally
      fire and execute the original `fn`.

   @param {Function} fn    - The function to debounce
   @param {number}   delay - Milliseconds of silence before fn fires
   @returns {Function}       Debounced wrapper function
   ================================================================ */

function debounce(fn, delay) {
  let timerId = null; // Holds the ID of the pending setTimeout

  return function (...args) {
    // Cancel the previous timer if the function is called again
    // before `delay` ms has elapsed
    clearTimeout(timerId);

    // Show the debounce indicator bar in the search input
    debounceBar.classList.add('is-active');

    // Schedule the actual function to run after `delay` ms of silence
    timerId = setTimeout(() => {
      // Timer fired — user has stopped typing
      debounceBar.classList.remove('is-active');

      // Call the original function with the original arguments
      // `this` context is preserved via the arrow function closure
      fn.apply(this, args);
    }, delay);
  };
}


/* ================================================================
   SECTION 4: STATE
   Single object tracking all active filters.
   applyFilters() always reads from here — never from the DOM.
   ================================================================ */

const state = {
  activeCategory:    'all',   // string: category name or 'all'
  activePricing:     'all',   // string: 'Free'|'Freemium'|'Paid'|'all'
  searchQuery:       '',      // string: current search input value
  showFavoritesOnly: false,   // boolean: true when Favorites filter is active
};


/* ================================================================
   SECTION 5: DOM REFERENCES
   Cache elements we access repeatedly for performance.
   ================================================================ */

const toolsGrid      = document.getElementById('tools-grid');
const searchInput    = document.getElementById('search-input');
const searchClear    = document.getElementById('search-clear');
const debounceBar    = document.getElementById('debounce-bar');
const filterBar      = document.getElementById('filter-bar');
const emptyState     = document.getElementById('empty-state');
const emptyStateMsg  = document.getElementById('empty-state-msg');
const emptyReset     = document.getElementById('empty-reset-btn');
const countNumber    = document.getElementById('count-number');
const favCountBadge  = document.getElementById('fav-count-badge');
const statFavorites  = document.getElementById('stat-favorites');
const statFree       = document.getElementById('stat-free');
const statTotal      = document.getElementById('stat-total');
const btnFavorites   = document.getElementById('btn-favorites');


/* ================================================================
   SECTION 6: RENDER FUNCTION
   renderTools(data) — converts data objects into DOM card elements.
   Called by applyFilters() with the already-filtered array.
   ================================================================ */

/**
 * renderTools(data)
 * Clears the grid and injects a card for each tool in `data`.
 * If `data` is empty, shows the empty state message instead.
 *
 * @param {Array<Object>} data - Filtered subset of toolsData
 */
function renderTools(data) {
  // 1. Wipe current cards
  toolsGrid.innerHTML = '';

  // 2. Handle zero results
  if (data.length === 0) {
    emptyState.hidden = false;
    toolsGrid.hidden  = true;
    countNumber.textContent = '0';

    // Contextual empty-state message
    if (state.showFavoritesOnly && favorites.size === 0) {
      emptyStateMsg.textContent = "You haven't saved any tools yet. Click the ♥ on any card to save it!";
    } else if (state.showFavoritesOnly) {
      emptyStateMsg.textContent = "No saved tools match your current search or category filter.";
    } else {
      emptyStateMsg.textContent = "Try different keywords, or reset your filters to see all tools.";
    }
    return;
  }

  // 3. Show grid, hide empty state
  emptyState.hidden = true;
  toolsGrid.hidden  = false;

  // 4. Build and inject cards
  data.forEach((tool, index) => {
    const isSaved = favorites.has(tool.id);

    const card = document.createElement('article');
    card.className = 'tool-card';
    card.setAttribute('role', 'listitem');
    card.setAttribute('data-id', tool.id);
    // Stagger entrance animation: each card appears 55ms after the previous
    card.style.animationDelay = `${index * 55}ms`;

    card.innerHTML = `
      <div class="tool-card__image-wrap">
        <img
          class="tool-card__image"
          src="${tool.imageUrl}"
          alt="${escapeHtml(tool.name)} screenshot"
          loading="lazy"
          width="600"
          height="300"
        />

        <!-- Category badge (bottom-left of image) -->
        <span class="tool-card__badge"
              data-category="${escapeHtml(tool.category)}">
          ${escapeHtml(tool.category)}
        </span>

        <!-- ★ PRICING BADGE (bottom-right of image)
             data-pricing drives the CSS colour variant.
             The pulsing dot is purely decorative. -->
        <span class="tool-card__pricing"
              data-pricing="${escapeHtml(tool.pricing)}"
              aria-label="Pricing: ${escapeHtml(tool.pricing)}">
          <span class="tool-card__pricing-dot" aria-hidden="true"></span>
          ${escapeHtml(tool.pricing)}
        </span>
      </div>

      <div class="tool-card__body">
        <h2 class="tool-card__name">${escapeHtml(tool.name)}</h2>
        <p class="tool-card__desc">${escapeHtml(tool.description)}</p>
      </div>

      <div class="tool-card__footer">
        <!-- Visit website button -->
        <a class="tool-card__cta"
           href="${tool.websiteLink}"
           target="_blank"
           rel="noopener noreferrer"
           aria-label="Visit ${escapeHtml(tool.name)} website">
          Visit <span class="tool-card__cta-arrow" aria-hidden="true">→</span>
        </a>

        <span class="tool-card__footer-spacer"></span>

        <!-- ★ FAVORITE HEART BUTTON
             data-id links this button to its tool for event delegation.
             data-tip is shown as a CSS tooltip on hover.
             .is-favorited class is toggled by toggleFavorite(). -->
        <button
          class="tool-card__fav-btn ${isSaved ? 'is-favorited' : ''}"
          data-id="${escapeHtml(tool.id)}"
          data-tip="${isSaved ? 'Remove from saved' : 'Save tool'}"
          aria-label="${isSaved ? 'Remove from favorites' : 'Save to favorites'}"
          aria-pressed="${isSaved ? 'true' : 'false'}"
          title="${isSaved ? 'Remove from favorites' : 'Save to favorites'}"
        >♥</button>
      </div>
    `;

    toolsGrid.appendChild(card);
  });

  // 5. Update tool count badge in navbar
  countNumber.textContent = data.length;
}


/* ================================================================
   SECTION 7: FILTER LOGIC
   applyFilters() reads `state` and produces a filtered array.
   All four filter conditions are ANDed together.
   ================================================================ */

/**
 * applyFilters()
 * The single function that reads ALL active filters from `state`
 * and passes the matching subset of toolsData to renderTools().
 *
 * Filters applied (all must pass):
 *   1. Category   — state.activeCategory
 *   2. Pricing    — state.activePricing
 *   3. Search     — state.searchQuery (matches name OR description)
 *   4. Favorites  — state.showFavoritesOnly (checks favorites Set)
 */
function applyFilters() {
  const { activeCategory, activePricing, searchQuery, showFavoritesOnly } = state;
  const query = searchQuery.toLowerCase().trim();

  const filtered = toolsData.filter(tool => {

    // Filter 1: Category
    const categoryOk =
      activeCategory === 'all' || tool.category === activeCategory;

    // Filter 2: Pricing
    const pricingOk =
      activePricing === 'all' || tool.pricing === activePricing;

    // Filter 3: Search (matches name or description, case-insensitive)
    const searchOk =
      query === '' ||
      tool.name.toLowerCase().includes(query) ||
      tool.description.toLowerCase().includes(query);

    // Filter 4: Favorites (checks the in-memory Set, O(1) lookup)
    const favOk =
      !showFavoritesOnly || favorites.has(tool.id);

    return categoryOk && pricingOk && searchOk && favOk;
  });

  renderTools(filtered);
}


/* ================================================================
   SECTION 8: EVENT LISTENERS
   All user interactions are handled here.
   ================================================================ */

// ── 8a. DEBOUNCED SEARCH INPUT ───────────────────────────────
//
// We wrap the handler in debounce(fn, 300).
// The actual applyFilters() call will only fire 300ms AFTER
// the user stops typing. The debounce bar in the CSS visually
// communicates this delay.
//
const handleSearchInput = debounce(() => {
  state.searchQuery = searchInput.value;
  applyFilters();
}, 300);

searchInput.addEventListener('input', () => {
  // Show/hide clear button immediately (not debounced — this is instant UI)
  searchClear.hidden = searchInput.value === '';
  // The actual filter is debounced
  handleSearchInput();
});

// ── 8b. CLEAR SEARCH BUTTON ──────────────────────────────────
searchClear.addEventListener('click', () => {
  searchInput.value      = '';
  state.searchQuery      = '';
  searchClear.hidden     = true;
  debounceBar.classList.remove('is-active');
  searchInput.focus();
  applyFilters();
});

// ── 8c. FILTER BUTTONS (event delegation) ───────────────────
//
// One listener on the parent handles ALL button clicks.
// Event delegation: the click bubbles up from whichever
// button (or child element) was clicked to the nav element.
// We check data-filter-type to know which state key to update.
//
filterBar.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter-btn');
  if (!btn) return;

  const filterType = btn.dataset.filterType;

  if (filterType === 'category') {
    // ── Category filter ──
    state.activeCategory = btn.dataset.category;

    // Update aria + active class on category row buttons only
    filterBar.querySelectorAll('[data-filter-type="category"]').forEach(b => {
      b.classList.remove('filter-btn--active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('filter-btn--active');
    btn.setAttribute('aria-pressed', 'true');

  } else if (filterType === 'pricing') {
    // ── Pricing filter ──
    // Toggle: clicking the same active pricing button resets it to 'all'
    const clickedPricing = btn.dataset.pricing;
    state.activePricing  = (state.activePricing === clickedPricing) ? 'all' : clickedPricing;

    // Update aria + active class on pricing row buttons only
    filterBar.querySelectorAll('[data-filter-type="pricing"]').forEach(b => {
      const isNowActive = b.dataset.pricing === state.activePricing;
      b.classList.toggle('filter-btn--active', isNowActive);
      b.setAttribute('aria-pressed', isNowActive ? 'true' : 'false');
    });

  } else if (filterType === 'favorites') {
    // ── Favorites filter ──
    state.showFavoritesOnly = !state.showFavoritesOnly;
    btn.classList.toggle('filter-btn--active', state.showFavoritesOnly);
    btn.setAttribute('aria-pressed', state.showFavoritesOnly ? 'true' : 'false');
  }

  applyFilters();
});

// ── 8d. HEART BUTTON CLICKS (event delegation on grid) ──────
//
// We delegate from the grid container rather than attaching
// a listener to every individual heart button. This works even
// after cards are re-rendered (delegated listeners survive DOM changes).
//
toolsGrid.addEventListener('click', (event) => {
  const btn = event.target.closest('.tool-card__fav-btn');
  if (!btn) return;

  const toolId = btn.dataset.id;
  if (toolId) toggleFavorite(toolId);
});

// ── 8e. RESET FROM EMPTY STATE ───────────────────────────────
emptyReset.addEventListener('click', resetAllFilters);

// ── 8f. KEYBOARD SHORTCUTS ──────────────────────────────────
//
// "/" → focus the search input (common UX pattern: GitHub, YouTube, etc.)
// "Escape" → clear search and blur the input
//
document.addEventListener('keydown', (event) => {
  const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(
    document.activeElement.tagName
  );

  if (event.key === '/' && !isTyping) {
    event.preventDefault(); // Prevent "/" from being typed into the input
    searchInput.focus();
    searchInput.select();   // Select existing text so user can replace it
  }

  if (event.key === 'Escape' && document.activeElement === searchInput) {
    resetAllFilters();
    searchInput.blur();
  }
});


/* ================================================================
   SECTION 9: UTILITY FUNCTIONS
   ================================================================ */

/**
 * resetAllFilters()
 * Resets every filter back to its default value, clears search,
 * updates all UI controls, and re-renders the full tool list.
 * Called from the empty-state button and Escape key handler.
 */
function resetAllFilters() {
  // Reset state
  state.activeCategory    = 'all';
  state.activePricing     = 'all';
  state.searchQuery       = '';
  state.showFavoritesOnly = false;

  // Reset search input
  searchInput.value      = '';
  searchClear.hidden     = true;
  debounceBar.classList.remove('is-active');

  // Reset all filter button active states
  filterBar.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('filter-btn--active');
    btn.setAttribute('aria-pressed', 'false');
  });

  // Re-activate "All Tools" button
  const allBtn = filterBar.querySelector('[data-category="all"]');
  if (allBtn) {
    allBtn.classList.add('filter-btn--active');
    allBtn.setAttribute('aria-pressed', 'true');
  }

  applyFilters();
}

/**
 * escapeHtml(str)
 * Converts HTML special characters to their safe entity equivalents.
 * CRITICAL: Use this on every string from toolsData (or any external
 * source) before injecting it into innerHTML to prevent XSS attacks.
 *
 * @param {string} str - Raw input string
 * @returns {string}   - HTML-safe output string
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * updateHeroStats()
 * Computes and renders the aggregate numbers shown in the hero section.
 * Called once on init.
 */
function updateHeroStats() {
  const freeCount = toolsData.filter(t => t.pricing === 'Free').length;
  statTotal.textContent = toolsData.length;
  statFree.textContent  = freeCount;
  updateFavCounts(); // Sync favorites count from localStorage
}


/* ================================================================
   SECTION 10: INITIALIZATION
   Entry point. Runs once when the page loads.
   ================================================================ */

/**
 * init()
 * Sets up the page: renders all tools, populates stats.
 * Replace the applyFilters() call here with your Firebase fetch.
 */
function init() {
  console.log(
    '%c AI Tool Hub v2 %c %d tools · Debounce ✓ · LocalStorage Favorites ✓ · Pricing Filters ✓ ',
    'background:#00e5ff;color:#060810;font-weight:bold;padding:3px 8px;border-radius:4px 0 0 4px;',
    'background:#161b27;color:#00e5ff;padding:3px 8px;border-radius:0 4px 4px 0;',
    toolsData.length
  );

  updateHeroStats();

  // 🔥 FIREBASE: replace applyFilters() here with:
  //   const snapshot = await getDocs(collection(db, "tools"));
  //   toolsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  //   applyFilters();
  applyFilters();
}

// Run immediately (script is at bottom of <body>, DOM is ready)
init();