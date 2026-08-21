# TAYA-STEPS National Preference & Service Design Simulator

## Purpose

The population simulator turns the simulated matched adolescent-parent/carer DCE into an interactive service-design tool. It answers a different question from the personalised navigator:

> If an early anxiety support pathway were organised in this way, what level of support would the simulated adolescent model predict, what level of endorsement would the separate parent/carer model predict, and which service features appear to drive those predictions?

All DCE coefficients, class shares, opt-out utilities and uncertainty values in the current build are synthetic demonstration inputs.

## Six configurable service features

The user can configure:

1. waiting time: within 1 week, 2 weeks or 4 weeks
2. contact mode: young person chooses video or in person, video, or in person
3. professional support: self-guided with help available, brief weekly check-in, or structured practitioner sessions
4. parent/carer involvement: young person chooses, first meeting and review, or regular involvement
5. practitioner continuity: same practitioner or same team
6. family cost: $0, $20 or $50 per appointment

These levels generate 486 possible configurations.

## Separate adolescent and parent/carer predictions

The simulator contains two independent synthetic DCE models.

For a configuration x, adolescent support is calculated as:

P_youth(x) = sum_c pi_youth,c * logistic(U_youth,c(x) - U0_youth,c)

Parent/carer endorsement is calculated separately:

P_parent(x) = sum_c pi_parent,c * logistic(U_parent,c(x) - U0_parent,c)

The two probabilities are never averaged into a family score.

## Uncertainty

The demonstration uses repeated synthetic parameter draws around the simulated coefficients and opt-out utilities. The interface reports a simulated 95% interval for each population prediction. A live model would replace this mechanism with covariance-based, posterior or bootstrap draws from the empirical DCE.

## What the simulator shows

For every configuration, the interface shows:

- predicted adolescent support
- predicted parent/carer endorsement
- the percentage-point gap between the two predictions
- a two-dimensional family support matrix
- modelled support within each adolescent preference pattern
- modelled endorsement within each parent/carer preference pattern
- the service features currently contributing most strongly
- the one-feature changes that would most increase each population prediction
- overlap with trusted Australian support pathways based on provider-published features
- service-design gaps where the configured feature is not clearly represented in the mapped pathways

## Compare two designs

The Compare designs tab retains the current configuration as Design A and lets the user construct Design B. The interface calculates the predicted percentage-point change in adolescent support and parent/carer endorsement and identifies which service attributes changed.

## Improve a design under constraints

The Improve a design tab lets users lock any service feature that cannot change. The simulator then searches all configurations that satisfy those constraints and returns three distinct solutions:

- highest predicted adolescent support
- highest predicted parent/carer endorsement
- highest support across both groups, defined as the maximin configuration that maximises the lower of the two separate predictions without averaging them

These are preference-model outputs, not recommendations about clinical effectiveness, staffing feasibility or cost-effectiveness.

## Connecting the population model to the personalised navigator

The population models serve as priors for the individual pathway. A young person then completes five adaptive choices. Their responses update the adolescent preference-pattern probabilities, after which TAYA-STEPS ranks only the support configurations in the active service menu.

The individual results screen explicitly compares:

- population relative importance versus the individual's updated relative importance
- population support for the leading configuration versus support under the individual's updated preference profile

The parent/carer assessment uses the separate parent/carer model.

## Trusted service matching

The configured pathway is compared with provider-published features of four established Australian pathways in the current catalogue:

- Kids Helpline
- eheadspace
- BRAVE Self-Help
- local headspace centres

The service comparison uses four transparent categories: good match, partial match, check with service, and does not match. It does not create a numerical public service-match percentage.

Local waiting time, live capacity and other unpublished service characteristics are never inferred.
