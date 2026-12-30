// Data Sources Tab Component (Screenshot 1 & Section 10)
import { dataSourcesData } from '../data/dataSources.js';

export function renderDataSourcesTab(container, { currentScenario }) {
  container.innerHTML = `
    <div class="data-sources-view">
      <!-- HEADER BOX -->
      <div class="data-sources-header-box">
        <div class="ds-title-row">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>
          <h2>${dataSourcesData.header.title}</h2>
          <span class="ds-repo-badge">${dataSourcesData.header.badge}</span>
        </div>
        <p style="font-size:12.5px; color:var(--text-muted);">
          Comprehensive index of external satellite constellations, automatic identification system (AIS) telemetry networks, hydrodynamic models, and offline hackathon evaluation suites.
        </p>
      </div>

      <!-- CURRENT WORKSPACE BANNER -->
      <div class="current-workspace-banner">
        <div class="cw-left">
          <span class="cw-label">CURRENT EVALUATION ENVIRONMENT</span>
          <span class="cw-title">Active Benchmark Demonstration Scenario (${currentScenario.name})</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="data-tag-pill simulated">SIMULATED BENCHMARK</span>
          <span class="cw-badge">CASE #${currentScenario.caseId}</span>
        </div>
      </div>

      <!-- SECTION 0: LOADED PROJECT DATASET (AIS TRANSIT COUNT) -->
      <div style="margin-top: 14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
            <h3 style="font-size:13px; font-weight:700; color:#fff; text-transform:uppercase; letter-spacing:0.5px;">Loaded Project Dataset (Historical AIS Transit Count)</h3>
          </div>
          <span class="data-tag-pill observed" style="background:rgba(0,229,255,0.12); border-color:var(--cyan); color:var(--cyan);">AUTHENTIC GEOTIFF FILE</span>
        </div>

        <div class="loaded-dataset-card" style="background:var(--bg-card); border:1px solid var(--border-glow); border-radius:var(--radius-md); padding:18px; display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:16px; font-weight:800; color:#fff;">${dataSourcesData.loadedProjectDataset.title}</span>
                <code style="font-size:11px; background:#060d1a; color:var(--cyan); padding:2px 6px; border-radius:4px; border:1px solid var(--border-subtle);">${dataSourcesData.loadedProjectDataset.fileName}</code>
              </div>
              <p style="font-size:12px; color:var(--text-muted); margin-top:4px;">
                Primary authoritative repository for aggregate vessel fairway density and marine traffic analysis.
              </p>
            </div>

            <div style="display:flex; gap:6px;">
              <span class="rank-badge critical" style="background:rgba(0,230,118,0.15); border:1px solid var(--low); color:var(--low);">
                ${dataSourcesData.loadedProjectDataset.status}
              </span>
              <span class="rank-badge high" style="background:rgba(0,229,255,0.15); border:1px solid var(--cyan); color:var(--cyan);">
                PRIMARY AIS DATASET
              </span>
            </div>
          </div>

          <!-- Metadata Parameters Grid -->
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:10px;">
            <div class="param-card">
              <span class="param-card-label">Source Provider</span>
              <span class="param-card-value" style="font-size:12px;">NOAA / BOEM MarineCadastre</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Raster Format</span>
              <span class="param-card-value" style="font-size:12px;">GeoTIFF (Tiled 512×512, LZW)</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Coordinate System</span>
              <span class="param-card-value" style="font-size:12px; color:var(--cyan); font-family:var(--font-mono);">EPSG:3857 (Web Mercator)</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Spatial Resolution</span>
              <span class="param-card-value" style="font-size:12px; color:#ff9900; font-family:var(--font-mono);">${dataSourcesData.loadedProjectDataset.resolution}</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Raster Dimensions</span>
              <span class="param-card-value" style="font-size:12px; font-family:var(--font-mono);">${dataSourcesData.loadedProjectDataset.dimensions}</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">File Size on Disk</span>
              <span class="param-card-value" style="font-size:12px; font-family:var(--font-mono);">${dataSourcesData.loadedProjectDataset.fileSize}</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Temporal Coverage</span>
              <span class="param-card-value" style="font-size:12px;">${dataSourcesData.loadedProjectDataset.temporalPeriod}</span>
            </div>
            <div class="param-card">
              <span class="param-card-label">Geographic Extent</span>
              <span class="param-card-value" style="font-size:12px;">US EEZ & Contiguous Waters</span>
            </div>
          </div>

          <!-- Processing & Methodology Context -->
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div style="font-size:11.5px; color:var(--text-secondary); line-height:1.5; background:var(--bg-primary); padding:10px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-subtle);">
              <strong style="color:#fff;">Operational Role & Preprocessing:</strong> ${dataSourcesData.loadedProjectDataset.role}. ${dataSourcesData.loadedProjectDataset.processingPipeline}
            </div>
            <div style="font-size:11.5px; color:var(--text-secondary); line-height:1.5; background:var(--bg-primary); padding:10px 12px; border-radius:var(--radius-sm); border:1px solid var(--border-subtle);">
              <strong style="color:#00e5ff;">Provenance & Forensic Distinction:</strong> ${dataSourcesData.loadedProjectDataset.methodologyNote}
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-subtle); padding-top:10px;">
            <span style="font-size:11px; color:var(--text-muted);">
              Data Origin: <code>/Users/pratyushsharma/Desktop/aqua trace/ais-transit-count-2025.tif</code>
            </span>
            <a href="${dataSourcesData.loadedProjectDataset.url}" target="_blank" rel="noopener noreferrer" class="repo-link-external">
              <span>marinecadastre.gov/ais</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
            </a>
          </div>
        </div>
      </div>

      <!-- SECTION 1: LIVE / API-READY REPOSITORIES -->
      <div style="margin-top: 10px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--low)" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg>
            <h3 style="font-size:13px; font-weight:700; color:#fff; text-transform:uppercase; letter-spacing:0.5px;">Live & API-Capable Telemetry Data Sources</h3>
          </div>
          <span class="data-tag-pill observed">OBSERVED / PRODUCTION APIs</span>
        </div>

        <div class="repositories-grid-row">
          ${dataSourcesData.repositories.map(repo => {
            let badgeClass = 'ais';
            if (repo.badge.includes('RADAR')) badgeClass = 'radar';
            if (repo.badge.includes('PHYSICS')) badgeClass = 'physics';

            return `
              <div class="repo-card">
                <div class="repo-card-top">
                  <div class="repo-icon-box">
                    ${repo.id === 'noaa-ais' ? `
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>
                    ` : repo.id === 'copernicus-sar' ? `
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
                    ` : `
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
                    `}
                  </div>
                  <span class="repo-badge-pill ${badgeClass}">${repo.badge}</span>
                </div>
                <h3>${repo.title}</h3>
                <p>${repo.description}</p>
                <div style="font-size:10.5px; color:var(--text-muted); margin: 6px 0;">
                  API Endpoint: <code style="color:var(--cyan); background:#060d1a; padding:2px 4px; border-radius:3px;">${repo.id === 'noaa-ais' ? 'api.spire.com/v1/ais' : repo.id === 'copernicus-sar' ? 'dataspace.copernicus.eu/odata/v1' : 'nomads.ncep.noaa.gov/dods/gfs_0p25'}</code>
                </div>
                <a href="${repo.url}" target="_blank" rel="noopener noreferrer" class="repo-link-external">
                  <span>${repo.linkText}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </a>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- SECTION 2: SIMULATED HACKATHON BENCHMARK DATASETS -->
      <div style="margin-top: 20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff9900" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <h3 style="font-size:13px; font-weight:700; color:#fff; text-transform:uppercase; letter-spacing:0.5px;">Simulated Benchmark Datasets (SIH26143 Offline Evaluation)</h3>
          </div>
          <span class="data-tag-pill simulated">STANDARDIZED BENCHMARK</span>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:12px;">
          <div class="repo-card">
            <div class="repo-card-top">
              <span class="data-tag-pill simulated">SCENARIO 1</span>
              <span class="rank-badge critical">GULF OF MEXICO</span>
            </div>
            <h3 style="margin-top:8px;">Case #AT-GOM-2026-084</h3>
            <p>Mississippi Canyon operational discharge. 18 correlated AIS vessels, high-contrast Sentinel-1 C-Band SAR with 8-bit damping matrix and lookalike cross-check.</p>
            <div style="font-size:10.5px; color:var(--text-muted); margin-top:6px;">
              Ground Truth: <strong>MT PACIFIC VOYAGER</strong> (MMSI: 352981000)
            </div>
          </div>

          <div class="repo-card">
            <div class="repo-card-top">
              <span class="data-tag-pill observed">SCENARIO 2</span>
              <span class="rank-badge high">SOUTHERN CALIFORNIA</span>
            </div>
            <h3 style="margin-top:8px;">Case #AT-SBC-2026-042</h3>
            <p>San Pedro Channel & Long Beach tanker fairway. 10 correlated Pacific vessels, coastal hydrodynamic current vectors, and sensitive Bolsa Chica & Catalina Island landfall projections. Backed by NOAA GeoTIFF.</p>
            <div style="font-size:10.5px; color:var(--text-muted); margin-top:6px;">
              Ground Truth: <strong>MT PACIFIC TITAN</strong> (MMSI: 367128450)
            </div>
          </div>

          <div class="repo-card">
            <div class="repo-card-top">
              <span class="data-tag-pill observed">SCENARIO 3</span>
              <span class="rank-badge high">CHESAPEAKE BAY</span>
            </div>
            <h3 style="margin-top:8px;">Case #AT-CPB-2026-015</h3>
            <p>Cape Henry & Norfolk deepwater approach. 10 correlated Atlantic vessels with severe speed drop anomaly, littoral drift forcing, and Back Bay National Wildlife Refuge vulnerability. Backed by NOAA GeoTIFF.</p>
            <div style="font-size:10.5px; color:var(--text-muted); margin-top:6px;">
              Ground Truth: <strong>MT CHESAPEAKE TRADER</strong> (MMSI: 367549210)
            </div>
          </div>
        </div>
      </div>

      <!-- SCIENTIFIC LITERATURE & REGULATORY STANDARDS -->
      <div class="scientific-literature-box" style="margin-top: 20px;">
        <div class="lit-header">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>
          <span>Scientific Literature & Regulatory Standards</span>
        </div>
        <ul class="lit-list">
          ${dataSourcesData.scientificLiterature.map(item => `
            <li>
              <div>
                <strong style="color:#fff;">${item.title}:</strong>
                <span>${item.citation}</span>
              </div>
            </li>
          `).join('')}
        </ul>
      </div>
    </div>
  `;
}

