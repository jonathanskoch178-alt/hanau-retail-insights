import type { ElementRef } from '@angular/core';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal, viewChild } from '@angular/core';
import type { LatLngTuple, Map as LeafletMap } from 'leaflet';
import { circleMarker, geoJSON, latLngBounds, layerGroup, map as createMap, tileLayer } from 'leaflet';
import type { StoreAnalysis } from '../../analysis/store-analysis';
import { ALKIS_ATTRIBUTION } from '../../data-sources/alkis/alkis-config';
import { OSM_ATTRIBUTION } from '../../data-sources/overpass/overpass-config';
import { toLatLon } from '../../shared/geojson';
import { brandOrOperator } from '../../stores/store';
import { buildingMatchLabel } from '../building-match-label';
import { NO_BENCHMARK, productivityCalculation, productivityLabel } from '../productivity-label';
import { salesAreaCalculation, salesAreaLabel } from '../sales-area-label';

const STORE_COLOR = '#1971c2';
const BUILDING_COLOR = '#e8590c';
const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Map of the stores (circles) and their matched ALKIS buildings (outlines). */
@Component({
  selector: 'app-store-map',
  templateUrl: './store-map.html',
  styleUrl: './store-map.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreMap {
  readonly analyses = input.required<readonly StoreAnalysis[]>();

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');
  private readonly leafletMap = signal<LeafletMap | null>(null);
  private readonly buildingLayer = layerGroup([], { attribution: ALKIS_ATTRIBUTION });
  private readonly storeLayer = layerGroup();

  constructor() {
    afterNextRender(() => {
      const map = createMap(this.container().nativeElement);
      tileLayer(OSM_TILES, { maxZoom: 19, attribution: OSM_ATTRIBUTION }).addTo(map);
      this.buildingLayer.addTo(map);
      this.storeLayer.addTo(map);
      this.leafletMap.set(map);
    });

    inject(DestroyRef).onDestroy(() => this.leafletMap()?.remove());

    effect(() => {
      const map = this.leafletMap();
      if (map) this.draw(map, this.analyses());
    });
  }

  private draw(map: LeafletMap, analyses: readonly StoreAnalysis[]): void {
    this.buildingLayer.clearLayers();
    this.storeLayer.clearLayers();

    const points: LatLngTuple[] = [];

    for (const analysis of analyses) {
      const { lat, lon } = toLatLon(analysis.store.location);
      const point: LatLngTuple = [lat, lon];

      if (analysis.building.kind !== 'none') {
        geoJSON(analysis.building.building.footprint, {
          style: { color: BUILDING_COLOR, weight: 2, fillOpacity: 0.25 },
        }).addTo(this.buildingLayer);
      }
      circleMarker(point, { radius: 7, color: '#fff', weight: 2, fillColor: STORE_COLOR, fillOpacity: 1 })
        .bindPopup(popupContent(analysis))
        .addTo(this.storeLayer);
      points.push(point);
    }

    if (points.length > 0) map.fitBounds(latLngBounds(points), { padding: [24, 24] });
  }
}

/** Popup built with DOM nodes, so tag values from OSM are never interpreted as HTML. */
function popupContent({ store, building, salesArea, productivity }: StoreAnalysis): HTMLElement {
  const container = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = store.name ?? '–';

  const lines = [
    brandOrOperator(store) ?? '–',
    buildingMatchLabel(building),
    `Sales area (est.): ${salesAreaLabel(salesArea)}`,
    ...(salesArea ? [`= ${salesAreaCalculation(salesArea)}`] : []),
    `Revenue per m² (est.): ${productivityLabel(productivity)}`,
    productivity ? `= ${productivityCalculation(productivity)}` : NO_BENCHMARK,
  ];
  container.append(title);
  for (const line of lines) container.append(document.createElement('br'), line);
  return container;
}
