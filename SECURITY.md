# Security Policy

## Supported Versions

Bundle IDs Parser does not currently publish versioned releases. Security fixes are applied to the latest revision of the default branch only.

| Version | Supported |
| --- | --- |
| Latest `main` branch revision | :white_check_mark: |
| Earlier commits, archived copies, and downstream forks | :x: |

Before reporting a vulnerability, reproduce it against the latest `main` revision when doing so is safe. Users should update to the newest supported revision to receive security fixes.

## Reporting a Vulnerability

Report suspected vulnerabilities privately through the repository's [GitHub Security Advisory form](https://github.com/adops-tool/Google-Play-bundle-IDs/security/advisories/new).

**Do not open a public GitHub Issue, pull request, discussion, or social-media post for a suspected security vulnerability.** Public disclosure before maintainers can investigate and prepare a fix may put users at risk.

Include the following information in the private report:

- A concise description of the vulnerability and its security impact;
- The affected commit, file, function, browser, and operating system;
- Reproduction steps or a minimal proof of concept;
- Preconditions and required user interaction;
- Expected and observed behavior;
- Any known mitigations or workarounds; and
- Whether the vulnerability is already public or has been reported elsewhere.

Do not include live credentials, API keys, access tokens, personal data, or proprietary page HTML. Use synthetic values and the smallest safe proof of concept. If sensitive test material is essential, first ask the maintainers through the private advisory before sharing it.

Maintainers will review the report, assess severity and affected versions, coordinate a correction, and communicate through the private advisory. Please allow a reasonable remediation period before disclosure. Coordinate publication with the maintainers so users can update before technical details become public.

## Security and Privacy Model

Bundle IDs Parser is a static, client-side application. Parsing, filtering, sorting, deduplication, and export processing occur locally in the user's browser. The upstream application has no backend parsing service, telemetry collector, analytics endpoint, or account system.

The only application-initiated network requests are same-origin requests for static application resources, including locale dictionaries. Pasted HTML and extracted identifiers are not included in those requests.

Any third-party API keys used with project functionality or downstream integrations are processed locally or strictly client-side. The upstream application currently requires no API key and ships no embedded credentials. The project does **not** collect, log, transmit, or store user API keys or personal data on external servers. It also does not persist pasted HTML or extracted identifiers in `localStorage`; only language and theme preferences are stored there.

Contributors must preserve these guarantees. A change that adds an external API, remote error reporting, analytics, telemetry, or server-side processing requires explicit security and privacy review, clear user disclosure, and opt-in behavior where applicable.

Client-side processing does not make exposed credentials safe. Users integrating a third-party API must use provider-restricted keys, follow the provider's browser-client guidance, avoid committing secrets, and understand that a secret delivered to browser JavaScript can be inspected by the browser user.

## Security Scope

Security-sensitive areas include:

- Execution or DOM injection caused by pasted, uploaded, or dropped HTML;
- Unauthorized transmission or persistence of input, identifiers, credentials, or personal data;
- Malicious locale content or unsafe translation rendering;
- Clipboard access that occurs without an explicit user action;
- Unsafe file creation, filename handling, or object-URL lifecycle behavior;
- Dependency or supply-chain changes that violate the zero-dependency model;
- Static-host configuration that enables content-type confusion, script injection, or unintended data exposure; and
- Bypasses of browser security boundaries introduced by project code.

Store-page changes that merely reduce extraction accuracy, unsupported URL formats, and ordinary false positives are generally functional bugs rather than vulnerabilities unless they create a concrete confidentiality, integrity, or code-execution impact.

## Disclosure Expectations

- Keep the report and all supporting material private until coordinated disclosure.
- Do not test against systems or data you do not own or have explicit permission to assess.
- Minimize access to user data and stop testing if sensitive information is exposed.
- Do not use social engineering, denial of service, destructive testing, or credential attacks.
- Give maintainers a reasonable opportunity to investigate and release a correction.

Good-faith reports that follow this policy are appreciated. This policy does not authorize activity that violates applicable law or third-party terms.
