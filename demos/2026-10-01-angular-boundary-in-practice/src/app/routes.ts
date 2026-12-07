import { Component, computed, input, resource } from '@angular/core';
import { Routes } from '@angular/router';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ── Routed pages ─────────────────────────────────────────────────────────────

@Component({
  selector: 'app-route-home',
  template: `<div class="card">🏠 Pick a route above. Each one fails in a different place.</div>`,
})
export class RouteHome {}

/** Throws while rendering when the id is "broken". Has its own errorComponent. */
@Component({
  selector: 'app-user-page',
  template: `<div class="card">👤 User {{ name() }}</div>`,
})
export class UserPage {
  readonly id = input.required<string>(); // bound from the :id param (withComponentInputBinding)
  protected readonly name = computed(() => {
    if (this.id() === 'broken') throw new Error(`User "${this.id()}" has malformed data`);
    return `#${this.id()}`;
  });
}

/** Throws in its constructor. No errorComponent, so the default one shows. */
@Component({
  selector: 'app-settings-page',
  template: `<div class="card">⚙️ Settings</div>`,
})
export class SettingsPage {
  constructor() {
    throw new Error('SettingsPage constructor failed');
  }
}

/** Reads a resource that fails: value() throws in the error state. */
@Component({
  selector: 'app-invoices-page',
  template: `
    @if (invoices.isLoading()) {
      <div class="card">Loading invoices…</div>
    } @else {
      <div class="card">🧾 {{ invoices.value() }} invoices</div>
    }
  `,
})
export class InvoicesPage {
  protected readonly invoices = resource({
    loader: async (): Promise<number> => {
      await delay(600);
      throw new Error('Invoice service returned 500');
    },
  });
}

// ── Fallbacks ────────────────────────────────────────────────────────────────

/** The app-wide fallback (defaultErrorComponent). */
@Component({
  selector: 'app-route-error',
  template: `<div class="fallback">Route fallback (default): {{ error()?.message }}</div>`,
})
export class RouteErrorFallback {
  readonly error = input<Error>();
}

/** The fallback for users/:id only. Route params still bind, next to the error. */
@Component({
  selector: 'app-user-error',
  template: `<div class="fallback">User {{ id() }} couldn't be shown: {{ error()?.message }}</div>`,
})
export class UserErrorFallback {
  readonly error = input<Error>();
  readonly id = input<string>();
}

// ── Routes ───────────────────────────────────────────────────────────────────

export const routes: Routes = [
  { path: '', component: RouteHome },
  { path: 'users/:id', component: UserPage, errorComponent: UserErrorFallback },
  { path: 'settings', component: SettingsPage },
  { path: 'invoices', component: InvoicesPage },
  {
    // A guard that throws fails during navigation: the boundary never sees it.
    path: 'guarded',
    component: RouteHome,
    canActivate: [
      () => {
        throw new Error('canActivate guard failed');
      },
    ],
  },
  {
    // A lazy chunk that fails to load fails during navigation (checked on 22.3.2): no fallback,
    // withNavigationErrorHandler and ErrorHandler.handleError get it instead.
    path: 'lazy-broken',
    loadComponent: () => Promise.reject(new Error('Lazy chunk failed to load')),
  },
];
