import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { StoreAnalysis } from '../../analysis/store-analysis';
import { brandOrOperator } from '../../stores/store';
import { NO_BENCHMARK, productivityCalculation, productivityLabel } from '../productivity-label';
import { salesAreaCalculation, salesAreaLabel } from '../sales-area-label';

/** Table of stores with their estimated sales area and space productivity. */
@Component({
  selector: 'app-store-list',
  templateUrl: './store-list.html',
  styleUrl: './store-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreList {
  readonly analyses = input.required<readonly StoreAnalysis[]>();

  protected readonly rows = computed(() =>
    this.analyses().map(({ store, salesArea, productivity }) => ({
      id: store.id,
      name: store.name,
      brandOrOperator: brandOrOperator(store),
      salesArea: salesAreaLabel(salesArea),
      salesAreaCalculation: salesArea ? salesAreaCalculation(salesArea) : null,
      productivity: productivityLabel(productivity),
      productivityCalculation: productivity ? productivityCalculation(productivity) : NO_BENCHMARK,
    })),
  );
}
