# Sir Hamza Ali Polani · Pakistan Studies

Website for Sir Hamza Ali Polani (HMA), O Level 2059 and IGCSE 0448 Pakistan Studies teacher in Karachi and online.
Live at **https://hamza-polani.nexlyr.solutions**. Designed and built by Nexlyr Solutions.

## What's on the page

`index.html` is the page; styles, scripts, fonts and images are separate files under `assets/` so it loads fast. Paper-and-ink design (from hashir.nexlyr.solutions) in Verge navy, Mughal sandstone and saffron, with a dark theme. No CDN libraries: Three.js and fonts are served from the repo.

- `assets/css/site.css` · `assets/js/site.js` (all behaviour) · `assets/js/data.js` (results, reviews, PST Lab, past papers) · `assets/js/school3d.js` (3D Verge campus) · `assets/img/folio/` (hand-tinted pencil plates, drawn in code)
- Bottom dock is the main navigation; on phones the extra links sit under More.
- Student & parent portal: signs in with the same class codes as the AI checker (`STUDENT_CODES`). Attendance, confirmed test marks and homework are sample data until a Supabase table feeds them.

- Warm-up quiz while the site loads (Pakistan Studies questions), 3D background with a globe, crescent, star and minaret shapes
- Hero with his portrait and a rotating key date (1906, 1916, 1929, 1930, 1939, 1940, 1947, 1960)
- Where he teaches: Verge (Director), The Professionals, Alpha, Wahaj Hussain, DM Public School; previously The City School and Beaconhouse
- About, figures (6,000+ A*/A, 3,500+ B, 10,000+ students, 12+ years, as published by Sir Hamza)
- Courses: 2059 Paper 1, 2059 Paper 2, IGCSE 0448; the five-step method
- **Results**: all 22 published result sheets, filter by year, full-size viewer
- **Reviews**: the 10 published student reviews with the "what students mention" bars
- **PST Lab**: which-came-first timeline drill (1707–1999), key-figure flashcards, answer builder (4/7/14 marks, with a live checklist and "mark it with the AI checker"), Paper 2 quiz, command-word guide
- **AI Paper Checker**: how it works, a tappable marked sample (Lucknow Pact, 4 marks), practice vs test, and the checker itself (student code, photos/PDF or typed answer)
- **Past papers**: every 2059 session since 2004 from cambridgepsttutor.com, plus his free notes
- Life with Sir Hamza (24 photos), YouTube/Instagram/Facebook, FAQ, booking form (opens WhatsApp), app install, chatbot

Old page URLs (/about, /courses, /results, /life, /resources, /contact) redirect to the matching section (`vercel.json`).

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

1. Sample marked answer, key dates, flashcards, timeline and quiz facts were written for this site; Sir Hamza may want to read them once.
2. Fees aren't listed (shared on WhatsApp, as before).
3. Share image: `og.jpg`. App icons: `icon-*.png`, `favicon.ico`.
