# Andre Babilonia · Portfolio

Personal portfolio of **Jan Andre T. Babilonia**, web application developer and IT support (TESDA CSS NC II).

Live site: https://janandre442.github.io/portfolio/

Built with plain HTML, CSS and JavaScript. No framework and no build step. The 3D background uses three.js and smooth scrolling uses Lenis, both loaded from a CDN. Hosted free on GitHub Pages.

## Folder structure

```
portfolio/
├── index.html          Page structure (sections and their content slots)
├── README.md           This file
├── .nojekyll           Tells GitHub Pages to serve files as they are
├── assets/
│   ├── images/         Photos and project screenshots
│   └── icons/          Favicon (browser tab icon)
├── css/                Loaded in this order, responsive.css stays last
│   ├── base.css        Colours (light + dark), fonts, buttons, glass cards
│   ├── sections.css    Header, hero, projects, experience, stack, certification, clients, terminal, contact, footer
│   ├── animations.css  Scroll animations, split-screen project, motion system
│   ├── cursor.css      Circuit cursor (mouse users only)
│   └── responsive.css  Tablet and phone layouts
└── js/
    ├── config.js       YOUR CONTENT: email, links, projects, clients, experience, skills
    ├── main.js         Site behaviour: theme, smooth scroll, filters, forms, terminal, animations, cursor
    └── scene3d.js      3D chip and circuit-board background (three.js)
```

## Common edits

| I want to…                         | Edit this                                              |
|------------------------------------|--------------------------------------------------------|
| Change my email or social links    | `js/config.js` → `SITE`                                |
| Add or edit a project              | `js/config.js` → `PROJECTS` (screenshot in `assets/images/`) |
| Add a client                       | `js/config.js` → `CLIENTS`                             |
| Update experience or skills        | `js/config.js` → `EXPERIENCE`, `STACK`                 |
| Change the headline or section text| `index.html`                                           |
| Change colours                     | `css/base.css` → the `:root` and `[data-theme=dark]` blocks |
| Turn on Formspree for the forms    | `js/config.js` → `formspreeId`                         |

`config.js` is plain data. Keep the quotes, commas and brackets exactly as they are when you edit it.

## Preview locally

Open the folder in VS Code and click **Go Live** (Live Server extension).
Double-clicking `index.html` is not enough: browsers block the 3D script when a page is opened straight from a file.

## Publish

1. Save your changes.
2. In VS Code's **Source Control**, write a short message and click **Commit**.
3. Click **Sync Changes**. GitHub Pages updates the live site in about a minute.

## Credits

- [three.js](https://threejs.org) (MIT) for the 3D background
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT) for smooth scrolling
- [Simple Icons](https://simpleicons.org) (CC0) for the GitHub and Facebook icons
- Fonts: Sora and Inter from Google Fonts
