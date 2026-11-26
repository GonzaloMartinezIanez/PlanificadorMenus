import { Location } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { NavigationStart, Router, provideRouter } from '@angular/router';
import { Subject, of } from 'rxjs';
import { vi } from 'vitest';
import { PickerDialogService } from './picker-dialog.service';

describe('PickerDialogService', () => {
  it('returns to the original entry when closing with the dialog button', async () => {
    const closed = new Subject<void>();
    const location = {
      path: vi.fn().mockReturnValue('/recipes/create'),
      getState: () => ({}),
      go: vi.fn(() => location.path.mockReturnValue('/recipes/create?picker=ingredients')),
      back: vi.fn(),
      subscribe: () => ({ unsubscribe: vi.fn() }),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: Location, useValue: location },
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: true }) } },
      ],
    });
    const ref = {
      updateSize: vi.fn(),
      addPanelClass: vi.fn(),
      removePanelClass: vi.fn(),
      close: vi.fn(),
      beforeClosed: () => closed,
    };
    TestBed.inject(PickerDialogService).connect(ref as unknown as MatDialogRef<unknown>, 'ingredients');
    closed.next();
    await Promise.resolve();
    expect(location.back).toHaveBeenCalledExactlyOnceWith();
  });

  it('fills the mobile viewport and closes on Back without going back twice', () => {
    const popped = new Subject<PopStateEvent>();
    const closed = new Subject<void>();
    const location = {
      path: vi.fn().mockReturnValue('/home/ABC'),
      getState: () => ({}),
      go: vi.fn(),
      replaceState: vi.fn(),
      back: vi.fn(),
      subscribe: (callback: () => void) => popped.subscribe(callback),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: Location, useValue: location },
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: true }) } },
      ],
    });
    const ref = {
      updateSize: vi.fn(),
      addPanelClass: vi.fn(),
      removePanelClass: vi.fn(),
      close: vi.fn(() => closed.next()),
      beforeClosed: () => closed,
    };
    TestBed.inject(PickerDialogService).connect(ref as unknown as MatDialogRef<unknown>, 'ingredients');
    expect(ref.updateSize).toHaveBeenCalledWith('100vw', '100dvh');
    expect(location.go).toHaveBeenCalledWith('/home/ABC?picker=ingredients', '', {});
    popped.next(new PopStateEvent('popstate'));
    expect(ref.close).toHaveBeenCalled();
    expect(location.back).not.toHaveBeenCalled();
  });

  it('cleans the temporary URL before navigating to recipe details', async () => {
    const events = new Subject<NavigationStart>();
    const closed = new Subject<void>();
    const location = {
      path: vi.fn().mockReturnValue('/home/ABC'),
      getState: () => ({}),
      go: vi.fn(() => location.path.mockReturnValue('/home/ABC?picker=recipes')),
      replaceState: vi.fn(),
      back: vi.fn(),
      subscribe: () => ({ unsubscribe: vi.fn() }),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: Location, useValue: location },
        { provide: BreakpointObserver, useValue: { observe: () => of({ matches: false }) } },
      ],
    });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'events', 'get').mockReturnValue(events);
    const ref = {
      updateSize: vi.fn(),
      addPanelClass: vi.fn(),
      removePanelClass: vi.fn(),
      close: () => closed.next(),
      beforeClosed: () => closed,
    };
    TestBed.inject(PickerDialogService).connect(ref as unknown as MatDialogRef<unknown>, 'recipes');
    events.next(new NavigationStart(1, '/recipes/4'));
    await Promise.resolve();
    expect(location.replaceState).toHaveBeenCalledWith('/home/ABC', '', {});
    expect(location.back).not.toHaveBeenCalled();
  });
});
