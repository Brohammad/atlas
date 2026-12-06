# Traditional ML track

The 12-module inventory in `lib/classical.ts` is a topic list. This document is the curriculum. Only the units in the first section exist. Everything after "Not built" is a sequence decision, not a pile of unwritten lessons.

## Playable now

Math for these units is implemented and tested. Formulas below match the code. Loss is the sum of squared errors, `(ŷ − y)²`, not the mean, except where a station says otherwise.

### Fit a line — `/beginner` — `lib/line.ts`

Model `ŷ = w x`. No bias. Points `(1, 1), (2, 3), (4, 6)`.

| Station | Objective | Misconception the distractors encode |
|---|---|---|
| Error | Square one miss | Report the signed miss, or the label |
| Total | Sum three squares at `w = 1` (loss 5) | Average them, or ignore a point |
| Source | Attribute the loss at `w = 1.5` | "Every point has loss" or "larger x has the loss" |
| Weight | Keep the weight with the smaller sum | Prefer an exact point, or a larger weight |
| New point | Score `(2, 2)` on its own | Reuse the training loss |
| Search | Follow the direction that reduces the loss | Random search, exact hits, or the average of tried weights |

Prerequisite: none. This is the real start of the track. Outcome: the learner can score a weight and say why trying weights at random is the wrong search.

### Gradient descent — `/lab` — `lib/descent.ts`, `lib/lesson.ts`

Bowl `L(w) = (k/2) (w − μ)²`, gradient `k (w − μ)`, update `w ← w − η ∇L`. Stable when `0 < η < 2/k`. For `L = w²`, `k = 2`, so the stable rates are `(0, 1)`. Rate `1.5` multiplies the error by `−2` and produces `1, −2, 4, −8`.

Stations: pre-check, one-step prediction, a 10-step experiment on a flat bowl and a steep bowl, debug of that diverging walk and of an ascent update, a restricted step function, post-check, and an unseen bowl inside the apply stage. A seven-day retention bowl remains in `lib/descent.ts` for tests only; it is not a navigable station, and `retention_run` is not emitted by the lab UI.

Prerequisite we want: Fit a line. Prerequisite we enforce: none. Outcome: the learner can tell a long step from an uphill step, and can write the update.

### Bias and one step — `/classical/regression` — `lib/classical.ts`

Model `ŷ = w x + b` with `w = 1`, `b = 2`, rate `0.05`. Points `(1, 3), (2, 5), (4, 7)`. Predictions `3, 4, 6`. Loss `2`. `∂L/∂w = −12`. Descent lands on `1.6`. Adding the partial lands on `0.4`. Using `−6` instead of `−12` lands on `1.3`. Holdout `(3, 6)` has squared error `1`.

The code station must return the descent value `1.6`, not merely a plausible function of `w`, `grad`, and `lr`.

Prerequisite we want: the line unit and one descent step. Outcome: the learner can push a derivative through `ŷ` and can refuse the wrong sign.

### Two inputs — `/classical/two` — `lib/two.ts`

`ŷ = w1 x1 + w2 x2 + b` at weights `1, 1, 1`, rate `0.25`. Points `(1, 1, 3), (1, 0, 3), (0, 2, 5)`. The middle point has `x2 = 0`, so it does not move `w2`. `∂L/∂w2 = −8`. Descent sets `w2` to `3`. Forgetting the factor of two yields `−4` and a different step.

Prerequisite we want: the bias unit. Outcome: the learner attributes a partial to the feature that is present.

### Residuals — `/classical/residuals` — `lib/resid.ts`

`ŷ = x + 1` on `(1, 2), (2, 5), (4, 4)` gives residuals `0, −2, +1`, squares `0, 4, 1`, sum of residuals `−1`, loss `5`. A lower line `ŷ = x` on `(1, 3), (2, 4), (3, 6)` has residuals `−2, −2, −3` and loss `17`. Raising the bias by 2 leaves loss `1`.

