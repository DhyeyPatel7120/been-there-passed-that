# CCAR-F Study Kit

A free, no-login static site for the Claude Certified Architect – Foundations (CCAR-F) exam:

- `index.html`: home page and how to use the site
- `revision.html`: one-page revision guide for all 5 domains
- `practice.html`: practice by domain, timed 60-question mock exam, retry-mistakes mode
- `method.html`: how to use Claude to study for any certification, with copy-paste prompts
- `assets/questions-1.js`, `assets/questions-2.js`: the question bank (option 0 is the correct one; the quiz shuffles options)

Plain HTML, CSS and JavaScript. No build step, no backend. Progress is stored in the visitor's browser (localStorage).

Run locally: `python3 -m http.server 8765 --directory .` and open http://127.0.0.1:8765

Unofficial study material, not affiliated with or endorsed by Anthropic.
