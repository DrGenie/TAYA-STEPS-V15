# TAYA-STEPS

TAYA-STEPS is a preference-informed early anxiety support platform for adolescents aged 12 to 15 and their families. It connects population preference evidence, service design, individual personalisation, trusted service navigation and a practical support handoff.

The platform is built around two linked decisions:

1. **Population service design:** Which way of organising early anxiety support is most likely to be supported by adolescents and endorsed by parents/carers?
2. **Individual support navigation:** Among clinically appropriate and available ways of delivering early anxiety support, which configuration best fits this young person's preferences?

TAYA-STEPS does not diagnose anxiety, determine treatment eligibility, select a clinical treatment or predict treatment effectiveness.

## Three connected engines

### A. Population simulator

National DCE estimates → configure a service → predicted adolescent support → separate parent/carer endorsement → trade-offs and service-design gaps.

### B. Personal navigator

National preference model + five individual choices → individual preference profile → preference-ranked feasible configurations.

### C. Service navigator

Preferred configuration + provider-published service characteristics → trusted pathways → what matches → what to check → practical next action.

Together, the platform follows:

**Evidence → design → personalisation → service → action**

## Current simulation status

All DCE coefficients, latent preference patterns, opt-out utilities, uncertainty values, example service configurations and scenario availability rules in this repository are synthetic. They are used only to demonstrate the complete computational and user-experience architecture.

The Australian support pathways in the trusted-service layer are real public services. Their mappings use provider-published information. TAYA-STEPS does not infer live waiting time, current appointment availability or local capacity.

## Simulated matched national DCE

The current demonstration represents 1,500 synthetic adolescent-parent/carer dyads and six service-delivery attributes:

1. waiting time
2. contact mode
3. professional support
4. parent/carer involvement
5. practitioner continuity
6. family cost

The adolescent and parent/carer models are separate. Each contains four synthetic preference patterns and its own simulated opt-out benchmark.

This means a configured pathway produces two separate outputs:

- **predicted adolescent support**
- **predicted parent/carer endorsement**

The two predictions are never averaged into a family score.

See `POPULATION-SIMULATOR.md` and `SIMULATED-DCE-RESULTS.md`.

## National Preference & Service Design Simulator

The simulator lets a user configure all six service attributes and immediately see:

- predicted adolescent support with a simulated uncertainty interval
- predicted parent/carer endorsement with a simulated uncertainty interval
- the adolescent-parent prediction gap
- a two-dimensional family preference matrix
- support within each adolescent preference pattern
- endorsement within each parent/carer preference pattern
- the service features driving the current prediction
- one-feature changes that could increase support or endorsement
- side-by-side comparison of two service designs
- constrained optimisation across all 486 possible configurations
- a maximin family-balance solution that maximises the lower of the two separate predictions without averaging preferences
- overlap with existing trusted Australian pathways
- service-design gaps where published service information does not match the configured pathway

## Personalised navigator

The public pathway uses five adaptive preference choices. It does not require the three hold-out validation tasks.

The individual workflow is:

1. learn the six service features
2. make five adaptive choices
3. update the relevant population preference model
4. compare population and individual importance profiles
5. rank only feasible support configurations
6. show leading options, reasons, compromises and recommendation uncertainty
7. allow the person to select an option, select none, say they are not ready, or request more discussion
8. optionally complete a separate parent/carer assessment using the parent/carer model
9. compare the two profiles without averaging them
10. connect the selected configuration to trusted Australian support pathways
11. generate a support preference passport, conversation questions and practical next-step plan

### Evaluation mode

The evaluation pathway adds three hold-out choice tasks after the five adaptive tasks. The hold-out tasks do not update the preference profile. They are used to assess predictive performance of the abbreviated preference process.

## What the user receives

The support preference passport contains:

- main delivery priorities
- leading preference-aligned configuration
- fallback configuration
- main trade-offs
- trusted pathways whose published features overlap with the profile
- details that still need checking with a service
- personalised questions for the next support conversation
- optional parent/carer comparison
- selected next action
- optional follow-up date and calendar reminder

