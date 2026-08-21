# TAYA-STEPS V15 implementation map

This document maps the 20 specified platform requirements to the implemented product behaviour.

## 1. Design a support pathway entry point

Home page entry card: **Design a support pathway**.

## 2. Interactive national DCE dashboard

The **National Preference & Service Design Simulator** exposes all six attributes as live controls and recalculates model outputs after every change.

## 3. Predicted adolescent support

Every configuration shows predicted adolescent support against the synthetic adolescent opt-out benchmark, with a simulated 95% parameter-draw interval and an explicit warning that this is not observed uptake.

## 4. Separate parent/carer model

The canonical DCE file contains a separate synthetic parent/carer latent-class model and opt-out benchmark. Parent/carer endorsement is calculated from this model, not from adolescent coefficients.

## 5. Adolescent-parent matrix

The Build tab plots adolescent support and parent/carer endorsement on separate axes and labels the direction of the difference. The 50% lines are visual majority references only.

## 6. No automatic averaging

The interface and computation keep adolescent support and parent/carer endorsement separate. No family-average probability is produced.

## 7. Show changes that increase predicted support

For the current configuration, the simulator recalculates every one-feature alternative and shows the largest percentage-point gains separately for adolescents and parents/carers.

## 8. Compare two service designs

The **Compare designs** tab supports Design A versus configurable Design B and reports both group predictions, percentage-point changes and changed attributes.

## 9. Optimise under constraints

The **Improve a design** tab lets users lock features that cannot change. TAYA-STEPS searches all compatible configurations and returns the highest adolescent-support, highest parent/carer-endorsement and maximin family-balance designs.

## 10. Preference-pattern predictions

For the current configuration, the simulator reports predicted support or endorsement within each of four adolescent and four parent/carer synthetic preference patterns.

## 11. Population-to-individual connection

The personalised results page compares population relative importance with the individual's updated profile and shows population versus individual predicted preference for the leading configuration.

## 12. Separate DCE views

The simulator includes tabs for:

- Young people
- Parents and carers
- Where they differ
- Build a pathway
- Compare designs
- Improve a design

## 13. Family-balance search

The constrained optimiser includes a maximin family-balance result that maximises the lower of adolescent support and parent/carer endorsement. This keeps the two predictions separate rather than averaging them.

## 14. Uncertainty intervals

Population predictions use repeated synthetic parameter draws and display simulated 95% intervals. The architecture is designed for empirical bootstrap, posterior or covariance-based draws later.

## 15. Prediction drivers

The Build tab shows which current service features contribute most strongly to each group prediction and which one-feature changes would improve it.

## 16. Match configured pathway to existing services

The configured service design is compared with provider-published characteristics of Kids Helpline, eheadspace, BRAVE Self-Help and local headspace centres.

## 17. Service-design gap output

For each of the six configured features, the tool shows whether at least one mapped pathway publishes a strong match, only partial overlap, no match, or insufficient information requiring local confirmation.

## 18. Audience-specific entry points

The home page provides separate routes for:

- young people
- parents/carers
- service/practitioner users
- evidence users

## 19. Public versus evaluation mode

Public mode uses five adaptive choices and then returns results. Evaluation mode adds three hold-out choices that do not update the profile and are used only for predictive validation.

## 20. Three-engine architecture

The home page explains:

**Population simulator → Personal navigator → Service navigator**

and the full pathway:

**Evidence → design → personalisation → service → action**
