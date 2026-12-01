# Week 10 Cloudflare deployment setup

Status: Cloudflare production deployment and HTTP verification succeeded on 2026-12-01. See [Week 10 submission](WEEK10_SUBMISSION.md) for current workflows, verified results and remaining limitations.

Use Workers Free. This configuration does not provision Containers, paid databases, AI services, or a custom domain. Do not upgrade the account.

## Workers Builds settings

| Setting | Value |
| --- | --- |
| Repository | KTheES/ArtGuard |
| Production branch | main |
| Project name | artguard |
| Root directory | repository root (`/`) |
| Build command | `node --test cloudflare/worker.test.mjs && node frontend/scripts/build.mjs` |
| Deploy command | `npx wrangler deploy` |
| Preview command | keep dashboard default `npx wrangler preview` |

The build uses only Node built-ins. Wrangler bundles the Worker and uploads frontend/dist. Connect the repository through Workers Builds to automatically deploy subsequent pushes. Enable non-production branch builds for previews and verify a real PR preview before claiming that requirement complete.

## Verification

After deployment, use the URL actually returned by Cloudflare:

1. `/` serves the ArtGuard frontend.
2. `/health` returns HTTP 200 with `service: artguard-edge`.
3. `/runtime-config.js` provides feature flags from Worker environment variables to the existing frontend.
4. `/api/v1/auth/login` returns HTTP 503: the Spring application backend has not been deployed. This is not a full backend replacement.
5. In Workers Observability, verify request counts, errors and invocation logs. Logs are enabled by wrangler.jsonc; avoid sending credentials or personal data in URL query parameters.

## Remaining assignment evidence

- Record the successful Cloudflare build and live health response.
- Deploy the frontend on GitHub Pages, Vercel or Netlify as explicitly required by the assignment; a Workers frontend alone does not replace that requirement.
- Record a real PR preview URL and verify isolation from production.
- Link the existing container-publish workflow and document image promotion, health checks and rollback strategy.
- Do not mark Week 10 complete until the above evidence is recorded.
