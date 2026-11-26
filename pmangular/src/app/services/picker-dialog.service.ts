import { Location } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { take } from 'rxjs';

/** Shares viewport sizing and the temporary history entry of search dialogs. */
@Injectable({ providedIn: 'root' })
export class PickerDialogService {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly breakpoints = inject(BreakpointObserver);

  connect<T>(ref: MatDialogRef<T>, kind: 'ingredients' | 'recipes'): void {
    const originalUrl = this.location.path(true);
    const originalState = this.location.getState();
    const url = this.router.parseUrl(originalUrl);
    url.queryParams = { ...url.queryParams, picker: kind };
    const dialogUrl = this.router.serializeUrl(url);
    let navigating = false;
    let popped = false;
    const viewport = this.breakpoints.observe('(max-width: 640px)').subscribe(({ matches }) => {
      ref.updateSize(matches ? '100vw' : kind === 'ingredients' ? '75rem' : '95vw', matches ? '100dvh' : '90dvh');
      if (matches) ref.addPanelClass('app-picker-fullscreen');
      else ref.removePanelClass('app-picker-fullscreen');
    });
    this.location.go(dialogUrl, '', originalState);
    const history = this.location.subscribe(() => {
      popped = true;
      ref.close();
    });
    const navigation = this.router.events.subscribe((event) => {
      if (!(event instanceof NavigationStart) || event.navigationTrigger === 'popstate') return;
      navigating = true;
      // A recipe details link must leave a clean calendar entry behind it.
      if (this.location.path(true) === dialogUrl) this.location.replaceState(originalUrl, '', originalState);
      ref.close();
    });
    ref
      .beforeClosed()
      .pipe(take(1))
      .subscribe(() => {
        viewport.unsubscribe();
        history.unsubscribe();
        // Let a link clicked inside the dialog start its router navigation first.
        queueMicrotask(() => {
          navigation.unsubscribe();
          if (!popped && !navigating && this.location.path(true) === dialogUrl) this.location.back();
        });
      });
  }
}
