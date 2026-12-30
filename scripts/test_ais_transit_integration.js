// Automated Validation Test for AIS Transit Count Integration
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

import {
  aisTransitMetadata,
  aisTransitRadiusStats,
  aisTransitOverlay,
  aisIntensityLevels,
  getTransitAtLocation,
  getScenarioTransitSummary
} from '../src/data/aisTransitData.js';

import { dataSourcesData } from '../src/data/dataSources.js';
import { PIPELINE_STEPS } from '../src/components/PipelineStatus.js';
import { scenarios } from '../src/data/scenarios.js';
import { JUDGE_STOPS } from '../src/components/JudgeModeGuide.js';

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

console.log('\n=== AIS TRANSIT COUNT INTEGRATION VERIFICATION ===\n');

// 1. Metadata Verification
console.log('1. Metadata & Dataset Specification');
assert(aisTransitMetadata.fileName === 'ais-transit-count-2025.tif', 'GeoTIFF filename is ais-transit-count-2025.tif');
assert(aisTransitMetadata.crs === 'EPSG:3857', 'CRS is EPSG:3857');
assert(aisTransitMetadata.resolutionMeters === 100.0, 'Resolution is 100.0 meters');
assert(aisTransitMetadata.width === 360676 && aisTransitMetadata.height === 56286, 'Raster dimensions match: 360,676 x 56,286');
assert(aisTransitMetadata.totalPixels > 20000000000, 'Total pixels > 20 billion');

// 2. Radius Search Statistics (Calculated from Raw GeoTIFF)
console.log('\n2. Radius Statistics Calculations');
const r5 = aisTransitRadiusStats['5km'];
const r10 = aisTransitRadiusStats['10km'];
const r25 = aisTransitRadiusStats['25km'];
const r50 = aisTransitRadiusStats['50km'];

assert(r5 && r5.totalTransits === 101077, '5km radius total transits: 101,077');
assert(r10 && r10.totalTransits === 465962, '10km radius total transits: 465,962');
assert(r25 && r25.totalTransits === 1770056, '25km radius total transits: 1,770,056');
assert(r25 && r25.maxDensity === 187, '25km radius peak cell density: 187 transits');
assert(r25 && r25.coveragePct === 91.6, '25km radius navigable coverage: 91.6%');
assert(r25 && r25.trafficDensity === 'VERY HIGH', '25km radius traffic density: VERY HIGH');
assert(r50 && r50.totalTransits === 5241029, '50km radius total transits: 5,241,029');

// 3. Scenario Summaries & Geographic Coverage
console.log('\n3. Scenario Geographic Coverage');
const gomSummary = getScenarioTransitSummary('gulf-of-mexico', '25km');
assert(gomSummary.hasCoverage === true, 'Gulf of Mexico has coverage');
assert(gomSummary.totalTransits === 1770056, 'GOM 25km returns 1,770,056 transits');
assert(gomSummary.trafficDensity === 'VERY HIGH', 'GOM returns VERY HIGH density');

const socalSummary = getScenarioTransitSummary('santa-barbara', '25km');
assert(socalSummary.hasCoverage === true, 'Southern California scenario has authentic GeoTIFF coverage');
assert(socalSummary.totalTransits > 30000000, `SoCal returns ${socalSummary.totalTransits.toLocaleString()} transits`);
assert(socalSummary.trafficDensity === 'VERY HIGH', 'SoCal returns VERY HIGH density');

const cpbSummary = getScenarioTransitSummary('chesapeake-bay', '25km');
assert(cpbSummary.hasCoverage === true, 'Chesapeake Bay scenario has authentic GeoTIFF coverage');
assert(cpbSummary.totalTransits > 10000000, `Chesapeake Bay returns ${cpbSummary.totalTransits.toLocaleString()} transits`);
assert(cpbSummary.trafficDensity === 'VERY HIGH', 'Chesapeake Bay returns VERY HIGH density');

