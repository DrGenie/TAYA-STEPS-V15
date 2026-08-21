# TAYA-STEPS team demonstration guide

## Core message

TAYA-STEPS connects three functions that are usually separate:

**Evidence → service design → personalisation → trusted service navigation → action**

It is useful to demonstrate the platform in that order.

## 1. Start with the four entry points

On the home page show that TAYA-STEPS serves four audiences:

- young person: **Find support that fits me**
- parent/carer: **Explore family preferences**
- service or practitioner: **Design a support pathway**
- evidence user: **Explore national preference model**

This establishes that TAYA-STEPS is both a population service-design tool and an individual navigator.

## 2. Demonstrate the National Preference & Service Design Simulator

Open **Design a support pathway**.

Configure all six features and point out that every change immediately updates two separate synthetic outputs:

- predicted adolescent support;
- predicted parent/carer endorsement.

Show the uncertainty intervals and stress that these are modelled stated preferences, not observed uptake or clinical outcomes.

## 3. Show why the matched design matters

Open the **Young people**, **Parents and carers**, and **Where they differ** tabs.

Highlight that the demonstration contains two separate synthetic models. For example, the parent/carer model places greater relative weight on professional support than the adolescent model, while the preferred parent-involvement level also differs.

Do not collapse the two predictions into one family score.

## 4. Show heterogeneity

Return to **Build a pathway** and scroll to the preference-pattern tables.

The same configuration can have different predicted support across adolescent classes and different predicted endorsement across parent/carer classes. This is the reason a single population average is not sufficient for individual personalisation.

## 5. Change one feature

Use the **Highest one-feature gains** section to show how a service planner can ask:

> If we can change only one thing, which change produces the largest modelled increase in support or endorsement?

This is calculated dynamically from the current configuration.

## 6. Compare two service designs

Open **Compare designs**.

Use Design A as the current model and modify Design B. Show:

- adolescent support for A and B;
- parent/carer endorsement for A and B;
- percentage-point change;
- the exact attributes that changed.

## 7. Improve a service under constraints

Open **Improve a design**.

Lock features that the hypothetical service cannot change. Explain that TAYA-STEPS searches only the remaining feasible combinations and reports:

- highest adolescent-support configuration;
- highest parent/carer-endorsement configuration;
- family-balance configuration that maximises the lower of the two predictions without averaging them.

## 8. Connect service design to existing pathways

On the Build tab, show how the configured pathway is compared with provider-published features of:

- Kids Helpline
- eheadspace
- BRAVE Self-Help
- local headspace centres

Emphasise that the tool distinguishes good match, partial match, does not match and check with service. It does not guess waiting time or continuity when national information is not published.

## 9. Run the young-person navigator

Return home and choose **Find support that fits me**.

Public mode uses five adaptive choices only. Explain that each choice updates the adolescent preference profile and determines the next most informative task.

Demonstrate `About the same` and `Not sure` if useful. They are not treated as the same response.

## 10. Show population versus individual preferences

On the results screen, show:

- national adolescent importance profile;
- individual updated importance profile;
- population predicted support for the leading configuration;
- individual's posterior-weighted predicted preference for that configuration.

This is the clearest demonstration of what personalisation adds beyond the national DCE.

## 11. Show the practical endpoint

Continue through:

- leading configuration and fallback;
- real trusted pathway comparison;
- what still needs to be checked with a service;
- personalised questions for the first conversation;
- Support Preference Passport;
- practical next action.

The personalised recommendation is the middle of the pathway, not the endpoint.

## 12. Show the parent/carer pathway

Complete the optional independent parent/carer assessment. It uses the separate parent/carer model.

Then show:

- where priorities agree;
- where they differ;
- how rankings differ;
- family conversation prompts.

## 13. Explain evaluation mode only if relevant

Append `?evaluation=1` to the application URL to demonstrate the prospective evaluation pathway.

Evaluation mode adds three hold-out choices after the five adaptive tasks. These do not change the recommendation. They exist to test whether the abbreviated preference process predicts choices in new users.

## Closing demonstration message

TAYA-STEPS is designed to answer three practical questions:

1. **What service designs are likely to be acceptable at population level?**
2. **What matters to this particular young person and family?**
3. **What real pathway can they explore next, and what should they ask when they get there?**
