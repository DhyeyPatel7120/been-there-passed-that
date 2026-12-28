# Been There, Passed That

Free, no-login certification notes from people who already sat the exam: notes (clean or handwritten), practice questions, a timed mock exam and flashcards.

Plain HTML, CSS and JavaScript. No build step, no backend. Practice progress is stored in each visitor's browser (localStorage).

## Structure

```
index.html            home page (lists certifications from assets/certs.js)
method.html           how to study for any certification with Claude
404.html
assets/
  site.css            design system
  hand.css            handwritten notebook mode for notes pages
  site.js             site name, header/footer, icons, theme, visitor counter config
  certs.js            registry of certifications shown on the home page
  quiz.js             practice + mock exam engine (any certification)
  flashcards.js       flashcards engine (any certification)
  notes.js            clean/handwritten switch, reading progress
certs/<id>/
  index.html          overview
  notes.html          the notes
  practice.html       practice + mock exam
  flashcards.html     flashcards
  data/cert.js        exam config: domains, weights, mock mix, pass mark
  data/questions-*.js question bank (option 0 is correct; the quiz shuffles)
  data/flashcards.js  flashcard deck
```

## Adding a certification

1. Copy `certs/ccarf/` to `certs/<new-id>/`.
2. Edit `data/cert.js` (id, code, name, domains, weights, `mockMix`, pass mark).
3. Replace `data/questions-*.js` and `data/flashcards.js` with the new content, and the body of `notes.html`.
4. Update the titles and descriptions in the four HTML files.
5. Add an entry to `assets/certs.js`. It appears on the home page automatically.

## Visitor counter

Set `goatcounter` in `assets/site.js` to your GoatCounter site code. In GoatCounter settings, enable "Allow adding visitor counts on your website" to show the public count in the footer. GoatCounter uses no cookies.

## Run locally

```
python3 -m http.server 8765 --directory .
```

Unofficial study material, not affiliated with or endorsed by any exam provider.
