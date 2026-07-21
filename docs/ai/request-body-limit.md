# Request Body Limit

The application configures the NestJS Express body parser in `src/main.ts` with `REQUEST_BODY_LIMIT`.

Current behavior:

- `REQUEST_BODY_LIMIT` defaults to `50mb` when the environment variable is not set.
- The limit is applied to both JSON and urlencoded request bodies.
- Large import commit requests, such as `POST /citizen-import/import/commit`, rely on this limit because the request body includes analyzed row data.

Example:

```env
REQUEST_BODY_LIMIT=50mb
```
