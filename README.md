# Sir Hamza Ali Polani · Pakistan Studies

Website for Sir Hamza Ali Polani (HMA), O Level 2059 and IGCSE 0448 Pakistan Studies teacher in Karachi and online.
Live at **https://hamza-polani.nexlyr.solutions**. Designed and built by Nexlyr Solutions.

## What's on the page

`index.html` is the page; styles, scripts, fonts and images are separate files under `assets/` so it loads fast. No CDN libraries: Three.js and fonts are served from the repo.

Design (Nov 2026 redesign): the HMA crest palette (warm black, globe amber/copper, cream), Bodoni Moda headings, IM Fell for map labels and buttons, Instrument Sans body. Brass-plaque buttons, a masthead nav with an index overlay, and 3D throughout.

- `assets/css/site.css` · `assets/js/site.js` (all behaviour, including the atlas layers and 3D tilt) · `assets/js/data.js` (results, reviews, PST Lab, past papers) · `assets/js/scenes3d.js` (3D relief map + bronze field gun)
- `assets/img/atlas/` relief texture, heightmap and neighbour outlines, baked from real borders (world-atlas / Natural Earth); `assets/js/pk-outline.json` is Pakistan's border for the 3D slab
- `assets/img/battles/` schematic battle plans (Plassey 1757, Panipat 1761, Delhi 1857, Chawinda 1965) in two layers each, so the armies lift off the map in 3D, plus a full plan for the lightbox
- `assets/img/hma-logo.webp`, `hma-mark*.webp` the HMA crest with the white background removed

Sections: hero with a 3D relief map of Pakistan (drag to turn, the Indus flowing), date ribbon, where he teaches, about (with the crest), the battles (3D field gun + plans), the Paper 2 atlas (rivers & dams, minerals & energy, cities & ports, peaks & passes), courses, the 1707–1999 era carousel, results and reviews, PST Lab, AI Paper Checker, student & parent portal (live lectures, protected notes, parent alerts), Verge (his college), past papers since 2004, life gallery, FAQ, booking form (opens WhatsApp), chatbot.

## Switch on the AI checker

In Vercel → Project → Settings → Environment Variables:

| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic API key (required) |
| `STUDENT_CODES` | Class codes Sir Hamza hands out, comma-separated, e.g. `VERGE26,ONLINE26` (required) |
| `AI_MODEL` | Optional, default `claude-haiku-5-5` (low cost) |
| `AI_TEST_MODEL` | Optional, model for tests |
| `CHECKER_OFF` | Optional, `1` pauses the checker |

Optional: `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` save every check to a `checks` table so Sir Hamza can review tests (same table as in the Shahzaib Latafat site's README). Until the key and codes are set, the site says the checker is being switched on; the sample still works.

The checker marks 4-mark questions point by point and 7/14-mark and source questions by levels of response, checks every date and name, and returns the mark, what earned it, what was missing and a model answer.

## Check before going live

0. Confirm the PhD (field and university) shown under Qualifications, and that the battle plans and atlas facts read the way he teaches them. The map follows the world-atlas border; add the disputed-territory treatment for Kashmir if he wants Pakistan's official map.

1. Sample marked answer, key dates, flashcards, timeline and quiz facts were written for this site; Sir Hamza may want to read them once.
2. Fees aren't listed (shared on WhatsApp, as before).
3. Share image: `og.jpg`. App icons: `icon-*.png`, `favicon.ico`.
