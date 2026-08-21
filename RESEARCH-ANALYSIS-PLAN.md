# TAYA-STEPS feasibility analysis framework

## Population

The planned evaluation includes 80 adolescent-parent/carer dyads. Final eligibility, analysis populations, handling of partial dyads and missing-data rules should be specified before recruitment.

## Descriptive feasibility analysis

Report counts and proportions for:

- eligible participants entering the preference tool
- young-person completion
- parent/carer completion
- complete dyads
- recommendation successfully generated
- no feasible configuration after a must-have filter
- none-of-these decisions
- not-ready decisions
- discuss-first decisions

Report medians, interquartile ranges and relevant ranges for completion and task times.

## Hold-out prediction

For directional validation responses calculate:

- proportion correctly predicted by the higher modelled probability
- mean probability assigned to the chosen alternative
- Brier score
- log loss

Calibration should be assessed across the sample rather than interpreted from three choices within one individual.

## Recommendation uncertainty

For each participant summarise:

- proportion of parameter draws in which each feasible option ranks first
- proportion of draws in which each option ranks in the top two
- proportion of draws in which the synthetic none-of-these benchmark ranks first

The empirical implementation should use uncertainty draws generated from the final DCE model.

## Personalisation

Compare population-level and individual posterior attribute importance. Summarise the size and direction of changes by attribute across participants.


## Preference-to-service and recommendation-to-action outcomes

Summarise:

- trusted-service comparison successfully generated
- distribution of direct-support pathways appearing first, second and third
- distribution of good match, partial match, does not match and check-with-service statuses across participants’ top three priorities
- trusted pathway added to the support plan
- provider source links opened
- official local service finder opened
- support preference passport successfully generated
- practical next step selected
- type of next step selected
- optional follow-up date use
- participant rating of whether the service matching and next-step plan clarified what to do next

These outcomes assess whether the recommendation can be converted into an actionable handoff. They do not establish that support was subsequently accessed.

## Adolescent-parent/carer concordance

Analyse dyads using direct differences rather than forcing differences into unvalidated categorical bands.

Potential outputs include:

- absolute percentage-point difference in attribute importance
- top-ranked option agreement
- overlap in top-two options
- difference in final decision status

## Acceptability and decision usefulness

Summarise each feedback item descriptively. If validated measures are selected for the final protocol, score them according to their published scoring rules.

## Progression criteria

Progression thresholds should be specified before recruitment and mapped to the feasibility domains that are considered essential for further testing.
