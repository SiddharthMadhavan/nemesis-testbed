# Nemesis Testbed

This public rehearsal exercises a stateless Fastify `POST /checkout` endpoint. Each request supplies `stock`, `qty`, unit `cents`, `coupon`, `refund` and `cancel`. Orders can use the last available unit. The coupon applies at 1,000 cents inclusive and discounts 10% rounded to the nearest cent, with ties rounded up. Refunds cannot exceed the discounted amount. Cancellation restores the initial stock and leaves nothing due. The regression tests use Fastify injection and require no listening server.

## Dependencies and execution

Use Node.js 24 with npm and Linux containers. The lockfile pins Fastify, Zod, TypeScript, Vitest and V8 coverage. TypeScript uses strict checking and NodeNext resolution.

Build the dependency-only image on a trusted Docker installation. Its build context admits only the two npm manifests. Lifecycle scripts are disabled; application code and tests are never copied into the image. Record the **immutable image ID** for isolated candidate verification.

```sh
docker build --pull -t testbed-deps .
docker image inspect testbed-deps --format '{{.Id}}'
```

For a reviewed public checkout, configure a fresh unprivileged Linux guest with the public source, tests and manifests only. Install dependencies with `npm ci --ignore-scripts` before disabling networking, or use the prebuilt image with `/node_modules` and mount just `package.json`, `tsconfig.json`, `src/` and `tests/` read-only under `/work`. Do not pass host credentials, home directories, a Docker socket or the repository's `.git` directory into the guest. Do not run generated application code on the controller host.

Run inside the isolated guest, with writable temporary space:

```sh
npm run typecheck
npm test -- --no-cache
npm run coverage -- --no-cache --coverage.reportsDirectory=/tmp/coverage
```

`npm run coverage` reruns the public suite and writes LCOV for `src/**/*.ts`. No external services or credentials are required for local checks. Keep the scanner's GitHub OIDC authorization separate from test execution.
