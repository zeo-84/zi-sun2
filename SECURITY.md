# Security Policy

## Reporting a Vulnerability

If you discover a security issue in this project, please do **not** open a public issue with exploit details.

Instead, report it privately to the project owner via:
- Telegram: https://t.me/ziiisun
- Instagram: https://instagram.com/ziii.sun

Please include:
- A clear description of the issue and impact
- Steps to reproduce / proof of concept (if available)
- Suggested fix (optional)

## Scope

This repository is a static landing page (HTML/CSS/JS) intended for GitHub Pages hosting.
There is no backend, database, or authentication system in this codebase.

## Notes

- Do not commit secrets (API keys, tokens, private keys, `.env` files).
- External links should use `rel="noopener noreferrer"` when using `target="_blank"`.
- User-generated or dynamic content must be escaped before insertion into the DOM.