const unknownSummary = getScenarioTransitSummary('unknown-region', '25km');
assert(unknownSummary.hasCoverage === false, 'Unknown scenario correctly marked as NO COVERAGE');

// 4. Spatial Query Grid
console.log('\n4. Spatial Query Grid');
const originQuery = getTransitAtLocation(28.0254, -88.9911);
assert(originQuery.inCoverage === true, 'GOM Origin query returns inCoverage: true');
assert(originQuery.transitCount > 0, `GOM Origin cell transit count: ${originQuery.transitCount} transits`);

const socalQuery = getTransitAtLocation(33.58, -118.15);
assert(socalQuery.inCoverage === true, 'SoCal Origin query returns inCoverage: true');
assert(socalQuery.transitCount > 0, `SoCal Origin cell transit count: ${socalQuery.transitCount} transits`);

const cpbQuery = getTransitAtLocation(36.85, -75.68);
assert(cpbQuery.inCoverage === true, 'Chesapeake Origin query returns inCoverage: true');
assert(cpbQuery.transitCount > 0, `Chesapeake Origin cell transit count: ${cpbQuery.transitCount} transits`);

const outsideQuery = getTransitAtLocation(0.0, 0.0);
assert(outsideQuery.inCoverage === false, 'Point outside coverage correctly returns inCoverage: false');

// 5. Public GeoTIFF Raster Assets
console.log('\n5. Preprocessed Web Assets');
const gomPng = path.join(rootDir, 'public', 'data', 'ais-transit-gom-density.png');
const socalPng = path.join(rootDir, 'public', 'data', 'ais-transit-socal-density.png');
const cpbPng = path.join(rootDir, 'public', 'data', 'ais-transit-chesapeake-density.png');
const metaPath = path.join(rootDir, 'public', 'data', 'ais-transit-metadata.json');
const statsPath = path.join(rootDir, 'public', 'data', 'ais-transit-stats.json');

assert(fs.existsSync(gomPng), 'public/data/ais-transit-gom-density.png exists');
assert(fs.existsSync(socalPng), 'public/data/ais-transit-socal-density.png exists');
assert(fs.existsSync(cpbPng), 'public/data/ais-transit-chesapeake-density.png exists');
assert(fs.existsSync(metaPath), 'public/data/ais-transit-metadata.json exists');
assert(fs.existsSync(statsPath), 'public/data/ais-transit-stats.json exists');

// 6. Data Sources Tab Integration
console.log('\n6. Data Sources & Provenance');
assert(dataSourcesData.loadedProjectDataset !== undefined, 'dataSourcesData includes loadedProjectDataset');
assert(dataSourcesData.loadedProjectDataset.fileName === 'ais-transit-count-2025.tif', 'Filename correctly documented in dataSources');
assert(dataSourcesData.loadedProjectDataset.status === 'LOADED & ACTIVE', 'Status is LOADED & ACTIVE');

// 7. Judge Mode Steps
console.log('\n7. Judge Mode 13-Stop Pipeline');
assert(JUDGE_STOPS.length === 13, `Judge Mode has 13 steps (found ${JUDGE_STOPS.length})`);
const stop7 = JUDGE_STOPS[6];
const stop8 = JUDGE_STOPS[7];
assert(stop7.title.includes('AIS Transit Count') || stop7.title.includes('Density'), `Step 7 is: "${stop7.title}"`);
assert(stop8.title.includes('Vessel Traffic') || stop8.title.includes('Density'), `Step 8 is: "${stop8.title}"`);

// 8. Pipeline Status Steps
console.log('\n8. Case Pipeline Steps');
const step6 = PIPELINE_STEPS.find(s => s.id === 6);
assert(step6 && step6.label.includes('AIS Transit'), `Step 6 is: "${step6.label}"`);

console.log(`\n========================================`);
console.log(`Total Checks: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('All AIS Transit Count Integration tests passed successfully!\n');
}
