import { inject, Injectable, signal } from '@angular/core';
import type { Observable } from 'rxjs';
import { forkJoin, map, switchMap } from 'rxjs';
import { BuildingSource } from '../buildings/building-source';
import { StoreSource } from '../stores/store-source';
import type { AnalysisSnapshot } from './store-analysis';
import { HANAU } from '../shared/study-area';
import { analyseStores } from './store-analysis';

export type DataOrigin = 'default' | 'live';

export type SyncState =
  | { readonly status: 'idle' }
  | { readonly status: 'syncing' }
  | { readonly status: 'failed'; readonly message: string };

/**
 * App state: the data the explorer shows.
 * Starts with the bundled data; `sync()` replaces it with live data.
 * If the sync fails, the current data stays.
 */
@Injectable({ providedIn: 'root' })
export class AnalysisState {
  private readonly stores = inject(StoreSource);
  private readonly buildings = inject(BuildingSource);

  private readonly snapshotState = signal<AnalysisSnapshot | null>(null);
  private readonly originState = signal<DataOrigin>('default');
  private readonly syncStateValue = signal<SyncState>({ status: 'idle' });

  readonly snapshot = this.snapshotState.asReadonly();
  readonly origin = this.originState.asReadonly();
  readonly syncState = this.syncStateValue.asReadonly();

  loadDefault(): void {
    const analysis = forkJoin([this.stores.loadDefault(), this.buildings.loadDefault()]).pipe(
      map(([stores, buildings]) => analyseStores(stores, buildings, HANAU)),
    );
    this.load(analysis, 'default');
  }

  sync(): void {
    if (this.syncStateValue().status === 'syncing') return;
    this.syncStateValue.set({ status: 'syncing' });

    const analysis = this.stores.fetchStores().pipe(
      switchMap((stores) =>
        this.buildings.fetchCandidates(stores.stores).pipe(map((buildings) => analyseStores(stores, buildings, HANAU))),
      ),
    );
    this.load(analysis, 'live');
  }

  private load(analysis: Observable<AnalysisSnapshot>, origin: DataOrigin): void {
    analysis.subscribe({
      next: (snapshot) => {
        this.snapshotState.set(snapshot);
        this.originState.set(origin);
        this.syncStateValue.set({ status: 'idle' });
      },
      error: (error: unknown) => {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.syncStateValue.set({ status: 'failed', message });
      },
    });
  }
}
