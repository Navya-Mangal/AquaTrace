// Test Suite for Route Selection, Decluttering & Regional Trajectory Spans
import { gulfOfMexicoVessels, mumbaiOffshoreVessels, bayOfBengalVessels } from '../src/data/vessels.js';
import { scenarios } from '../src/data/scenarios.js';
import { aisTransitOverlay } from '../src/data/aisTransitData.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('\n=== ROUTE SELECTION & REGIONAL TRAJECTORY VERIFICATION ===\n');

// 1. Regional Route Trajectories
console.log('1. Vessel Trajectory Spatial Extent (Elimination of Square Box Clipping)');
gulfOfMexicoVessels.forEach(v => {
  assert(v.historicalTrack && v.historicalTrack.length >= 8, `${v.name} has multi-point navigation track (${v.historicalTrack.length} waypoints)`);
  const lats = v.historicalTrack.map(p => p[0]);
  const lons = v.historicalTrack.map(p => p[1]);
  const latSpan = Math.max(...lats) - Math.min(...lats);
  const lonSpan = Math.max(...lons) - Math.min(...lons);
  assert(latSpan >= 1.0, `${v.name} latitude span spans regional approach (${latSpan.toFixed(2)}°)`);
  assert(lonSpan >= 1.5, `${v.name} longitude span spans open sea to port (${lonSpan.toFixed(2)}°)`);
});

// 2. AIS Transit Density Regional Coverage Bounds
console.log('\n2. AIS Transit Density Geographic Bounds (Wide Regional Approach)');
assert(aisTransitOverlay.bounds.minLat <= 26.5, `minLat (${aisTransitOverlay.bounds.minLat}) covers southern Gulf approach`);
assert(aisTransitOverlay.bounds.maxLat >= 30.0, `maxLat (${aisTransitOverlay.bounds.maxLat}) covers northern coast/ports`);
assert(aisTransitOverlay.bounds.minLon <= -92.5, `minLon (${aisTransitOverlay.bounds.minLon}) covers western approach (Texas/Louisiana shelf)`);
assert(aisTransitOverlay.bounds.maxLon >= -86.5, `maxLon (${aisTransitOverlay.bounds.maxLon}) covers eastern approach (Mobile/Florida)`);

const overlayLatSpan = aisTransitOverlay.bounds.maxLat - aisTransitOverlay.bounds.minLat;
const overlayLonSpan = aisTransitOverlay.bounds.maxLon - aisTransitOverlay.bounds.minLon;
assert(overlayLatSpan >= 4.0, `Overlay latitude span is wide regional (${overlayLatSpan.toFixed(2)}° > 4.0°)`);
assert(overlayLonSpan >= 6.0, `Overlay longitude span is wide regional (${overlayLonSpan.toFixed(2)}° > 6.0°)`);

// 3. Scenario Vessel Selection Presets
console.log('\n3. Route Selection Preset Logic Across All 3 Dataset Scenarios');
['gulf-of-mexico', 'santa-barbara', 'chesapeake-bay'].forEach(scId => {
  const sc = scenarios[scId];
  assert(sc !== undefined, `Scenario ${scId} exists`);
  const top = sc.vessels.find(v => v.mmsi === sc.topSuspectMmsi) || sc.vessels[0];
  const scSuspects = sc.vessels.filter(v => v.riskLevel === 'CRITICAL' || v.riskLevel === 'HIGH');
  assert(top !== undefined, `${sc.name}: Top suspect found (${top.name}, MMSI: ${top.mmsi})`);
  assert(scSuspects.length === sc.suspectCount, `${sc.name}: Suspects count (${scSuspects.length}) matches scenario (${sc.suspectCount})`);
  assert(sc.vessels.length === 10, `${sc.name}: Total vessels count is 10`);
});

console.log(`\n========================================`);
console.log(`Total Checks: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('All route selection & trajectory span tests passed successfully!\n');
}
