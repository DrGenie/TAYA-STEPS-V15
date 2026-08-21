# TAYA-STEPS data and security architecture

## Public demonstration

The public demonstration:

- runs as a static web application
- keeps a non-identifying session record in browser memory
- does not send the record to a remote research database
- allows local JSON export from Methods
- contains no participant authentication

## Live research deployment

A live research deployment requires:

- an approved participant pathway
- a locked empirical DCE model
- a locked service scenario
- secure-submit mode
- an approved HTTPS endpoint
- opaque role tokens
- backend dyad linkage
- institutional data storage and access controls

## Role separation

Young-person and parent/carer records are submitted independently. The browser record does not contain the dyad identifier in live mode. The approved backend resolves dyad linkage from the authenticated opaque role token. The token is not copied into the research record.

## Data minimisation

The preference application should collect only the data required for the approved protocol. Identifying recruitment information should remain in the appropriate recruitment or participant-management system rather than being added to the preference model unless explicitly required.

## Public hosting

Static hosting can deliver the interface. It should not be treated as the research database. The approved live architecture should store research data in an institutionally supported environment appropriate to the sensitivity and ethics requirements of the project.