Prerequisite we want: a sum of squares. Outcome: the learner can tell a signed miss from a loss, name the point that owns the loss, and raise a bias that is under every label.

## Ordering critique of the 12-module inventory

The inventory lists mathematical foundations, data preparation, regression, classification, trees, neighbors and margins, unsupervised learning, dimensionality reduction, model selection, feature engineering, probabilistic models, and production, with 10 to 13 lessons each. The sum is 140. Problems:

- **Foundations as module 1** repeats calculus before a model exists. The partial in unit 1 is the first derivative the learner needs. A separate NumPy workbook does not make that partial easier.
- **Data preparation before any loss** teaches splits in the abstract. The holdout station already introduces "a new point has its own error." Leakage belongs after that, on a table where a column contains the answer, not before the first line.
- **Model selection after trees, margins, and unsupervised work** asks the learner to trust scores they have no way to doubt. The minimum earlier move is a mean baseline and one holdout, inside regression, before a second algorithm.
- **Feature engineering after model selection** is backwards for tabular work. A feature is justified when it changes a holdout error against a baseline. That is a regression unit, not a late elective.
- **Probabilistic models as their own module** splits logistic regression away from classification and splits mixtures away from clustering. Teach the probability when the loss or the decision needs it.
- **Production as a closing module** with nothing trained on data the learner did not type in by hand is a deployment diagram. Serving waits until a model is worth serving.
- **Ensembles before a single shallow tree** would hide impurity behind a library call. When that module opens, the first object is one split.
- **Dimensionality reduction before a failure caused by dimension** is a visualization. PCA opens when a distance or a linear model has already broken because of unused coordinates.

Missing from regression, and more important than any of those modules:

- A **mean baseline**, so a loss has a comparator.
- The **learning rate on this sum of squares**, so the bowl lesson is not stranded at `/lab`.
- **Feature scale** is `/classical/scale`. Unit 2 uses small integers and correctly does not pretend to teach scaling.
- **Closed form as a check** is `/classical/closed`. The normal equations define the least-squares solution. Gradient descent is a way to reach it. Teaching the formula first invites memorizing it. Teaching it never leaves the learner unable to see that iteration is not the definition.
- **Train and test as a procedure** on more than one held-out point, including a column that leaks.

Not missing, and not worth a lesson yet: logistic regression, trees, SVM, PCA, boosting, MLOps. Each is a later track decision.

## Duplication we are keeping

Fit a line and the bias unit both square an error and both score a new point. The second unit adds `b`, the chain rule, the sign of the update, and a graded step. That is a second encounter with a harder model, which is what we want. Deleting the first unit to look efficient would make the partial the first time a learner sees a squared error.

## Learning rate — `/classical/rate` — `lib/rate.ts`

ŷ = w x, no bias. Shallow point (1, 2), loss (w − 2)², start w = 4. Steep point (2, 4), loss 4(w − 2)², same best weight. Ten steps. Cleared only when the loss after step 10 is under 0.05. Rate 0.4 finishes the shallow line and overshoots the steep one. Rate 0.1 finishes both. The diagnosis trace is a different rate: 0.5 sends the steep line from 4 to −4 and the loss from 16 to 144.

The unseen line is points (1, 1) and (2, 2), loss 5(w − 1)², two runs, no hint. Rate 0.15 finishes it. Rate 0.2 finishes the steep practice line and does not finish this one.

Outcome: the learner cuts a rate because the loss got worse, and can say the steeper line was the reason.

## Mean baseline — `/classical/baseline` — `lib/baseline.ts`

Training points (1, 2), (2, 4), (3, 6). Mean baseline predicts 4 everywhere; training loss 8. Line ŷ = 2 x hits every training point; training loss 0. Holdout (4, 5): mean squared error 1, line squared error 9.

Outcome: the learner scores the mean, compares holdout loss, and refuses a line that only wins on training.

## Target leakage — `/classical/leak` — `lib/leak.ts`

