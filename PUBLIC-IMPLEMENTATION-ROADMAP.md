# TAYA-STEPS public implementation roadmap

## Product objective

A mature public TAYA-STEPS should help adolescents and families move from "I may need support" to "I know what matters to me, what to ask, where I can start, and what I will do next" without presenting itself as a diagnostic or treatment-selection service.

## Stage 1: validate the recommendation process

Before broad public release:

- replace the synthetic DCE with the locked empirical preference model
- confirm the final attributes and levels with adolescents, parents/carers and practitioners
- test the abbreviated adaptive choice sequence in new users
- establish whether the support preference passport is understood and useful
- assess hold-out prediction and recommendation stability
- complete formal accessibility testing with adolescents and assistive technology users

## Stage 2: service-embedded implementation

Participating services would publish a versioned menu of clinically permissible delivery configurations. The service workflow would then be:

1. clinical assessment
2. feasible service menu supplied to TAYA-STEPS
3. preference ranking
4. shared discussion
5. final option recorded
6. existing booking or referral system executes the choice
7. follow-through checked later

The tool should never infer service availability from outdated public website information.

## Stage 3: public navigator

After validation, the public version can provide:

- a national preference check that does not require a diagnosis
- a portable support preference passport
- transparent matching to trusted national pathways using verified provider-published features
- official service-search links for local discovery
- a personalised preparation checklist for the first appointment
- optional calendar reminder
- plain-language explanation of what to do when the preferred configuration is unavailable
- separate parent/carer mode
- clear urgent-support pathways

## Stage 4: live national service discovery

A mature public implementation should avoid maintaining a private national directory. Healthdirect Australia provides the National Health Services Directory and standards-based FHIR APIs for third-party products. Subject to formal onboarding, agreement, testing and production access, TAYA-STEPS could use those services to retrieve current local service information and then apply its preference layer to the structured fields that are genuinely available.

Information that is not available through the directory, such as current continuity arrangements or a precise expected waiting time, should remain a question for the service rather than being inferred.

## Stage 5: participating service network

A stronger public utility would allow participating services to expose structured delivery information such as:

- video, in-person or choice
- expected waiting-time category
- practitioner-support format
- parent/carer involvement options
- continuity arrangements
- cost category

TAYA-STEPS could then rank real participating service configurations after clinical eligibility rules are applied. Participation, data freshness and governance would need to be explicit.

## Stage 6: learning system

With consent, governance and de-identification, aggregate use could support service learning. Potential indicators include:

- most valued delivery features
- proportion of users with no acceptable option
- frequency with which the first-ranked option is unavailable
- fallback use
- service-feature gaps by broad population groups where ethically and statistically appropriate
- adolescent-parent/carer differences

No service-performance or equity claim should be made without appropriate analysis and sample sizes.

## Public visibility and trust

Once the model and governance are ready for genuine public use:

- remove `noindex,nofollow`
- publish a stable canonical URL and sitemap
- add structured metadata for the service and organisation
- publish a plain-language methods page and model version history
- publish a privacy statement and data-retention policy
- publish accessibility conformance results
- establish a content-review schedule for external support links
- create an advisory group including young people, parents/carers, practitioners and service representatives
- provide a public change log for material recommendation-model updates

The simulation build intentionally remains non-indexed because it is not yet a public clinical service.
