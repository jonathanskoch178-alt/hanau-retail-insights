# Hanau Retail Insights

Prototype that estimates the sales area and space productivity (annual revenue per m² of sales area) for every supermarket and discount store in Hanau.

The figures are estimates built on public data and stated assumptions. They are not reported values from the retailers.

## Running it

Requirements: Node.js 22.22 or newer (or 24.15+) and npm.

```
npm install
npm start
```

Then open http://localhost:4200.

The app loads a bundled snapshot of the data, so it works offline. The **Sync** button fetches the current data from OpenStreetMap and the Hessen building service. If the live fetch fails, the app keeps showing the snapshot and its date.

The snapshot in `public/data/` holds the raw responses of both services. To recreate it with the same requests the Sync button sends:

```
npm run data:update
```

The public Overpass server is often busy and then answers "502 … at capacity". Running the command again a little later usually works.

## How it works

The app is a single Angular application. There is no backend and no database: the amount of data (one city, a few dozen stores) does not need one.

### 1. Stores

Supermarkets and discounters come from OpenStreetMap via the Overpass API: all places tagged `shop=supermarket` within the Hanau city boundary. OSM uses this tag for discounters too. For each store, the name, brand, operator and location are taken as tagged.

### 2. Buildings

Building footprints come from the ALKIS data of the Hessian State Office for Land Management and Geoinformation (HVBG), via its free WFS service "ALKIS vereinfacht" (feature type `GebaeudeBauwerk`). For each store, the app requests the buildings within 30 m of the store point and assigns one:

1. the building that contains the store point, otherwise
2. the nearest building within 30 m, otherwise
3. no building. The store is listed but gets no estimate.

For stores mapped as an area in OSM, the store point is the centre of that area.

Only entries that ALKIS classes as buildings ("Gebäude") are candidates. The same layer also contains other structures such as canopies over parking spaces ("Sonstiges Bauwerk oder sonstige Einrichtung"), which must not be matched.

With the bundled data, all 40 stores are matched: 39 lie inside a building, one lies 5 m from its building.

### 3. Sales area

```
sales area = footprint area ÷ stores in the building × 0.75
```

- **Footprint area:** area of the matched ALKIS building outline.
- **Stores in the building:** stores matched to the same building get equal parts. No public data records how the space inside a building is divided between tenants.
- **0.75:** share of the floor area that is sales floor (the rest is storage, back office and staff rooms). The Federal Administrative Court states that the ratio of sales area to gross floor area in food retail has shifted from about 2:3 to 3:4 (BVerwG, judgment of 24 November 2005, 4 C 10.04).
- **One level:** the footprint counts once. Supermarkets sell on one floor; storeys above (apartments in mixed-use buildings, car parks) do not add sales area. ALKIS records the number of storeys for only 1 of the 40 buildings, so it is not used.

The popup on the map shows the calculation for each store.

The formula is deliberately simple. For a standalone store it gives plausible values (most discounters come out at 800–1,500 m²). Its weak cases are listed under Limitations.

### 4. Space productivity

```
revenue per m² = benchmark of the store's retail line × Hanau purchasing power index / 100
```

- **Benchmark:** national space productivity of each retail line in 2025, from the Hahn Retail Real Estate Report 2026/2027, table [09] (data: TradeDimensions, bulwiengesa, as of Q2 2026, excluding online revenue). The whole table is transcribed in `productivity-benchmarks.ts`. A store gets the line whose name its OSM name or brand starts with; the longest match wins, so "REWE Center" gets the REWE Center line and "REWE Yunus Cifci" the REWE line.
- **Purchasing power index:** 94.4 (Germany = 100), Hanau's retail purchasing power for 2023, from the city's "Kennzahlen zu Hanau 2026".

Stores whose retail line is not in the table (Nahkauf, Denns BioMarkt, independent stores) get no estimate rather than a guess. With the bundled data, 26 of 40 stores have an estimate.

Catchment population and competition are not modelled. Both would need additional data (census grid) and parameters without a published source.

The popup on the map shows the calculation for each store.

## Data sources and licences

| Data | Source | Licence |
|---|---|---|
| Stores | OpenStreetMap via Overpass API | ODbL, © OpenStreetMap contributors |
| Base map | OpenStreetMap tiles | ODbL, © OpenStreetMap contributors |
| Building footprints | HVBG Hessen, ALKIS WFS | Free of charge (§ 24 HVGG), use without restriction (Datenlizenz Deutschland – Zero – 2.0) |
| Sales share 0.75 | BVerwG, judgment of 24.11.2005, 4 C 10.04 | Court ruling, cited |
| Purchasing power | Stadt Hanau, Kennzahlen zu Hanau 2026 | Published figures, cited |
| Space productivity benchmarks | Hahn Retail Real Estate Report 2026/2027, table [09] | Published figures, cited |

## Limitations

- **Benchmarks are national averages.** A single store can differ a lot from its chain average. All stores of one retail line in Hanau get the same value, because the only local input (purchasing power) is city-wide.
- **No catchment or competition effects.** Stores in dense areas with many competitors are treated the same as isolated ones.
- **14 of 40 stores have no productivity estimate,** because their retail line is not in the benchmark table.
- **The footprint is not the store.** Building outlines include storage, entrances and sometimes other tenants. The sales share is an assumption, not a measurement.
- **Large complexes are overestimated.** Where a store is part of a large building complex, the footprint includes everything in it. Example: Lidl and Rewe Center share an 18,600 m² building, so each gets about 7,000 m².
- **Shared buildings are split equally.** Kaufland and Denns BioMarkt share one building (which also holds the Kaufland car park) and get the same estimate, although Kaufland is much larger in reality.
- **Small buildings next to a store can be matched instead of the store itself.** A store point inside a small annex gives a very small estimate (e.g. one Netto at about 110 m², Oriental Food at about 24 m²).
- **Purchasing power is city-wide.** Differences between districts are not captured.
- **Hanau draws shoppers from outside.** Its retail centrality is 141.4 (Germany = 100, same source as the purchasing power index): retail revenue in Hanau is well above what residents spend. The model only lowers the benchmark for the residents' lower purchasing power and does not raise it for shoppers from outside, so it may underestimate stores that draw from the surrounding area.
- **OSM data is incomplete in places.** Missing or wrong tags lead to missing stores, or to stores without brand, operator or benchmark.
- **Space productivity says little about profit.** A store can have low revenue per m² and still be profitable.

## Assumptions

- "Supermarkets and discount stores" means OSM `shop=supermarket`. Convenience stores, kiosks, drugstores and specialist shops are excluded.
- "City limits" means the administrative boundary of the city of Hanau, not the wider district.
- "Operator/brand" is shown as one value: the OSM `brand` tag, or the `operator` tag if no brand is tagged. Stores with neither tag show "–".
- The city is fixed to Hanau. Supporting another city would need its municipality key, its purchasing power index and, for cities outside Hesse, a different building service.

## Use of AI tools

I used GPT to learn about the third-party APIs (Overpass, the ALKIS WFS) and to work out the estimation formulas.