Three rows with x, y, and cheat where cheat = y. ŷ = cheat gives training loss 0. ŷ = 2 x + 3 uses only x and has training loss 5. At serve time only x is available; holdout (4, 13) scores the honest line at squared error 4.

Outcome: the learner names target leakage and refuses a feature that is the label.

## Feature scale — `/classical/scale` — `lib/scale.ts`

ŷ = w1 x1 + w2 x2, no bias. Rows (1, 10, 3) and (2, 20, 6). Least-squares weights are w1 = 1 and w2 = 0.2. At the origin, ∂L/∂w1 = −30 and ∂L/∂w2 = −300. Loss is 45. Rate 0.02 steps w1 to 0.6 and w2 to 6, and the loss rises to 16588.8. Dividing x2 by 10 makes both partials −30. The same rate then moves each weight by 0.6 and the loss falls to 16.2.

Outcome: the learner divides the large column before reusing a rate that was safe for the small one.

## Closed form — `/classical/closed` — `lib/closed.ts`

Same points as the bias unit, (1, 3), (2, 5), (4, 7), model ŷ = w x + b. The normal equations give w = 9/7 and b = 2. Loss there is 2/7. The worked weights w = 1, b = 2 have loss 2. One descent step from those weights at rate 0.05 lands on 1.6, which is not 9/7.

Unseen, no bias: (1, 3) and (2, 5). Σ x y / Σ x² = 13/5. One step from 0 at rate 0.05 lands on 1.3.

Outcome: the learner treats the normal equations as the least-squares point and refuses to call one gradient step that point.

Then stop the track and run the cohort. Classification is the module after a passed G4, not the reward for finishing a document.

## Classification — chapter 1 — `/classical/threshold` — `lib/threshold.ts`

Binary labels on a single feature x. Rule: predict 1 when x ≥ 3, else 0. Training points (1, 0), (2, 0), (4, 1), (5, 1) have zero mistakes at T = 3. Threshold 2 gives one false positive on (2, 0). Threshold 5 gives one false negative on (4, 1). Holdout (3, 1) scores correctly at T = 3.

Prerequisite we want: closed form and the regression cohort gate. Outcome: the learner names a false positive and a false negative when the cutoff moves.

## Classification — chapter 2 — `/classical/confusion` — `lib/confusion.ts`

Same points and threshold rule as chapter 1. At T = 3 on training: TP = 2, TN = 2, FP = 0, FN = 0. At T = 2: FP = 1. At T = 5: FN = 1. Holdout (3, 1) at T = 3 is a true positive.

Prerequisite we want: chapter 1. Outcome: the learner fills the four cells without swapping prediction and label.

## Classification — chapter 3 — `/classical/accuracy` — `lib/accuracy.ts`

Training accuracy at T = 3 is 100%; at T = 2 it is 75%. Serve batch: nine points (1, 0) and one (4, 1). At T = 3 the batch is also 100% correct. Always predicting 0 scores 90% on the batch and misses the only positive.

Prerequisite we want: chapter 2. Outcome: the learner names the hidden cost of high accuracy on imbalanced data.

## Classification — chapter 4 — `/classical/precision` — `lib/precision.ts`

On training at T = 2: precision 2/3, recall 1. At T = 5: precision 1, recall 1/2. Lower threshold raises recall; higher threshold can keep precision perfect while recall falls.

Prerequisite we want: chapter 3. Outcome: the learner computes precision and recall from the confusion counts.

## Classification — chapter 5 — `/classical/unseen` — `lib/unseen-threshold.ts`

Unseen scoring table (2, 0), (3, 1), (6, 1), (7, 1). Mistakes at T = 3: 0. At T = 4: 1 on (3, 1). At T = 2: 1 false positive on (2, 0). Best threshold in {2, 3, 4, 5} is 3.

Prerequisite we want: chapter 4. Outcome: the learner picks a cutoff on a table that was not the training set.

## Classification — chapter 6 — `/classical/f1` — `lib/f1.ts`

