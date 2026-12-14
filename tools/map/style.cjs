// The map's style (the client's version C, 14 Dec): OpenStreetMap's own map, simplified and toned down, with a clear
// order of streets: the main road pale orange, the road to Ägeri pale yellow, side streets white with fine edges,
// squares and pedestrian streets light grey; buildings with outlines, parks green, the lake blue; no footpaths, shops,
// stops or numbers. Its data: OpenStreetMap as vector tiles in the OpenMapTiles schema, from OpenFreeMap (the names in
// Noto Sans from there too). The lake's and the two streets' names come from draw.cjs ("lake" and "streets").
const LAT = 47.1674831;
const MPP14 = (78271.517 * Math.cos((LAT * Math.PI) / 180)) / 16384; // metres per CSS px at zoom 14
/** a width in metres on the ground, as px at every zoom */
const m = (metres) => ['interpolate', ['exponential', 2], ['zoom'], 12, metres / (MPP14 * 4), 18, metres / (MPP14 / 16)];
const poly = ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false];
const line = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false];
const notTunnel = ['!=', ['get', 'brunnel'], 'tunnel'];
const cls = (...c) => ['match', ['get', 'class'], c, true, false];
const sub = (...c) => ['match', ['get', 'subclass'], c, true, false];
const road = (id, filter, color, width, extra = {}) => ({
  id, type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', filter: ['all', line, notTunnel, ...filter],
  layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width, ...extra },
});
const fill = (id, layer, filter, color, extra = {}) => ({
  id, type: 'fill', source: 'openmaptiles', 'source-layer': layer, ...(filter ? { filter } : {}), paint: { 'fill-color': color, 'fill-antialias': true, ...extra },
});
/** street widths in metres, by class */
const W = { primary: 13, secondary: 11, tertiary: 10, minor: 7.5, service: 4 };
const C = {
  land: '#f4f2ee', green: '#dcead5', wood: '#d2e3c8', water: '#b5d5e2', building: '#e3dcd4', buildingLine: '#d1c7bc',
  casing: '#d3ccc3', primary: '#fae6c9', primaryCasing: '#e0c8a2', secondary: '#f7f3cf', secondaryCasing: '#d6cfa2',
  pedestrian: '#ecebef', pedestrianCasing: '#d7d6de', rail: '#a8a5a0', text: '#57554f', halo: '#ffffff',
};
const font = ['Noto Sans Regular'];
const empty = () => ({ type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

module.exports = {
  version: 8, name: 'PRS office map', glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: { openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, lake: empty(), streets: empty() },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': C.land } },
    fill('grass', 'landcover', cls('grass'), C.green),
    fill('wood', 'landcover', cls('wood'), C.wood),
    fill('green-use', 'landuse', cls('pitch', 'playground', 'cemetery', 'park'), C.green),
    fill('green-park', 'park', poly, C.green),
    fill('water', 'water', ['all', poly, notTunnel], C.water),
    { id: 'waterway', type: 'line', source: 'openmaptiles', 'source-layer': 'waterway', filter: ['all', notTunnel, cls('river', 'canal', 'stream')], paint: { 'line-color': C.water, 'line-width': m(3) } },
    fill('pier', 'transportation', ['all', poly, cls('pier')], C.land),
    road('pier-line', [cls('pier')], C.land, m(4)),
    fill('building', 'building', null, C.building, { 'fill-outline-color': C.buildingLine }),
    fill('square', 'transportation', ['all', poly, cls('path', 'pedestrian')], C.pedestrian, { 'fill-outline-color': C.pedestrianCasing }),
    road('service-casing', [cls('service')], C.casing, m(W.service + 2)),
    road('pedestrian-casing', [cls('path'), sub('pedestrian')], C.pedestrianCasing, m(7.5)),
    road('minor-casing', [cls('minor')], C.casing, m(W.minor + 2)),
    road('tertiary-casing', [cls('tertiary')], C.casing, m(W.tertiary + 2.5)),
    road('secondary-casing', [cls('secondary')], C.secondaryCasing, m(W.secondary + 2.5)),
    road('primary-casing', [cls('primary', 'trunk', 'motorway')], C.primaryCasing, m(W.primary + 3)),
    road('service', [cls('service')], '#ffffff', m(W.service)),
    road('pedestrian', [cls('path'), sub('pedestrian')], C.pedestrian, m(5.5)),
    road('minor', [cls('minor')], '#ffffff', m(W.minor)),
    road('tertiary', [cls('tertiary')], '#ffffff', m(W.tertiary)),
    road('secondary', [cls('secondary')], C.secondary, m(W.secondary)),
    road('primary', [cls('primary', 'trunk', 'motorway')], C.primary, m(W.primary)),
    road('rail', [cls('rail', 'transit')], C.rail, m(2.4)),
    road('rail-dash', [cls('rail', 'transit')], '#ffffff', m(1.2), { 'line-dasharray': [3, 3] }),
    {
      id: 'street_names', type: 'symbol', source: 'streets',
      layout: { 'symbol-placement': 'line-center', 'text-field': ['get', 'name'], 'text-font': font, 'text-size': 10.5, 'text-letter-spacing': 0.02, 'text-max-angle': 30 },
      paint: { 'text-color': C.text, 'text-halo-color': C.halo, 'text-halo-width': 1.4, 'text-halo-blur': 0.2 },
    },
    {
      id: 'quarter', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place', filter: cls('suburb', 'quarter', 'neighbourhood'),
      layout: { 'text-field': ['coalesce', ['get', 'name:de'], ['get', 'name']], 'text-font': font, 'text-size': 10, 'text-transform': 'uppercase', 'text-letter-spacing': 0.14 },
      paint: { 'text-color': '#8a877f', 'text-halo-color': C.halo, 'text-halo-width': 1.2 },
    },
    {
      id: 'lake_label', type: 'symbol', source: 'lake',
      layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'text-size': 12, 'text-letter-spacing': 0.08 },
      paint: { 'text-color': '#4f7f99' },
    },
  ],
};
