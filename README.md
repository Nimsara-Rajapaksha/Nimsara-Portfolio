# Nimsara Rajapaksha · Portfolio

Static HTML5, CSS Grid/Flexbox and plain JavaScript. Open the project folder in VS Code, right-click index.html and choose **Open with Live Server**. No install or build step for the site.

The original portrait, About cards, timeline, mobile navigation and theme switch remain. The site adds system theme detection, saved preferences, scroll indicators, reduced-motion support, interactive hero, skills, filtered collections, expandable reading and a photo viewer.

## File guide

- index.html holds the public profile, About, education, leadership, contact links and metadata. Update repeated social links and JSON-LD together. Copy a timeline li to add education. Only the current entry gets aria-current. Edit the Beyond Technology articles for leadership roles.
- style.css defines the light palette in :root and overrides it in [data-theme="dark"]. Check contrast in both after changing colors.
- script.js controls navigation, animation, rendering and validation. The paths array supplies inline card icons in display order.
- content.js holds settings and collections. Save and reload after editing. Add skills to the relevant group's second array. Update the separate proficiency sentence in index.html only when appropriate.
- assets/nr.svg is the favicon. Keep the portrait in assets/images/profile.jpeg and project media under assets/images/projects/.

## Adding content

Replace empty arrays inside portfolio in content.js. These are field templates only. Fill in real values before adding records. Use unique IDs without spaces, relative local paths and full HTTPS external links. Omit unavailable fields. Text is displayed literally.

```js
projects: [{
  id: "unique-slug", title: "", description: "", category: "", status: "", date: "",
  cover: "", coverAlt: "", technologies: [],
  screenshots: [{src: "assets/images/projects/file.webp", alt: ""}],
  study: {
    Overview: "", Problem: "", Objectives: [], Solution: "",
    "Technical architecture": "", Implementation: "", Features: [],
    Challenges: "", "Lessons learned": "", "Future improvements": []
  },
  github: "", demo: ""
}],
articles: [{
  id: "article-slug", title: "", date: "", category: "", cover: "", coverAlt: "",
  description: "", readTime: "", tags: [], body: ""
}],
photos: [{
  src: "assets/images/photo.webp", title: "", caption: "", category: "", alt: "", date: ""
}],
```

Repeat screenshot objects for additional views and describe each image in alt. Study keys become headings. Use strings for paragraphs and arrays for bullet lists. For a separate static article use url instead of body. Category filters appear with two or more categories. The blog stays hidden until you add articles. Photography stays hidden until populated.

For employment, internships or freelance work, add objects like `{title: "", date: "", description: ""}` to extras.Experience, with organization and icon ("code" or "trophy"). Use the same format for extras.Certifications (including training) and extras.Achievements (including awards). Empty groups stay hidden.

## Before launch

1. Review assets/documents/Nimsara-Rajapaksha-CV.pdf before publishing. Replace this file to update the CV and set cv.enabled to false to hide the download in the interactive site.
2. Leave endpoint empty for email-only contact. For direct submission set it to a public HTTPS service URL accepting multipart POST fields name, email, subject and message. Configure CORS, server validation and spam protection. Use a service returning 2xx only on acceptance. Never put secrets in site files. Test errors and acceptance before publishing.
3. Choose a host. Serve the root folder unchanged on GitHub Pages, Netlify or Vercel with no build command. Include all assets and check filename case. Once the production URL is known, add canonical, og:url, absolute preview image metadata and a sitemap using the real address.
4. Test keyboard navigation, both themes, touch layouts and all real links. Dynamic collections and the form require JavaScript. The email link works without it.

### FinTrack preview
Serve the fintrack/ folder alongside the portfolio. The demo opens fictional data in memory, without the standalone app’s database or offline installation. Reload to reset the sample ledger. Exit demo returns to Projects.