F1 = 2 × precision × recall ÷ (precision + recall) on training. At T = 2: F1 = 4/5. At T = 5: F1 = 2/3. T = 3 reaches F1 = 1. Zero recall forces F1 to 0 even when precision is perfect.

Prerequisite we want: chapter 5. Outcome: the learner prefers F1 over a plain average when both precision and recall must hold.

## Classification — chapter 7 — `/classical/sigmoid` — `lib/sigmoid.ts`

Soft model P(1 | x) = σ(x − 3) with the same center as chapter 1. σ(0) = 0.5 at x = 3. At x = 4, P ≈ 0.73; at x = 2, P ≈ 0.27. Hard x ≥ 3 and soft ≥ 0.5 still agree on label 0 at x = 2.

Prerequisite we want: chapter 6. Outcome: the learner reads a probability before rounding to a class.

## Classification — chapter 8 — `/classical/log-loss` — `lib/log-loss.ts`

Binary log loss on one point. With y = 1 and p = 0.73, loss ≈ 0.31. With y = 1 and p = 0.27, loss ≈ 1.31. The y = 1 term is −log p. Log loss penalizes confident wrong probabilities more than squared error on p.

Prerequisite we want: chapter 7. Outcome: the learner scores one soft prediction with log loss.

## Classification — chapter 9 — `/classical/train-logloss` — `lib/train-logloss.ts`

Sum one-point log losses on training rows (1, 0), (2, 0), (4, 1), (5, 1) with p = σ(x − 3). Row losses 0.13, 0.31, 0.31, 0.13; total 0.88. Training minimizes this sum by pushing each p toward its label.

Prerequisite we want: chapter 8. Outcome: the learner totals the classification objective on the full training table.

## Classification — chapter 10 — `/classical/log-step` — `lib/log-step.ts`

Model P(1 | x) = σ(w(x − 3)). Per-row ∂L/∂w = (p − y)(x − 3). At (4, 1) and w = 1: about −0.27. Training sum about −1.01. One step w ← w − 0.1∂L/∂w from w = 1 lands near 1.10 and lowers the chapter 9 loss sum.

Prerequisite we want: chapter 9. Outcome: the learner takes one descent step on w using the log-loss gradient.

## Classification — chapter 11 — `/classical/log-after` — `lib/log-after.ts`

After chapter 10, w ≈ 1.10. Row probabilities move toward labels: p at (4, 1) is 0.75; (2, 0) loss is 0.29. Training sum 0.78 vs 0.88 at w = 1 — drop 0.10. The learner verifies that descent lowered the objective, not just the gradient.

Prerequisite we want: chapter 10. Outcome: the learner re-totals log loss at the updated weight.

## Classification — chapter 12 — `/classical/unseen-logloss` — `lib/unseen-logloss.ts`

At w = 1.10, score chapter 5’s unseen table with σ(w(x − 3)). At (3, 1), logit 0 keeps p = 0.5 and loss ≈ 0.69. Unseen sum 1.03 exceeds training 0.78 at the same weight.

Prerequisite we want: chapter 11. Outcome: the learner totals log loss on held-out classification rows after a training update.

## Classification — chapter 13 — `/classical/unseen-grad` — `lib/unseen-grad.ts`

Same w = 1.10. Per-row ∂L/∂w = (p − y)(x − 3) on unseen rows. At (3, 1) the partial is 0; at (2, 0) about −0.25; unseen sum about −0.40 vs training about −0.90. The learner sees why the high-loss cutoff row does not move w.

Prerequisite we want: chapter 12. Outcome: the learner sums the log-loss gradient on unseen rows and compares it to training.

## Classification — chapter 14 — `/classical/log-second` — `lib/log-second.ts`

From w = 1.10, training ∂L/∂w ≈ −0.90. One more step with η = 0.1 lands near 1.19; training sum 0.71 (drop 0.07 from 0.78). Unseen (3, 1) loss stays 0.69 on the cutoff.

