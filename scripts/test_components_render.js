// Test Component HTML generation
import { scenarios } from '../src/data/scenarios.js';
import { renderEvidenceReportTab } from '../src/components/EvidenceReportTab.js';
import { renderDataSourcesTab } from '../src/components/DataSourcesTab.js';
import { renderPipelineStatus, PIPELINE_STEPS } from '../src/components/PipelineStatus.js';

console.log('Testing Component Rendering...');

const mockContainer = {
  innerHTML: '',
  querySelector: () => ({ addEventListener: () => {} }),
  querySelectorAll: () => []
};

// 1. Evidence Report Tab - Gulf of Mexico
renderEvidenceReportTab(mockContainer, {
  currentScenario: scenarios['gulf-of-mexico'],
  stepIntegrations: {}
});
if (!mockContainer.innerHTML.includes('1,770,056') || !mockContainer.innerHTML.includes('VERY HIGH')) {
  console.error('FAIL: Evidence Report GOM missing transit data');
  process.exit(1);
}
console.log('✓ Evidence Report (Gulf of Mexico) rendered with authentic transit stats');

// 2. Evidence Report Tab - Southern California Bight
renderEvidenceReportTab(mockContainer, {
  currentScenario: scenarios['santa-barbara'],
  stepIntegrations: {}
});
if (!mockContainer.innerHTML.includes('33,033,170') || !mockContainer.innerHTML.includes('MT PACIFIC TITAN')) {
  console.error('FAIL: Evidence Report Southern California missing authentic transit data');
  process.exit(1);
}
console.log('✓ Evidence Report (Southern California Bight) rendered with authentic dataset stats');

// 3. Evidence Report Tab - Chesapeake Bay Approaches
renderEvidenceReportTab(mockContainer, {
  currentScenario: scenarios['chesapeake-bay'],
  stepIntegrations: {}
});
if (!mockContainer.innerHTML.includes('10,825,074') || !mockContainer.innerHTML.includes('MT CHESAPEAKE TRADER')) {
  console.error('FAIL: Evidence Report Chesapeake Bay missing authentic transit data');
  process.exit(1);
}
console.log('✓ Evidence Report (Chesapeake Bay Approaches) rendered with authentic dataset stats');

// 3. Data Sources Tab
renderDataSourcesTab(mockContainer, {
  currentScenario: scenarios['gulf-of-mexico']
});
if (!mockContainer.innerHTML.includes('ais-transit-count-2025.tif') || !mockContainer.innerHTML.includes('EPSG:3857')) {
  console.error('FAIL: Data Sources Tab missing GeoTIFF dataset info');
  process.exit(1);
}
console.log('✓ Data Sources Tab rendered with loaded GeoTIFF project dataset');

// 4. Pipeline Status
renderPipelineStatus(mockContainer, {
  activeStep: 9,
  onStepClick: () => {}
});
if (!mockContainer.innerHTML.includes('AIS Density')) {
  console.error('FAIL: Pipeline Status missing AIS step');
  process.exit(1);
}
console.log('✓ Pipeline Status component rendered with AIS step');

console.log('\nAll component rendering tests passed successfully!');
