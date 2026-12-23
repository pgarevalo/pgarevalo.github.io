# Pablo Garcia Arevalo — Personal Blog

Personal technical blog built with [Astro](https://astro.build/) and [Tailwind CSS](https://tailwindcss.com/), deployed to [pgarevalo.github.io](https://pgarevalo.github.io/) via GitHub Actions.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:4321` to preview locally.

## Creating a New Post

Add a Markdown file in `src/content/posts/YYYY-MM-DD-your-post-slug.md`:

```yaml
---
title: "My Post Title"
date: 2026-12-09
description: "Short summary of the post."
categories: ["Storage"]
tags: ["netapp", "linux"]
---
```

Push to `master`/`main` and GitHub Actions will automatically build and deploy to GitHub Pages.
