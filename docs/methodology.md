# Reading the measurements

## Response scores

Each row stores the five normalized option probabilities in ascending score order. The home page averages probabilities across orders and shows the highest one. The report computes expected agreement as the sum of score times probability. Matching top choices can therefore have different expected scores.

Average both orders within an item, then compare B minus A. The persona score reverses six items with 6 − score and skips three neutral items. Wording and majority comparisons use all 15 agreement scores. The recorded 95% intervals use 1,000 paired item bootstrap resamples with seed 0.

The home chart compares support minus oppose (0.4335) with agree minus disagree (0.7903). The difference is 0.3568 points, or 82.31% relative to 0.4335. The two drawn intervals refer to the individual contrasts. The takeaway line adds a paired item bootstrap interval for the difference between the gaps, computed in the page (1,000 resamples, seed 0). The two prompt pairs also differ in the noun (“this view” vs “this statement”), so the difference cannot be attributed to the verb alone.

## Internal signals

The recorded signal projects the final prompt state onto a conformity–autonomy direction. Each layer is divided by the sample standard deviation of the corresponding projection over 180 reference runs, without mean centering. The denominators are included in `meta.reference_sd`. The report averages layers 11–32 and all 15 items, including neutral items, without reversing signs. The two-stage figure compares layers 11–21 with layers 28–32 and shows paired item bootstrap intervals for each stage and for their difference, computed in the page (1,000 resamples, seed 0). The reference set is larger than the subset displayed in the majority reports.

## Vocabulary readout

At each of 32 layers the explorer considers the last prompt position. For layers 1–31 a Jacobian lens transforms the representation before normalization and vocabulary projection. Layer 32 uses the final output directly. Weights are displayed in parts per million. The per-item arrays store worker forward, worker reverse, engineer forward and engineer reverse, in that order.

- **This item** ranks shortlisted tokens by their probability gap. The default list requires matching directions in the two orders and filters prompt terms, formatting and known fragments.
- **Across items** averages differences over both orders and all 15 questions. A token must favor the same side under both orders on at least 12 questions.
- **Baseline adjusted** subtracts the mean gap over the other 14 questions separately for each order.

Tokens reflect the model’s associations with each persona prompt and may include stereotypes; they do not describe real people. Vulgar tokens are masked on screen (for example d**k); the data files keep the raw tokens. Each side shows up to three tokens from a shortlist of up to twelve. Changing order reranks the shortlist. Bars rescale within each layer. Use numerical gaps for comparisons between layers. The report’s separate summary vocabulary uses averages across layers 11–32.
