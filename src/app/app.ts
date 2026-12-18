import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AnalysisState } from './analysis/analysis-state';
import type { StoreAnalysis } from './analysis/store-analysis';
import { StoreList } from './explorer/store-list/store-list';
import { StoreMap } from './explorer/store-map/store-map';
import { HANAU } from './shared/study-area';

@Component({
  selector: 'app-root',
  imports: [DatePipe, StoreMap, StoreList],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly analysis = inject(AnalysisState);
  protected readonly areaName = HANAU.name;
  protected readonly analyses = computed<readonly StoreAnalysis[]>(() => this.analysis.snapshot()?.stores ?? []);

  constructor() {
    this.analysis.loadDefault();
  }
}
