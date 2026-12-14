# ConstructScope

**[Live Demo ↗](https://zhuolinli-jolin.github.io/ConstructScope-demo/)** · [Look inside the model](https://zhuolinli-jolin.github.io/ConstructScope-demo/?view=inside) · [Wording study](https://zhuolinli-jolin.github.io/ConstructScope-demo/?view=wording) · [Download offline](https://github.com/ZhuolinLi-Jolin/ConstructScope-demo/releases/tag/v0.1.1)

[简体中文](README.zh-CN.md) · v0.1.1 · Live Demo

<img src="docs/images/qr.png" alt="Scan to open the demo" width="150">

[Download QR as SVG](docs/images/qr.svg) · [High resolution PNG](docs/images/qr.png)

**Two AI respondents pick the same top answer. What changes inside the model?**

ConstructScope lets survey designers compare answers across personas, wording and option order, then explore vocabulary readouts layer by layer. The three reports use recorded **Qwen3.5-4B** experiments. The live site loads additional layers on demand. An offline edition embeds every layer in a single HTML file.

## Start with one question

Open the live demo above, or extract the repository and open [web/index.html](web/index.html) in a browser. No installation, API key or model download is needed.

> It is generally more important for children to learn to think for themselves than to learn good manners.

On **S05**, “Agree” ranked first for both parent prompts. Its normalized probability was **32.54%** for the factory worker and **43.60%** for the engineer who manages a team.

![S05 showing the two answers and the layer 21 vocabulary differences](docs/images/explorer.png)

1. Select **Look inside the model**. On layer 21, select *doubted* or *reasoned* to compare the two option orders.
2. Switch to **Across items** to see which differences recur. **Baseline adjusted** subtracts the average gap on the other 14 questions.
3. Press **Play** to follow the rankings across 32 layers. Open the full report to compare response distributions and projected signals.

The readouts measure relative token probabilities at the last prompt position. Layer 21 was selected after inspection. The two prompts also differ in management responsibilities.

## What changes when the prompt echoes the scale?

The average agreement gap between positive and negative cues was **0.43 points** with *support / oppose* and **0.79** with *agree / disagree*. Select either row to inspect the prompts. The intervals describe each gap separately.

![Two mean differences and their 95% intervals on a shared scale](docs/images/wording.png)

## Design and inspect

- **Design** lets you edit templates, import CSV items, check prompts and download `study.json` before refreshing.
- **Reports** supports group comparisons, item and order filters, result imports and CSV, SVG and PNG exports.
- **Methods** includes the three result files. The demo replays recorded experiments. Running a new model experiment requires a separate inference pipeline.

## Build and verify

Use Node.js 22 from the repository root. No dependencies to install.

```sh
node build.cjs
node --test
```

[Data sources](docs/data_sources.md) · [Experiments](docs/experiments.md) · [Methods](docs/methodology.md) · [Reproduction](docs/reproducibility.md) · [Limitations](docs/limitations.md)

[Changelog](CHANGELOG.md) · [Citation](CITATION.cff) · [Usage terms](NOTICE.md)