Prerequisite we want: chapter 13. Outcome: the learner takes a second training-only descent step and notes diminishing gain plus the stuck cutoff row.

## Classification — chapter 15 — `/classical/log-bias` — `lib/log-bias.ts`

Model P(1 | x) = σ(w(x − 3) + b) with w = 1 and b = 1. At (3, 1), p ≈ 0.73 and loss ≈ 0.31 (was 0.69 at b = 0). p = 0.5 moves to x = 2, where (2, 0) now pays ≈ 0.69. Bias shifts the soft cutoff; slope alone cannot.

Prerequisite we want: chapter 14. Outcome: the learner uses a bias to move probability at the old cutoff.

## Classification — chapter 16 — `/classical/bias-grad` — `lib/bias-grad.ts`

∂L/∂b = p − y because ∂z/∂b = 1. At w = 1, b = 1: (3, 1) is about −0.27, while ∂L/∂w is 0 there. (2, 0) is 0.50, so a descent step on that row alone would decrease b.

Prerequisite we want: chapter 15. Outcome: the learner separates the bias partial from the slope partial.

## Classification — chapter 17 — `/classical/bias-step` — `lib/bias-step.ts`

Training ∂L/∂b at b = 1 is about 0.60. The y = 0 rows dominate. One step with η = 0.1 and w held at 1 lands at b ≈ 0.94.

Prerequisite we want: chapter 16. Outcome: the learner updates only the bias from the training gradient.

## Classification — chapter 18 — `/classical/bias-after` — `lib/bias-after.ts`

Rounded training losses go from 1.18 at b = 1 to 1.16 at b = 0.94 (drop 0.02). Unseen (3, 1) rises from 0.31 to 0.33 because the lower bias lowers p at x = 3.

Prerequisite we want: chapter 17. Outcome: the learner checks that a training bias step can tax a held-out positive on the old cutoff.

## Classification — chapter 19 — `/classical/joint-step` — `lib/joint-step.ts`

From w = 1, b = 1, take both gradients before either update. Training ∂L/∂w ≈ −1.25 and ∂L/∂b ≈ 0.60. One step with η = 0.1 lands at w ≈ 1.13 and b ≈ 0.94. b matches the bias-only step because the partials are not recomputed in between.

Prerequisite we want: chapter 18. Outcome: the learner steps slope and bias from the same point.

## Classification — chapter 20 — `/classical/joint-after` — `lib/joint-after.ts`

At w ≈ 1.13, b ≈ 0.94 the training sum of rounded losses is 1.00, below the bias-only 1.16. Unseen (3, 1) stays at 0.33 because the logit there is b. Unseen total is 0.94.

Prerequisite we want: chapter 19. Outcome: the learner sees that moving w improves training without moving the cutoff row past the bias-only result.

## Classification — chapter 21 — `/classical/joint-again` — `lib/joint-again.ts`

Recompute at w = 1.13, b = 0.94. Training ∂L/∂b ≈ 0.51 and ∂L/∂w ≈ −1.06. The next step lands at b ≈ 0.89 and w ≈ 1.24. Unseen (3, 1) has ∂L/∂b ≈ −0.28, so that row wants b up, but the training sum still pulls b down.

Prerequisite we want: chapter 20. Outcome: the learner recomputes both gradients and sees a held-out row lose to the training sum.

## Classification — chapter 22 — `/classical/joint-score` — `lib/joint-score.ts`

At w ≈ 1.24, b ≈ 0.89 the training sum is 0.87 (drop 0.13 from 1.00). Unseen (3, 1) rises from 0.33 to 0.34 because b fell and the logit at x = 3 is b.

Prerequisite we want: chapter 21. Outcome: the learner checks that another training step can tax the cutoff row again.

## Classification — chapter 23 — `/classical/with-row` — `lib/with-row.ts`

At w = 1.13, b = 0.94, add the cutoff row to the bias gradient. 0.51 + (−0.28) = 0.23. The total stays positive and is smaller than the training-only gradient. (3, 1) is inside the sum and still does not set the sign.

