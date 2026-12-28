**English** · [Italiano](SECURITY.it.md) · [TascaBit](README.md)

# TascaBit security policy

## Report a vulnerability privately

If a problem could expose someone’s data, run untrusted code or bypass a security control, **keep the details out of public issues, discussions and pull requests**.

1. In the GitHub repository, open **Security → Advisories → Report a vulnerability** if the button is available.
2. If private reporting is unavailable, use a private contact listed by the maintainer. If none is listed, ask for a private channel in a public issue with only this message, “How can I contact the maintainer privately about a security concern?”
3. Wait for a private channel before sharing technical details. If the problem concerns a particular host or a modified copy, contact its operator privately too.

For gameplay bugs, translation errors and other ordinary issues, see [Contributing](CONTRIBUTING.md).

## What to include in a private report

- The affected page or game, the version or commit if known, and whether you used a browser tab or an installed web app.
- Browser, operating system and any relevant storage settings.
- What you expected, what happened, who could be affected and the minimum steps needed to reproduce it using your own test data.
- Any workaround you found. Remove personal details, credentials, private URLs and unrelated data from attachments.

Use a separate browser profile and a copy you control. Avoid testing against other players or live services. Coordinate disclosure with the maintainer before publishing details.

## Protections and limits

| Area | How TascaBit handles it |
| --- | --- |
| Local saves | [Save loading](dist/save-state.mjs) checks length, format, game and version. [Game-specific validation](dist/save-validation.mjs) checks the state before restoration. These checks do not make scores tamper-proof. |
| Interface | [Translations](dist/language.mjs) are inserted as text. The [icon picker](dist/app-icon.js) accepts a fixed list of icon identifiers. |
| Pages | Each HTML page includes a Content Security Policy and a no-referrer policy. The [frame guard](dist/guard.js) hides the interface and disables interaction when embedded. |

People using the same browser profile and scripts running on the same origin can read or change stored data. See [Privacy and local data](PRIVACY.md) for what is saved and how to erase it.

## Hosting checklist

- Serve only [`dist/`](dist/) over HTTPS. Use a dedicated origin if other applications on the same host are outside your control. Different paths on one origin share browser storage.
- Check the actual HTTP responses against [`dist/_headers`](dist/_headers). Some hosts ignore this file. Configure equivalent headers at the host where supported.
- Check the home page, a game and an installation page. In particular, `frame-ancestors` requires an HTTP header. The page’s meta policy and JavaScript guard cannot supply it. Also check the permissions policy, MIME type protection and HTTPS enforcement.

The local server in the README is for development. It does not apply the rules in `_headers`.
