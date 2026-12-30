# Vaibhav Sharma — Data Analytics Portfolio

A responsive, static personal portfolio built with **HTML5**, **CSS3**, **Tailwind CSS v4**, and lightweight vanilla JavaScript.

## Highlights

- **Mobile-first responsive layout** tested from `320px` phones through wide desktop screens.
- **Left-side slide-out hamburger drawer** on mobile views with animated icon morph, backdrop blur, active section highlight, focus trapping, and Escape-to-close.
- **Full Data Analytics sections**: Hero portrait + KPI card, career impact strip, About & philosophy, Experience timeline, filterable Tools & Technical Stack (12 tools + foundations), filterable Case Study Projects with interactive SQL/DAX/Python modal viewer, Education & Certifications, Testimonials with avatar portraits, Contact form with copy-email button, and a printable Resume Summary modal.
- **Tailwind CSS v4 build pipeline** (`src/input.css` → `assets/css/output.css`) so the site works cleanly offline, on GitHub Pages, or on Vercel with zero runtime CDN dependency.

## Folder Structure

```text
vaibhav-portfolio/
├── index.html
├── favicon.svg
├── package.json
├── src/
│   └── input.css              # Tailwind CSS v4 entry (@import "tailwindcss" + @theme)
├── assets/
│   ├── css/
│   │   ├── output.css         # Compiled Tailwind CSS v4 stylesheet
│   │   └── custom.css         # Left drawer transitions, reveals, charts & print styles
│   ├── js/
│   │   └── main.js            # Drawer, scrollspy, filters, modals, counters & form
│   └── images/                # Local avatar portraits & workspace imagery
└── public/                    # Self-contained deployable static folder (Vercel / GitHub Pages)
    ├── index.html
    ├── favicon.svg
    ├── robots.txt
    └── assets/                # Synced CSS, JS, and avatar images
```

## Updating Content

Replace sample personal details in `index.html` and `assets/js/main.js`:
- Name, headline, location, email (`vaibhav.sharma.analytics@gmail.com`), and LinkedIn/GitHub URLs
- Experience employers, dates, and quantified metrics
- University name, scores, and credential IDs
- Contact form backend (currently displays a client-side confirmation toast)

## Rebuilding Tailwind CSS v4

After changing Tailwind utility classes in `index.html` or `assets/js/main.js`:

```bash
npm run build
```

For live editing:

```bash
npm run watch
```
