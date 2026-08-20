---
description: "Use when creating HTML and CSS files. Enforces semantic HTML5, plain CSS with utility classes, and one-to-one file correspondence for simple, maintainable code infrastructure."
applyTo: ["**/*.html", "**/*.css"]
---

# HTML & CSS Code Infrastructure

## HTML Structure

- **Use semantic HTML5 elements** (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`, etc.)
- **Avoid divitis**: Use semantic elements instead of excessive `<div>` wrappers when appropriate
- **Meaningful IDs and classes**: Use descriptive names that reflect content or purpose, not appearance
- **Accessibility first**: Include `alt` attributes on images, proper heading hierarchy, `role` attributes where needed
- **Minimize nesting**: Keep the DOM tree shallow for clarity and performance

Example:
```html
<main class="article-container">
  <article class="post">
    <header class="post-header">
      <h1 class="post-title">Article Title</h1>
      <time class="post-date" datetime="2026-08-20">August 20, 2026</time>
    </header>
    <section class="post-content">
      <!-- Content here -->
    </section>
  </article>
</main>
```

## CSS Approach

- **Plain CSS only**: No preprocessors (SASS/LESS) to keep infrastructure simple
- **Utility classes**: Use a minimal set of reusable utility classes (spacing, sizing, text utilities)
- **Custom properties**: Leverage CSS variables for colors, spacing units, and typography
- **Mobile-first**: Start with mobile styles, scale up with `@media` queries
- **Single responsibility**: Each class should have one clear purpose

Example utilities:
```css
/* Spacing utilities */
.m-0 { margin: 0; }
.p-1 { padding: 0.5rem; }
.mt-2 { margin-top: 1rem; }

/* Display utilities */
.flex { display: flex; }
.grid { display: grid; }
.hidden { display: none; }

/* Text utilities */
.text-center { text-align: center; }
.font-bold { font-weight: bold; }
.text-sm { font-size: 0.875rem; }
```

## File Organization

- **One-to-one correspondence**: Each HTML file has a matching CSS file (e.g., `index.html` ↔ `index.css`)
- **Naming convention**: Use lowercase with hyphens (e.g., `product-page.html`, `product-page.css`)
- **Centralized variables**: Create a `globals.css` or `variables.css` for shared custom properties and utility classes
- **Keep CSS focused**: CSS files should style only their corresponding HTML file (plus shared globals)

File structure example:
```
/project
  ├── index.html
  ├── index.css
  ├── product-page.html
  ├── product-page.css
  ├── globals.css        # Shared utilities, variables, reset
  └── assets/
      └── images/
```

## Best Practices

1. **Link CSS in `<head>`**: Place all stylesheets in the document head before closing tag
2. **Avoid inline styles**: Use external CSS only; never use `style=""` attributes
3. **Comment complex rules**: Add brief comments for non-obvious styling logic
4. **DRY principle**: Extract repeated styles into utility classes or component classes
5. **Test responsive design**: Ensure layouts work at multiple viewport sizes
