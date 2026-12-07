# @boundary in practice (Angular 22.3)

Demo for the article *Angular v22.2: @boundary in practice*. `@boundary` is in developer preview since Angular 22.2; route error boundaries (section 6) since 22.3. The demo as the article first shipped it, on 22.2, is tagged `2026-10-01-angular-boundary-in-practice`.

Every caught error is also reported to a custom `ErrorHandler` (`src/app/error-log.ts`) and shown in the log at the bottom of the page.

## What to try

1. **`$error` and `$reset()`.** Make the chart throw. *Try again* only recovers once the cause is gone.
2. **Several `@error` blocks with `when`.** Throw a `ChartError` and you get the chart-specific fallback. Throw a plain `Error`, then *Retry*, and you get the generic one. While a fallback is showing, the primary block doesn't re-render until `$reset()`.
3. **An errored `resource()`.** `order.value()` throws while the resource is in error, and the boundary catches it. The *loading guard* checkbox shows why the guard (`isLoading() && !hasValue()`) matters. Untick it, make the request fail, reload, then untick the failure and press *Retry: reload(); $reset()*: it resets while the resource is still reloading, `value()` is `undefined`, the child crashes, and the fallback comes straight back. *Reload, wait, then $reset()* works with or without the guard. Without the guard, the very first page load hits the same crash.
4. **Event handlers aren't caught.** The click error goes to `ErrorHandler.handleError`, and the boundary stays as it was.
5. **No `@error` matches.** The inner boundary only handles a `ChartError`. Throw a plain `Error` and nothing matches, so Angular throws a `BoundaryError` (the original error is its `cause`) and the outer, page-level boundary catches it. Set the select back to *no error* before *Retry*.

6. **Route error boundaries (22.3).** `withErrorBoundaries()` in `app.config.ts` sets a `defaultErrorComponent`, and `users/:id` overrides it with its own `errorComponent`, which receives the error and still gets the `id` param. Routes are in `src/app/routes.ts`. What each link shows (checked on 22.3.2):
   - `users/broken` (template expression), `settings` (constructor), `invoices` (failed `resource()` read): a fallback in the outlet, and the error reaches `onError`. It does not reach `ErrorHandler`, neither `handleError` nor `onViewError`.
   - `guarded` (a guard that throws) and `lazy-broken` (a `loadComponent` that rejects): no fallback. Both fail during navigation, the URL stays where it was, and the error goes to `withNavigationErrorHandler` and to `ErrorHandler.handleError`.
   - No reset API: navigating away recovers, and so does a param change on the same route (`users/broken` → `users/42`).

## Gotcha

`ErrorHandler.onViewError` runs synchronously while Angular renders. Writing a signal there throws `NG0600` and breaks the boundary, so `ErrorLog.add()` defers the write with `queueMicrotask`.

```bash
npm ci
npm start
```
