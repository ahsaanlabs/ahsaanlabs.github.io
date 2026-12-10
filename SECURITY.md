# Security policy

## Report a vulnerability

Please report privately and do **not** open a public issue.

- Use GitHub's **Report a vulnerability** button on the repository's Security tab (private reporting), or
- e-mail asifahsaan1@gmail.com with the subject "Ahsaan Labs security".

Include what you found, how to reproduce it and the page or file. You will get a reply as soon as possible, usually within a week. Please allow time to fix it before telling anyone else.

## In scope

The website, the labs, sign-in, the admin pages, `firestore.rules`, exported PDF/PowerPoint files and the build scripts.

## Out of scope

Denial-of-service tests, attacks on Google, GitHub or Firebase themselves, social engineering, and findings that need access to someone else's account.

## What the project does by design

- No passwords, secrets or service keys are in this repository. The Firebase web configuration is public by design; access is controlled by `firestore.rules`.
- No student rosters or personal records are stored in the repository.
- Lab calculations run in the browser. Generated PDF and PowerPoint files are made on the user's device.

## Please do not

Access, change or delete other users' data, or run automated scans that load the live database.

Thank you for helping keep learners safe.