The summary can be printed, saved as PDF, downloaded as text and shared through the device share sheet where supported.

## Real-world use

### Public use

A young person or family could complete the five-choice navigator at home and take the support preference passport to a GP, headspace centre, psychologist, school wellbeing contact or another appropriate service.

### Clinical use

A service first completes its normal clinical assessment. It then supplies the delivery configurations that are clinically appropriate and currently available. TAYA-STEPS ranks only those configurations. The final choice remains a shared decision.

### Service design

A service planner can use the population simulator to test how changes in waiting time, contact mode, professional support, parent involvement, continuity and cost affect simulated adolescent support and parent/carer endorsement.

### Service learning

With appropriate governance, aggregated future use could identify recurring preference gaps, frequent fallback choices, use of "none of these", and features that are important to young people but difficult for services to provide.

## Trusted service layer

The current catalogue includes direct-support mappings for:

- Kids Helpline
- eheadspace
- BRAVE Self-Help
- local headspace centres

It also includes official navigation and family-support resources. The matching layer distinguishes good match, partial match, check with service, and does not match. Missing public information is never converted into a guessed service feature.

A future local-service implementation could integrate with Healthdirect Australia's National Health Services Directory after formal onboarding rather than maintaining a separate national directory.

See `TRUSTED-SERVICE-MATCHING.md` and `REAL-WORLD-USE.md`.

## Prospective feasibility evaluation

A prospective online evaluation is designed for 80 new adolescent-parent/carer dyads. It tests completion, burden, predictive performance, recommendation stability, acceptability, actionability and the dyad workflow. It does not test anxiety symptom effectiveness.

See `FEASIBILITY-EVALUATION.md` and `RESEARCH-ANALYSIS-PLAN.md`.

## Repository structure

```text
TAYA-STEPS-V15/
├── index.html
├── assets/
│   ├── app.js
│   ├── config.js
│   ├── model-data.js
│   ├── model.js
│   ├── public-resources.js
│   ├── research.js
│   ├── service-matcher.js
│   ├── styles.css
│   ├── trusted-services-data.js
│   └── favicon.svg
├── data/
│   ├── models/taya-sim-dce.json
│   ├── research-record.schema.json
│   ├── service-scenarios.json
│   ├── simulated-dce.json
│   └── trusted-services.json
├── scripts/
├── tests/
├── POPULATION-SIMULATOR.md
├── REAL-WORLD-USE.md
├── TRUSTED-SERVICE-MATCHING.md
├── VALUE-CASE.md
├── PUBLIC-IMPLEMENTATION-ROADMAP.md
├── METHODS.md
├── SIMULATED-DCE-RESULTS.md
├── FEASIBILITY-EVALUATION.md
├── RESEARCH-ANALYSIS-PLAN.md
├── STUDY-MODE-CONTRACT.md
├── DATA-AND-SECURITY.md
├── ACCESSIBILITY.md
├── DEPLOYMENT.md
├── TEAM-DEMO-GUIDE.md
├── SOURCES.md
└── README.md
```

## Run locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

Use `?evaluation=1` to demonstrate the five adaptive tasks plus three hold-out validation choices.

## Tests

```bash
npm test
```

The automated suite checks the separate adolescent and parent/carer models, posterior updating, population support predictions, uncertainty intervals, 486-configuration optimisation, design comparison, personalised recommendations, trusted-service matching, research records, runtime data generation, local assets, CSS variables, contrast and repository integrity.

## Model data pipeline

`data/models/taya-sim-dce.json` is the canonical synthetic DCE source. It contains separate adolescent and parent/carer group models. `data/service-scenarios.json` contains the simulated service menu. `npm run build:model` generates the browser runtime bundle in `assets/model-data.js`.

A future empirical deployment can replace both simulated group models with locked, versioned estimates from the matched national DCE without rewriting the recommendation algorithm.

## Design foundation

The interface follows Australian Health Design System and GOLD interaction conventions while using an independent TAYA colour palette. It does not use Australian Government marks and does not represent itself as an Australian Government product.
