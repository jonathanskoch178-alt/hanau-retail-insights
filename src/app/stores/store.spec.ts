import type { Store } from './store';
import { brandOrOperator } from './store';

function store(tags: Pick<Store, 'brand' | 'operator'>): Store {
  return {
    id: 'node/1',
    name: 'Test',
    location: { type: 'Point', coordinates: [8.92, 50.13] },
    ...tags,
  };
}

describe('brandOrOperator', () => {
  it('uses the brand when tagged', () => {
    expect(brandOrOperator(store({ brand: 'Nahkauf', operator: 'M&S Markt- und Service-GmbH' }))).toBe('Nahkauf');
  });

  it('falls back to the operator without a brand', () => {
    expect(brandOrOperator(store({ brand: null, operator: 'Firat Markt' }))).toBe('Firat Markt');
  });

  it('is null when neither is tagged', () => {
    expect(brandOrOperator(store({ brand: null, operator: null }))).toBeNull();
  });
});