Prerequisite we want: chapter 22. Outcome: the learner puts the held-out cutoff row into ∂L/∂b.

## Classification — chapter 24 — `/classical/with-step` — `lib/with-step.ts`

w stays 1.13. One step on the combined gradient lands at b ≈ 0.92, above the training-only 0.89. Cutoff loss stays 0.33 instead of rising to 0.34. Training loss stays 1.00 instead of falling to 0.97.

Prerequisite we want: chapter 23. Outcome: the learner sees the shorter step that comes from counting the cutoff row.

## Classification — chapter 25 — `/classical/flip-count` — `lib/flip-count.ts`

Stay at w = 1.13, b = 0.94. Each copy of (3, 1) adds about −0.28 to ∂L/∂b. One copy leaves +0.23. Two copies make 0.51 + 2×(−0.28) = −0.05. Two is the smallest whole count that changes the sign. A copy is the same row entered again.

Prerequisite we want: chapter 24. Outcome: the learner finds how many copies of the cutoff row beat the training gradient.

## Classification — chapter 26 — `/classical/flip-step` — `lib/flip-step.ts`

Two copies flip the sign, and 0.1 × 0.05 = 0.005, which rounds back to b = 0.94. Three copies make ∂L/∂b ≈ −0.33. b ← 0.94 − 0.1×(−0.33) lands at 0.97. w stays 1.13. The step is about 0.03, large enough to see at hundredths. The update uses the unrounded gradient, then rounds the new b.

Prerequisite we want: chapter 25. Outcome: the learner takes a step that raises b because the repeated row won.

## Classification — chapter 27 — `/classical/flip-score` — `lib/flip-score.ts`

At w = 1.13, b = 0.97 the rounded training losses sum to 1.03, above the 1.00 at b = 0.94. The cutoff row falls from 0.33 to 0.31. Repeating (3, 1) helped that row and spent fit on the training table.

Prerequisite we want: chapter 26. Outcome: the learner scores the trade of upweighting one row.

## Classification — chapter 28 — `/classical/still-up` — `lib/still-up.ts`

Recompute the three-copy gradient at w = 1.13, b = 0.97. The raw total is about −0.296, which rounds to −0.30. It shrank from −0.33 and stayed negative, so b rises again: 0.97 − 0.1×(−0.30) = 1.00. The step uses that raw total. Adding the already-rounded pieces 0.53 + 3×(−0.27) gives −0.28, which is a different rounding and is not the update.

Prerequisite we want: chapter 27. Outcome: the learner sees that one rise does not set ∂L/∂b to zero.

## Classification — chapter 29 — `/classical/flat-row` — `lib/flat-row.ts`

At b = 1.00 the rounded training losses sum to 1.04. Only (2, 0) moved, from 0.62 to 0.63. σ(0.97) and σ(1.00) both round to 0.73, so the cutoff loss stays 0.31. The step raised training loss and did not move the cutoff at hundredths.

Prerequisite we want: chapter 28. Outcome: the learner scores a step whose effect on the repeated row is smaller than the board's precision.

## Classification — chapter 30 — `/classical/cut-moves` — `lib/cut-moves.ts`

At b = 1.00 the three-copy gradient is −0.26, and 0.55 + 3×(−0.27) matches that total. The next step lands at b = 1.03. Taught p at (3, 1) becomes 0.74, so the cutoff loss falls from 0.31 to 0.30. Training loss rises from 1.04 to 1.06.

Prerequisite we want: chapter 29. Outcome: the learner sees the first later step that moves the cutoff hundredths, and the training cost of that step.

## Per-lesson templates for unbuilt modules

Not written. A full objective, misconception list, and activity for 130 lessons we will not teach this year would be fiction, and fiction in the curriculum is how the map grew fake lesson counts. When a module is allowed to open, its first unit gets a section of the same shape as "Next unit" before any component is created.
