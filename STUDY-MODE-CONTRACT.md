# TAYA-STEPS live research deployment contract

The public repository contains a guarded live-study mode so that the research architecture can be tested without enabling participant data collection by accident.

Live mode opens only when all required governance and technical settings are present:

1. live mode is explicitly enabled
2. approved participant-information version is configured
3. approved consent or assent version is configured
4. approved ethics reference is configured
5. secure-submit data mode is enabled
6. approved HTTPS endpoint is configured
7. the model status is `APPROVED STUDY MODEL`
8. the service status is `APPROVED STUDY SCENARIO`
9. the configured service scenario exists
10. a valid opaque role token is supplied
11. the role is either young person or parent/carer

The public simulation model is marked `SIMULATED DATA ONLY`, so it cannot satisfy the live-mode guard.

## Independent role links

A young person and parent/carer receive separate links. Each link contains an opaque authentication token and role designation. The token is used only for secure submission and is excluded from the research record.

## Dyad linkage

The approved backend is responsible for mapping the independent role submissions to a dyad identifier. The browser does not create a live dyad identifier.

## Participant materials

Participant information, consent, assent, withdrawal and safeguarding content must be taken from the approved protocol and implemented during governed deployment. They are not supplied by the public simulation package.
