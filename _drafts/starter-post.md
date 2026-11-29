---
title: "A starter post"
description: "What a post looks like on this site: headings, math, code and figures."
math: true
---

This is a draft, so it doesn't appear on the live site. To publish a post, add a
file to `_posts/` named like `2026-12-01-my-post.md` (date first, then a short
slug). Everything below the front matter is ordinary Markdown.

## Writing

Paragraphs, **bold**, *italics*, [links](https://arxiv.org/abs/2608.02957) and
`inline code` work as you'd expect. Footnotes too.[^1]

> Block quotes look like this.

- Bullet lists
- with a few items

## Math

Set `math: true` in the front matter, then use double dollar signs. Inline:
$$h' = h + \alpha\,\mu$$ steers a hidden state $$h$$ along a direction $$\mu$$.
On its own line:

$$
s(\alpha) = \big\langle\, h_\ell(x;\, \alpha\mu),\; v \,\big\rangle
$$

## Code

```python
import torch

def steer(hidden: torch.Tensor, direction: torch.Tensor, alpha: float = 4.0):
    """Add a scaled steering vector to every token's hidden state."""
    return hidden + alpha * direction / direction.norm()
```

## Figures

Put images in `assets/img/` and reference them like this:

![Regular vs. inverted steering vectors](/assets/img/publication_preview/ISV.jpg)

Images get a white backing so matplotlib figures stay readable on the dark page.

[^1]: Like this one.
