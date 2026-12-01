# maxtorop.github.io

My academic homepage. It's a small custom [Jekyll](https://jekyllrb.com/) site;
GitHub builds and publishes it automatically.

## Publishing changes

Edit files on GitHub (or locally and push) on the `master` branch. The
**deploy** workflow in `.github/workflows/deploy.yml` builds the site and pushes
the result to the `gh-pages` branch, and the live site updates a minute or two
later. Watch progress under the repo's **Actions** tab. If a build fails, the
live site stays as it was.

## Common edits

| To change… | Edit |
| --- | --- |
| Bio | `index.md` |
| Name, role line, email, social links, résumé link | `_config.yml` |
| News | add a file to `_news/` (copy an existing one; only the `date` and text matter) |
| Papers | `_bibliography/papers.bib` (see below) |
| Résumé | replace `assets/pdf/MaxToropResume.pdf` |
| Photo | replace `assets/img/headshot.jpg` (square, ~600px) |
| Colors and fonts | the `:root` block at the top of `assets/css/main.css` |
| Header background effect | `hero_effect:` in `_config.yml` (`scatter`, `dots`, `field` or `none`) |

### Papers

Every entry in `papers.bib` shows on `/publications/`. Extra fields the site
understands (they're stripped from the BibTeX visitors copy):

- `selected={true}`: also show it on the home page
- `preview={file.jpg}`: a figure from `assets/img/publication_preview/`
  (wide figures look best; ~1200px wide JPG keeps the page fast)
- `arxiv={2608.02957}`, `code={...}`, `poster={...}`, `html={...}`, `pdf={...}`
- `abbr={...}`: a short venue label, if the booktitle/journal is long

The "bibtex" toggle under each paper shows its `papers.bib` entry. To show a
different citation instead (say, the one Google Scholar gives), paste it into
`_data/citations.yml` under the paper's key; that file explains the format.

## Writing a blog post

1. Add a Markdown file to `_posts/` named `YYYY-MM-DD-short-title.md`.
2. Start it with front matter:

   ```yaml
   ---
   title: "My post title"
   description: "One-line summary shown in post lists and link previews."
   math: true   # only if the post has equations
   ---
   ```

3. Write Markdown below it. Equations go between `$$ ... $$` (inline or on
   their own line); fenced code blocks get syntax highlighting; images go in
   `assets/img/` and are referenced as `![alt text](/assets/img/name.png)`.

`_drafts/starter-post.md` shows all of this in one place and isn't published.
Once the first post exists, a "Writing" link appears in the nav and recent posts
show on the home page. Posts live at `/blog/YYYY/short-title/` and there's an RSS
feed at `/feed.xml`.

## Previewing locally (optional)

Needs Ruby 3.x. From the repo folder:

```sh
bundle install
bundle exec jekyll serve --drafts   # --drafts also shows _drafts/
```

then open http://localhost:4000.
