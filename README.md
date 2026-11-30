# Short Sleep and Chronic Disease in Massachusetts

DS4200 final project. We use CDC PLACES census-tract estimates for Massachusetts
to look at how the share of adults who sleep less than 7 hours relates to
chronic conditions like depression, obesity, diabetes, and heart disease.

**Live site:** _add GitHub Pages link once published_

## Folder layout

| Folder / file | What goes there |
|---|---|
| `index.html`, `style.css` | The website (GitHub Pages serves `index.html`) |
| `data/` | Datasets. Don't edit the original CSV; save cleaned versions as new files |
| `python/` | One `.py` file per Altair chart, plus `theme.py` (shared colors) |
| `charts/` | Exported Altair charts (`.html` / `.png`) that the website embeds |
| `d3/` | D3 JavaScript files |
| `docs/` | Design explanation + peer review response (the required Word doc) |

## Who owns what

| Member | Charts / sections |
|---|---|
| Menghistab | |
| | |
| | |

## Workflow rules

1. **Pull before you start working.** Every time.
2. Commit small, with clear messages ("add depression scatter").
3. Only edit your own chart files. Coordinate before editing `index.html` or `style.css`.
4. Use the colors in `python/theme.py` (Altair) and `d3/theme.js` (D3) so every chart matches.
5. Altair charts get saved into `charts/` by their script, so re-run your script after changes.

## Requirements checklist

- [ ] 5+ visualizations, all different chart types
- [ ] 3+ made with Altair
- [ ] 1+ made with D3
- [ ] 1+ map (our data is geospatial)
- [ ] Mix of static and interactive
- [ ] 3+ different kinds of interaction
- [ ] Every chart: title, axis labels, legend, takeaway paragraph
- [ ] 3+ charts with customized color/shape/layout
- [ ] Intro, data section, 2+ reference links, findings summary
- [ ] Word doc: design explanation per chart + peer review response
- [ ] Site published on GitHub Pages
