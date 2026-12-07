import { ApplicationConfig, ErrorHandler, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withErrorBoundaries,
  withNavigationErrorHandler,
} from '@angular/router';
import { ErrorLog, LoggingErrorHandler } from './error-log';
import { RouteErrorFallback, routes } from './routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: LoggingErrorHandler },
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Section 6: route error boundaries (developer preview since 22.3).
      withErrorBoundaries({
        defaultErrorComponent: RouteErrorFallback,
        onError: (error) => inject(ErrorLog).add({ source: 'router onError', message: error.message }),
      }),
      // Errors during navigation (guards, resolvers) never reach the boundary: they land here.
      withNavigationErrorHandler((event) =>
        inject(ErrorLog).add({ source: 'navigation error', message: String((event.error as Error)?.message ?? event.error) }),
      ),
    ),
  ],
};
