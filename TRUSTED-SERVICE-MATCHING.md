# Trusted Australian service matching

## Purpose

TAYA-STEPS uses two deliberately separate recommendation layers.

1. The DCE-informed model identifies the young person's preferred way of organising support.
2. The trusted-service matcher compares that preference pattern with provider-published features of established Australian support pathways.

The second layer does not determine clinical suitability. It is designed to answer a narrower practical question:

> Which trusted pathways have published features that appear to overlap most closely with what matters to this young person, and what still needs to be checked directly with the service?

## Current curated pathways

Service information was checked on 20 August 2026. The demonstration includes:

- Kids Helpline counselling
- eheadspace clinician support
- BRAVE Self-Help
- local headspace centres
- Medicare Mental Health centre finder
- healthdirect Service Finder and National Health Services Directory
- healthdirect guidance for preparing to talk with a GP
- ReachOut Parents One-on-One Support
- eheadspace family support

The direct-support pathways are the only resources ranked by the preference-to-service matcher. Navigation and family resources are shown separately.

## Matching rules

The matcher compares the young person's six DCE delivery dimensions with information the provider publishes about the service. Each feature is classified as:

- **Good match**: provider information directly supports the relevant feature
- **Partial match**: there is meaningful overlap, but the published service feature is not the same as the DCE level
- **Does not match**: the published service is inconsistent with the requested feature
- **Check with service**: the provider does not publish enough national information for a reliable match

The feature statuses are weighted by the individual's relative attribute importance. Missing information receives a small uncertainty weight rather than being ignored, so a service cannot rank first simply because it publishes very little information.

The numerical score is used only to order the cards. It is not shown to users and is not represented as a probability, effectiveness estimate or clinical recommendation.

## Examples of the mapping

### Kids Helpline

Provider information states that Kids Helpline offers free, private and confidential 24/7 phone and online counselling for young people aged 5 to 25, and that young people can ask to speak with the same counsellor again. Continuity and zero cost can therefore be treated as direct published matches. A preference for in-person or video appointments is not treated as a match.

Sources:

- https://www.kidshelpline.com.au/about/about-khl
- https://www.kidshelpline.com.au/get-help/phone-counselling

### eheadspace

eheadspace provides free online and phone support with youth mental health clinicians for young people aged 12 to 25 and their families. It publishes webchat, phone and email channels. It does not publish a national guarantee of video appointments, in-person appointments, a particular wait or a specific clinician, so those features are shown as partial or needing confirmation.

Sources:

- https://headspace.org.au/online-and-phone-support/connect-with-us/
- https://headspace.org.au/online-and-phone-support/connect-with-us/faqs/

### BRAVE Self-Help

The University of Queensland describes BRAVE Self-Help as a free, self-directed online CBT-based program for Australian young people aged 8 to 17 and their parents. The teenager program covers ages 12 to 17. It is therefore a direct match when self-directed online support and zero family cost are important, but it is not presented as practitioner-led video or in-person care.

Source:

- https://exp.psy.uq.edu.au/brave/

### headspace centres

headspace centres provide youth mental health services for ages 12 to 25 and are described nationally as free or low cost. Appointment modes, waiting time, continuity and exact service arrangements vary locally. TAYA-STEPS therefore treats in-person access as a published match and marks local operational details as things to check rather than guessing them.

Sources:

- https://headspace.org.au/welcome-to-headspace-centres/
- https://headspace.org.au/headspace-centres/

## Local service discovery

A static TAYA-STEPS deployment should not maintain its own national clinic directory. It links to official directories for local discovery.

A mature service-connected version could integrate with Healthdirect Australia's National Health Services Directory. Healthdirect publishes standards-based FHIR APIs for real-time service lookup and supports third-party integration through a formal onboarding, agreement, testing and production-access process.

Sources:

- https://about.healthdirect.gov.au/what-we-do/portfolio/nhsd
- https://about.healthdirect.gov.au/what-we-do/portfolio/nhsd/integration-hub
- https://about.healthdirect.gov.au/what-we-do/portfolio/nhsd/integration-hub/getting-started

## Data maintenance

`data/trusted-services.json` is the source of truth. Every curated entry records the provider, audience, public URL, source URL, published facts and feature-level mapping. The current data version is `AUS-PUBLIC-SVC-2026-08-20`.

Before a public release, service information should be rechecked on a defined schedule and whenever a provider materially changes access arrangements. A future NHSD integration should replace manually maintained local service details where suitable structured data are available.
