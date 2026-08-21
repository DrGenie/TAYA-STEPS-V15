# TAYA-STEPS methods specification

## 1. Purpose

TAYA-STEPS supports two related decisions about early anxiety support for adolescents aged 12 to 15:

1. **population service design:** how should early support be organised to maximise modelled acceptability among adolescents while also showing parent/carer endorsement separately; and
2. **individual support navigation:** among clinically appropriate and feasible delivery configurations, which configuration best fits one person's preferences?

The platform does not diagnose anxiety, decide clinical eligibility, select a treatment, or predict treatment effectiveness.

## 2. Separate matched-DCE population models

The demonstration uses two synthetic finite-mixture choice models representing 1,500 matched adolescent-parent/carer dyads.

For role `g` in `{adolescent, parent}` and configuration `j`:

`U_gj = beta_g X_j + epsilon_gj`

Each group has its own:

- latent preference classes;
- class shares;
- class-specific coefficients;
- opt-out benchmark;
- parameter-uncertainty specification.

Adolescent and parent/carer utilities are never averaged into a single family utility.

The canonical source is `data/models/taya-sim-dce.json`.

## 3. Population predicted support and endorsement

For a configured pathway `j`, group-specific support is calculated as a mixture of class-specific binary choice probabilities against the group's synthetic opt-out benchmark:

`P_g(j) = sum_c pi_gc * logistic(V_gcj - V_gc,optout)`

The interface labels these outputs:

- **predicted adolescent support**;
- **predicted parent/carer endorsement**.

They are stated-choice model outputs, not observed service uptake.

## 4. Model uncertainty

The demonstration generates deterministic synthetic parameter draws around the stored group-specific coefficients. For each configured pathway, support or endorsement is recalculated across repeated draws. The interface reports the mean and the 2.5th and 97.5th percentiles as a simulated 95% interval.

In an empirical deployment, these synthetic draws should be replaced by bootstrap draws, posterior draws or covariance-based coefficient draws justified by the final DCE estimator.

## 5. Relative attribute importance

For each group or individual profile, relative importance for attribute `k` is based on its utility range:

`RI_k = range_k / sum_m range_m`

Displayed percentages are rounded to sum to 100.

This is a preference-importance measure within the model. It is not a clinical importance score.

## 6. Population service configurator

The six attributes generate 486 possible configurations:

`3 × 3 × 3 × 3 × 2 × 3 = 486`

The National Preference & Service Design Simulator allows the user to configure any combination and immediately returns:

- adolescent support and uncertainty;
- parent/carer endorsement and uncertainty;
- the between-group difference;
- class-specific predictions;
- current feature drivers;
- one-feature improvement options;
- provider-feature matching against curated trusted pathways.

## 7. Comparison of two service designs

For designs A and B, TAYA-STEPS calculates group-specific predicted support for both and reports the percentage-point change:

`Delta_g = P_g(B) - P_g(A)`

The interface also lists the attributes that changed. No causal claim is made from this scenario comparison.

## 8. Constrained service optimisation

Users can lock any subset of attributes. TAYA-STEPS enumerates all configurations satisfying those constraints and returns:

- configuration with highest adolescent support;
- configuration with highest parent/carer endorsement;
- **family-balance configuration**, defined as the configuration that maximises `min(P_youth, P_parent)`.

The family-balance criterion preserves both predictions separately and does not average them.

The optimisation is preference-based only. A real service must additionally apply clinical, safety, equity, workforce, operational and cost constraints.

## 9. Adaptive individual preference elicitation

The personal navigator begins from the relevant group-specific prior class probabilities.

After a directional choice `y_t` on task `t`, class probabilities update by Bayes' rule:

`P(C=c | y_1,...,y_t) ∝ P(y_t | C=c) P(C=c | y_1,...,y_(t-1))`

The next task is selected from unused tasks according to expected information gain. Option A/B display order is randomised independently of the underlying coding.

Responses are distinguished as:

- choose A;
- choose B;
- about the same;
- not sure.

`Not sure` does not supply directional preference evidence. Indifference is handled separately from uncertainty.

## 10. Public and evaluation modes

### Public mode

The public navigator uses five adaptive choices and then produces the personal profile and recommendation.

### Evaluation mode

Evaluation mode adds three hold-out choices after the five adaptive tasks. Hold-out choices do not update the profile. They support prospective assessment of prediction accuracy, probability assigned to the chosen option, Brier score, log loss and calibration.

## 11. Individual recommendation

For a person with posterior class probabilities `q_ic`, the expected utility of feasible option `j` is:

`V_ij = sum_c q_ic * beta_c X_j`

Only options available in the active service scenario are ranked.

The interface shows:

- leading option;
- alternatives;
- why each option fits;
- main trade-off;
- rank stability under parameter uncertainty;
- `none of these`, `not ready`, and `discuss first` choices.

The interface does not display an artificial 0 to 100 personal match score.

## 12. Adolescent-parent/carer comparison

The adolescent and parent/carer complete independent assessments using their respective population models. Their relative-importance profiles and option rankings are compared after both assessments are complete.

The tool surfaces agreement and differences but does not automatically combine them into a single score.

## 13. Population-to-individual bridge

For the leading individual configuration, TAYA-STEPS displays both:

- the corresponding group-level population predicted support or endorsement; and
- the individual's posterior-weighted predicted preference for that configuration against the same synthetic opt-out benchmark.

This makes the role of personalisation visible rather than treating the national DCE as a hidden scoring engine.

## 14. Trusted-service matching

The DCE recommendation and real-service mapping are separate layers.

Provider-published service characteristics are mapped to the same six delivery dimensions using four statuses:

- Good match
- Partial match
- Check with service
- Does not match

Unknown information is not guessed. The public service layer does not claim current waiting time, continuity or appointment availability unless a provider publishes those details at the relevant level.

## 15. Service-design gap analysis

For a configured pathway, TAYA-STEPS examines whether at least one mapped trusted pathway publishes a strong or partial match for each service dimension. Features without reliable published coverage are shown as local confirmation or service-data gaps.

This is descriptive pathway mapping, not a claim that the mapped service is clinically suitable for a particular user.

## 16. Runtime data pipeline

The canonical model and service scenario files are:

- `data/models/taya-sim-dce.json`
- `data/service-scenarios.json`

`npm run build:model` creates the browser runtime bundle in `assets/model-data.js`. The validation script fails if the generated runtime data drift from the canonical files.

The simulated model is deliberately blocked from live research mode.
