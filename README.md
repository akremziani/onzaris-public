# Onzaris

**Sports operations platform on web, iOS, Android and in ChatGPT.**

Scheduling, referee assignment, game sheets, results and payments in one place, in French and English.

[Open in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6ac007168d708191a44ef84cfd550d66) · [88-second demo](https://youtu.be/bJ2LqVTr1_I) · [Démo en français](https://youtu.be/euHuYCvj9x4) · [App Store](https://apps.apple.com/ca/app/onzaris/id6793608599) · [Google Play](https://play.google.com/store/apps/details?id=ca.onzaris.mobile) · [onzaris.com](https://www.onzaris.com)

## Open-source scheduling tool

[Schedule Check](schedule-check/README.md) detects double bookings of venues,
teams and officials in JSON schedules. It works offline with no dependencies.
Run `node schedule-check/check.mjs schedule-check/example.json` to see a
30-minute referee conflict across a clock change.

## The MCP server

Approved by OpenAI and live in ChatGPT. It lets ChatGPT act on real league data, safely:

- **Sign-in**: OAuth 2.1 with PKCE.
- **Permissions**: role-based scopes, with read and write kept separate.
- **Human in control**: a write is refused without explicit confirmation.
- **No double actions**: writes require an idempotency key.
- **Traceability**: audit logging.

## Stack

| Part | Built with |
|---|---|
| Web app | Next.js, TypeScript, PostgreSQL |
| Mobile app | Expo, React Native (iOS and Android) |
| Payments | Stripe |
| ChatGPT app | MCP server (TypeScript SDK) |

## About this repository

[Akrem Ziani](https://github.com/akremziani) maintains the standalone
[schedule checker](schedule-check/README.md) under the [MIT license](schedule-check/LICENSE).
The production platform and MCP server remain private.

© 2026 Akrem Ziani. All rights reserved outside the schedule-check directory.
