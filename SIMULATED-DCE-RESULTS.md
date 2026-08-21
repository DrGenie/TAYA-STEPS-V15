# Simulated matched national DCE results

TAYA-STEPS uses synthetic preference estimates to demonstrate how a future matched adolescent-parent/carer DCE could drive both population service design and individual personalisation. These values are not empirical findings.

## Demonstration sample and decision

- synthetic matched dyads: 1,500
- target age represented: adolescents aged 12 to 15
- service-delivery attributes: 6
- adolescent preference patterns: 4
- parent/carer preference patterns: 4
- possible full-factorial service configurations: 486
- adaptive task bank: 12
- hold-out validation tasks available in evaluation mode: 3

The two group models are separate. TAYA-STEPS does not average adolescent and parent/carer preferences into one family utility.

## Adolescent population model

Population-weighted relative importance in the synthetic adolescent model is:

| Service feature | Relative importance |
| --- | ---: |
| Family cost | 25% |
| How soon support starts | 25% |
| Professional support | 14% |
| Parent/carer involvement | 14% |
| Practitioner continuity | 13% |
| Contact mode | 9% |

Highest-valued levels in this synthetic model are:

| Service feature | Highest-valued level | Synthetic utility |
| --- | --- | ---: |
| Start time | Within 1 week | 0.734 |
| Contact mode | Young person chooses video or in person | 0.655 |
| Professional support | 45-minute practitioner sessions every two weeks plus between-session activities | 0.646 |
| Parent/carer involvement | Young person decides when parent/carer joins | 0.605 |
| Continuity | Same practitioner each time | 0.710 |
| Family cost | $0 | 0.711 |

The four synthetic adolescent preference patterns are:

| Pattern | Population share |
| --- | ---: |
| Flexible autonomy | 33% |
| Guided continuity | 27% |
| Fast start | 24% |
| Family partnership | 16% |

## Parent/carer population model

Population-weighted relative importance in the separate synthetic parent/carer model is:

| Service feature | Relative importance |
| --- | ---: |
| How soon support starts | 28% |
| Family cost | 27% |
| Professional support | 19% |
| Practitioner continuity | 14% |
| Contact mode | 7% |
| Parent/carer involvement | 5% |

Highest-valued levels are:

| Service feature | Highest-valued level | Synthetic utility |
| --- | --- | ---: |
| Start time | Within 1 week | 0.839 |
| Contact mode | Young person chooses video or in person | 0.591 |
| Professional support | 45-minute practitioner sessions every two weeks plus between-session activities | 0.846 |
| Parent/carer involvement | Parent/carer joins the first meeting and a review meeting | 0.610 |
| Continuity | Same practitioner each time | 0.728 |
| Family cost | $0 | 0.777 |

The four synthetic parent/carer preference patterns are:

| Pattern | Population share |
| --- | ---: |
| Guided reassurance | 31% |
| Balanced partnership | 28% |
| Rapid access | 23% |
| Autonomy supportive | 18% |

## Example configured pathway

The default simulator configuration is:

- start within 1 week
- young person chooses video or in person
- online activities plus a 15-minute practitioner check-in each week
- young person decides when parent/carer joins
- same practitioner each time
- $0 family cost

Under the synthetic models this produces:

- predicted adolescent support: **79.8%**
- simulated 95% parameter-draw interval: **74.1% to 84.4%**
- predicted parent/carer endorsement: **83.8%**
- simulated 95% parameter-draw interval: **77.4% to 87.7%**

These are choice-model predictions against the synthetic opt-out benchmark. They are not observed uptake, treatment completion or treatment effectiveness.

## What the simulator can do with these estimates

For any of the 486 configurations, V15 can:

1. calculate adolescent predicted support;
2. calculate parent/carer predicted endorsement from the separate parent model;
3. propagate synthetic parameter uncertainty;
4. show support or endorsement within each preference pattern;
5. identify the service features driving the prediction;
6. calculate the best one-feature changes;
7. compare a current and proposed service design;
8. search all configurations subject to user-selected constraints;
9. find the highest adolescent-support design;
10. find the highest parent/carer-endorsement design;
11. find the design that maximises the lower of the two separate predictions, without averaging them;
12. compare the configured design with provider-published features of trusted Australian pathways.

## Replacement with empirical Study 2 estimates

The synthetic models are stored in `data/models/taya-sim-dce.json`. A future empirical model can replace the group-specific coefficients, class shares, opt-out benchmarks and parameter uncertainty while retaining the same simulator and personalisation architecture.
