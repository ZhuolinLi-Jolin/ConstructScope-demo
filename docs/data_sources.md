# Data sources

All files below are local. The recorded model and tokenizer revision is `851bf6e806efd8d0a36b00ddf55e13ccb7b8cd0a` for `Qwen/Qwen3.5-4B`. The model saw English prompts. Chinese text is provided for display.

| File | Contents |
| --- | --- |
| [Parent personas](../data/identity.results.json) | Persona instructions, item keying, response probabilities and contrasts |
| [Wording](../data/wording.results.json) | Four majority cues plus the neutral prompt |
| [Majority opinion](../data/majority.results.json) | Subset of the wording observations with its own default comparison |
| [Vocabulary](../data/token_readouts.json) | Layer-wise shortlists prepared from the persona runs |
| [Keywords](../data/keywords.json) | Terms for the editor’s wording check |

The two result schemas are `constructscope.study/1` for designs and `constructscope.results/1` for reports. Each report embeds its design. The measurement fields include normalized answer probabilities, recorded agreement scores, scaled concept projections and the top 200 vocabulary entries averaged over layers 11–32. Controls and English prompts can be inspected directly in `study.conditions`.

The persona readouts use a Jacobian lens for intermediate layers and the model output at the final layer. Concept projections follow the persona-vector approach credited in the Methods view. Those projections and the token readouts are separate measurements. See [methods](methodology.md).
