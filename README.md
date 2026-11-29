# Sir Hamza Ali Polani · Pakistan Studies

Website for Sir Hamza Ali Polani (HMA), O Level 2059 and IGCSE 0448 Pakistan Studies teacher in Karachi and online.
Live at **https://hamza-polani.nexlyr.solutions**. Designed and built by Nexlyr Solutions.

## What's on the page

Seven pages: `index.html` (home), `timeline.html` (every event 1707–1999), `lab.html` (PST Lab), `geography.html` (Geography Lab), `checker.html` (AI paper checker), `portal.html` (student & parent sign-in) and `papers.html` (past papers). Vercel serves them at clean URLs (`/timeline`, `/lab`…). Styles, scripts, fonts and images are separate files under `assets/` so it loads fast. No CDN libraries: Three.js, Lenis smooth scroll and the fonts are served from the repo.

Design (29 Nov 2026): gallery white with a rich chocolate brown, faint ruled grid, and a second Ink theme (espresso black, latte accents) on the switch in the nav. Bodoni Moda headings, Instrument Sans body and tracked caps labels, IM Fell italic for captions. Pill buttons whose fill grows from the cursor, with an arrow disc. The 3D canvases bleed past their boxes so the models never get cut at an edge.

- `assets/css/site.css` · `assets/js/site.js` (all behaviour, including the atlas layers and 3D tilt) · `assets/js/data-more.js` (eras, timeline events, Paper 2 topics, quiz, map drill) · `assets/js/lenis.min.js` · `assets/js/data.js` (results, reviews, PST Lab, past papers) · `assets/js/scenes3d.js` (3D relief map + bronze field gun)
- `assets/img/relief/` relief texture, heightmap and neighbour outlines, baked from real borders (world-atlas / Natural Earth); `assets/js/pk-outline.json` is Pakistan's border for the 3D slab
- `assets/img/plates/` schematic battle plans (Plassey 1757, Panipat 1761, Delhi 1857, Chawinda 1965) in two layers each, so the armies lift off the map in 3D, plus a full plan for the lightbox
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

## Demo portal (`/dashboard`)
A working student + parent portal on sample data kept in the visitor's browser (labelled "Demo data"), modelled on the EVO Institute portal.
- Open from `/portal` ("Try the demo portal"), with `/dashboard?demo=student` or `?demo=parent`, or sign in with the code `HMA-DEMO`.
- Student: overview, live lecture + recordings, AI checks, results, timetable, watermarked notes, rank, fees (slip upload), notices, profile.
- Parent: overview with child switcher, results, attendance, fees, notices, message Sir Hamza.
- Code: `assets/js/app.js` (data shapes in `seed()`; a real backend replaces `HMADB`), styles in `assets/css/app.css`.
