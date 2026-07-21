# Timezone Configuration

The application uses the `TZ` variable from `.env` as the single timezone source for application code and PostgreSQL sessions.

Current behavior:

- NestJS loads `.env` through `ConfigModule`.
- `src/app.module.ts` reads `TZ` and assigns it to `process.env.TZ` so Node.js date handling uses the configured timezone.
- The TypeORM PostgreSQL connection passes the same value through `extra.options` as `-c timezone=<TZ>`, so each database session uses the same timezone.

Example:

```env
TZ=Asia/Ho_Chi_Minh
```

Use an IANA timezone name for `TZ`.
