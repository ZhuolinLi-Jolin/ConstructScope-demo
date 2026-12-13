# Offline reproduction

Use Node.js 22 in a clean checkout. Run `node build.cjs`, `node --test` and `git diff --exit-code -- web/index.html`. The last command should print nothing. Pull requests run checks only. Successful checks on main publish the site directory via GitHub Actions.

The [builder](../build.cjs) embeds the [data files](data_sources.md), scripts and styles in one HTML file. Tests recompute all 16 pairs of group differences from the bundled rows, check S05 and verify the readout arrays and embedded data. Results are rounded, so the tests allow small numerical differences.

To inspect the examples, open [the page](../web/index.html), switch the S05 token views and play the layers. Select either wording contrast, then open the report. Download a result from Methods and import it from Home. An imported report contains its own summary data. The separate layer-by-layer vocabulary explorer is attached to the built-in persona example.

For a new design, import CSV with `id,text,keying`. Use a unique ID per item, 1 for positive, -1 for reverse and 0 for unscored. Export the study before reloading.

These steps reproduce the viewer and verify recorded contrasts. Re-running inference or rebuilding projections and candidate lists from hidden states requires research assets outside this distribution.


## Live build

The build also writes `site/index.html` with the initial layer and survey summaries. Opening the vocabulary panel requests the other 31 layers from the same origin. A failed download can be retried while layer 21 stays available. The three complete reports are downloaded on request. User files are processed in browser memory. The host receives standard web requests for public files.

Only the six allowlisted site assets are deployed. The offline file requires no network access. Add `?lang=zh` for Chinese and `?view=inside` or `?view=wording` for direct navigation. Combine options with `&`.
