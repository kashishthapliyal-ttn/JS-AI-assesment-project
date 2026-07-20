# Tests

The integration tests live with the backend for tooling simplicity (they share its
`package.json`, TypeScript config, and `pg` / `pg-mem` dependencies):

- Test suite: [`../src/backend/tests/stateMachine.test.ts`](../src/backend/tests/stateMachine.test.ts)
- Test helper (pg-mem pool + schema + seed): [`../src/backend/tests/helpers/testDb.ts`](../src/backend/tests/helpers/testDb.ts)

Run them with:

```bash
cd src/backend
npm test
```

See [../test-strategy.md](../test-strategy.md) and [../test-results.md](../test-results.md) for details.
