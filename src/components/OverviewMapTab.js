import { MaritimeMapEngine } from '../utils/mapEngine.js';
import { renderPipelineStatus } from './PipelineStatus.js';
import { aisTransitRadiusStats, aisTransitRadiusStatsByScenario, aisTransitMetadata, getScenarioTransitSummary } from '../data/aisTransitData.js';

export function renderOverviewMapTab(container, {
  currentScenario,
  stepIntegrations,
  forecastSteps,
  onInspectVessel,
  onNavigateTab
}) {
  const centroid = currentScenario.centroid;
  const origin = currentScenario.estimatedOrigin;
  const topSuspect = currentScenario.vessels.find(v => v.mmsi === currentScenario.topSuspectMmsi) || currentScenario.vessels[0];
  const transitSummary = getScenarioTransitSummary(currentScenario.id, '25km');
  const scenarioRadiusStats = (aisTransitRadiusStatsByScenario && aisTransitRadiusStatsByScenario[currentScenario.id]) || aisTransitRadiusStats;
  const initial25km = (scenarioRadiusStats && scenarioRadiusStats['25km']) || Object.values(scenarioRadiusStats || {})[0] || {
    totalTransits: 1770056,
    trafficDensity: 'VERY HIGH',
    meanActiveDensity: 9.84,
    maxDensity: 187,
    coveragePct: 91.6,
    activeCells: 179848,
    interpretation: 'Vessel traffic density verified from NOAA MarineCadastre GeoTIFF.'
  };

  container.innerHTML = `
    <!-- Top Incident Summary Strip -->
    <div class="incident-summary-strip">
      <div class="summary-strip-left">
        <div class="summary-stat-block">
          <span class="stat-label-tiny">ACTIVE INCIDENT</span>
          <span class="stat-val-bold">${currentScenario.incidentTitle}</span>
        </div>
        <div class="summary-stat-block">
          <span class="stat-label-tiny">SPILL AREA</span>
          <span class="stat-val-bold cyan-text">${currentScenario.spillAreaKm2} km²</span>
        </div>
        <div class="summary-stat-block">
          <span class="stat-label-tiny">CORRELATED VESSELS</span>
          <span class="stat-val-bold">${currentScenario.correlatedVesselsCount} <span style="color:#ff9900; font-size:12px;">(${currentScenario.suspectCount} suspects)</span></span>
        </div>
        <div class="summary-stat-block">
          <span class="stat-label-tiny">CONFIDENCE</span>
          <span class="stat-val-bold green-text">${currentScenario.confidencePct}%</span>
        </div>
      </div>
      <div class="coords-pill">
        ${centroid.display}
      </div>
    </div>

    <!-- 10-Step Interactive Case Progress Tracker -->
    <div id="overview-pipeline-container" style="margin-bottom: 8px;"></div>

    <!-- Main Layout Grid: Map (Left) + Incident Panel (Right) -->
    <div class="overview-layout-grid">
      <!-- MAP PANEL -->
      <div class="map-panel-card">
        <div class="map-header-bar">
          <div class="map-title-indicator">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
            Maritime GIS Map <span>| ${centroid.display}</span>
          </div>
          <div class="map-mode-controls">
            <button class="map-mode-btn active" id="btn-basemap-dark">Dark</button>
            <button class="map-mode-btn" id="btn-basemap-satellite">Satellite</button>
            <button class="map-mode-btn" id="btn-basemap-nautical">Nautical</button>
            <button class="map-action-icon-btn" id="btn-map-center" title="Center on Spill"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/></svg></button>
            <button class="map-action-icon-btn" id="btn-map-zoomin" title="Zoom In"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
            <button class="map-action-icon-btn" id="btn-map-zoomout" title="Zoom Out"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg></button>
          </div>
        </div>

        <!-- LEAFLET CANVAS -->
        <div class="map-canvas-container" id="overview-map-canvas"></div>

        <!-- TOP ROUTE FILTER STRIP (Decluttering & Custom Vessel Track Selection) -->
        <div class="map-route-filter-bar">
          <div class="route-filter-inner">
            <div class="route-filter-heading">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2.2"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span class="route-filter-title">ROUTES:</span>
            </div>

            <!-- Quick Preset Filter Buttons -->
            <div class="route-presets-group">
              <button class="route-preset-btn active" id="btn-route-preset-top" title="Show only Top Suspect trajectory">
                <span style="color:#ffd43b;">⭐</span> Top Suspect
              </button>
              <button class="route-preset-btn" id="btn-route-preset-suspects" title="Show Critical & High Risk Suspect trajectories">
                <span class="preset-indicator warning"></span> Suspects (${currentScenario.suspectCount})
              </button>
              <button class="route-preset-btn" id="btn-route-preset-all" title="Show all correlated vessel trajectories">
                <span class="preset-indicator cyan"></span> All (${currentScenario.vessels.length})
              </button>
              <button class="route-preset-btn" id="btn-route-preset-none" title="Hide all routes to declutter map">
                <span class="preset-indicator none"></span> Clear
              </button>
            </div>

            <!-- Interactive Multi-Select Custom Routes Dropdown -->
            <div class="route-dropdown-container">
              <button class="route-dropdown-toggle-btn" id="btn-route-dropdown-toggle" title="Select specific vessel routes to display">
                <span>Select Routes (<strong id="route-count-badge">1</strong>/${currentScenario.vessels.length})</span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </button>

              <div class="route-dropdown-menu" id="route-dropdown-menu" style="display:none;">
                <div class="route-menu-header">
                  <span class="menu-title">Select Vessel Routes</span>
                  <div class="menu-actions">
                    <button class="menu-action-btn" id="btn-menu-select-all">Select All</button>
                    <span class="action-divider">|</span>
                    <button class="menu-action-btn" id="btn-menu-clear">Clear</button>
                  </div>
                </div>
                <div class="route-menu-list" id="route-menu-list-items">
                  <!-- Populated dynamically -->
                </div>
                <div class="route-menu-footer">
                  <span id="route-menu-status">1 of ${currentScenario.vessels.length} routes visible</span>
                  <button class="route-menu-done-btn" id="btn-route-menu-close">Done</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ACCESSAIS FLOATING LAYERS WIDGET DOCK (Bottom-Left on Map) -->
        <div class="accessais-layers-widget" id="accessais-layers-widget">
          <div class="accessais-widget-header">
            <div class="widget-header-title">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              <span>Layers</span>
            </div>
            <button class="accessais-widget-close-btn" id="btn-toggle-layers-dock" title="Minimize / Expand Layers Panel">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="accessais-widget-body" id="accessais-widget-body">
            <!-- Layers Tab View -->
            <div class="accessais-tab-view" id="view-dock-layers">
              <div class="accessais-switches-list">
                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="eezBoundary">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">U.S. Exclusive Economic Zone</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="aisTransit">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">2025 Vessel Transit Counts</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="slick">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Spill Slick Detection</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="originDrift">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Origin Drift Backtrack</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="forecast">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Future Spread Forecast</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="vessels">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Correlated Vessels (${currentScenario.correlatedVesselsCount})</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="radius50km">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">50 km Forensic Boundary</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="historicalTracks">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Historical AIS Tracks</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="environmentalVectors">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Forces (Wind & Current)</span>
                </label>

                <label class="accessais-switch-row">
                  <span class="switch-control">
                    <input type="checkbox" checked class="accessais-checkbox layer-chip" data-layer="coastalImpact">
                    <span class="accessais-slider"></span>
                  </span>
                  <span class="switch-title">Coastal Risk Zones</span>
                </label>
              </div>

              <!-- Opacity & Metadata Slider Row (Matches AccessAIS UI) -->
              <div class="accessais-opacity-row">
                <span class="opacity-label">Opacity:</span>
                <input type="range" min="0.1" max="1" step="0.05" value="0.75" class="accessais-opacity-slider" id="accessais-ais-opacity-slider">
                <span class="opacity-pct-label" id="accessais-opacity-val">75%</span>
                <a href="#ais-traffic-analysis" class="accessais-metadata-link" id="accessais-metadata-btn">Metadata</a>
              </div>

              <!-- Collapsible > Legend Section -->
              <div class="accessais-legend-accordion" id="accessais-transit-legend-accordion">
                <button class="accessais-legend-header-btn" id="btn-toggle-legend-collapse">
                  <span class="chevron-icon" id="legend-chevron-icon">›</span>
                  <span class="legend-text-label">Legend</span>
                </button>
                <div class="accessais-legend-body" id="accessais-legend-content" style="display:none;">
                  <div class="accessais-legend-group">
                    <div class="legend-group-heading">AIS TRANSIT COUNT (2025)</div>
                    <div class="accessais-legend-grid">
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#0077b6;"></span> 1–5 Low</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#00b4d8;"></span> 6–20 Mod</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#38bdf8;"></span> 21–50 High</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#e0f2fe;"></span> 50+ V.High</div>
                    </div>
                  </div>
                  <div class="accessais-legend-group" style="margin-top:6px;">
                    <div class="legend-group-heading">VESSEL RISK PRIORITY</div>
                    <div class="accessais-legend-grid">
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#ef4444;"></span> Critical</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#f97316;"></span> High</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#eab308;"></span> Medium</div>
                      <div class="legend-tier-cell"><span class="legend-square" style="background:#06b6d4;"></span> Low</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Basemap Tab View -->
            <div class="accessais-tab-view" id="view-dock-basemap" style="display:none;">
              <div class="accessais-basemap-list">
                <button class="basemap-choice-btn active" data-base="dark">
                  <div class="base-thumb dark-thumb"></div>
                  <span>CARTO Dark Matter</span>
                </button>
                <button class="basemap-choice-btn" data-base="satellite">
                  <div class="base-thumb sat-thumb"></div>
                  <span>Esri World Imagery</span>
                </button>
                <button class="basemap-choice-btn" data-base="nautical">
                  <div class="base-thumb naut-thumb"></div>
                  <span>OpenSeaMap Nautical</span>
                </button>
              </div>
            </div>

            <!-- Bottom Tabs: [ LAYERS ] [ BASEMAP ] -->
            <div class="accessais-dock-tab-bar">
              <button class="accessais-dock-tab active" id="btn-dock-tab-layers">LAYERS</button>
              <button class="accessais-dock-tab" id="btn-dock-tab-basemap">BASEMAP</button>
            </div>
          </div>
        </div>

        <!-- AccessAIS Bottom Status & Credits Bar -->
        <div class="accessais-bottom-status-bar">
          <div class="status-coords-pill">
            <span>WGS84 EPSG:4326</span> | <strong>${centroid.display}</strong>
          </div>
          <div class="status-credits-text">
            <span>NOAA Office for Coastal Management • BOEM MarineCadastre • POWERED BY Esri</span>
          </div>
        </div>


        <!-- 4D TIMELINE PLAYER BAR -->
        <div class="timeline-player-bar">
          <div class="timeline-controls-row">
            <div class="timeline-playback-buttons">
              <button class="timeline-play-btn" id="timeline-play-toggle" title="Play/Pause 4D Trajectory">
                <svg id="timeline-play-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </button>
              <button class="timeline-speed-btn" id="timeline-reset-pos" title="Reset to T0 Acquisition">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
              </button>
              <button class="timeline-speed-btn active" data-speed="1">1x</button>
              <button class="timeline-speed-btn" data-speed="3">3x</button>
              <button class="timeline-speed-btn" data-speed="8">8x</button>
              <span class="timeline-offset-badge" id="timeline-offset-label">Offset: 0.0h</span>
            </div>

            <div class="timeline-clock-utc">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span id="timeline-clock-display">Fri, 11 Sep 2026 04:30:00 UTC</span>
            </div>
          </div>

          <div class="timeline-slider-wrapper">
            <input 
              type="range" 
              class="timeline-slider" 
              id="timeline-range-slider" 
              min="-24" 
              max="48" 
              step="0.5" 
              value="0"
            />
            <div class="timeline-markers-track">
              <span class="marker-label">T -24h (Historical)</span>
              <span class="marker-label discharge">Discharge Window (Origin) / Vessel CPA T-14h</span>
              <span class="marker-label sar-t0">T-0 SAR Acquisition</span>
              <span class="marker-label forecast">Future Spread</span>
              <span class="marker-label">T +48h (Forecast)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT INCIDENT DOSSIER PANEL -->
      <aside class="incident-dossier-panel">
        <div class="incident-card-top">
          <div class="incident-case-meta">
            <span class="incident-id-tag">INCIDENT CASE #${currentScenario.caseId}</span>
            <span class="synthetic-pill">${currentScenario.typeTag}</span>
          </div>
          <h3 class="incident-headline">${currentScenario.incidentTitle}</h3>
        </div>

        <!-- 2x2 PARAMETERS GRID -->
        <div class="incident-stats-grid">
          <div class="param-card">
            <span class="param-card-label">Current Centroid</span>
            <span class="param-card-value">${centroid.display}</span>
          </div>
          <div class="param-card">
            <span class="param-card-label">Estimated Origin</span>
            <span class="param-card-value" style="color:#ff9900;">${origin.display}</span>
          </div>
          <div class="param-card">
            <span class="param-card-label">Discharge Window</span>
            <span class="param-card-value" style="color:#ff9900;">${currentScenario.dischargeWindow.split(' ')[0]}</span>
          </div>
          <div class="param-card">
            <span class="param-card-label">Search Radius</span>
            <span class="param-card-value">±${currentScenario.searchRadiusKm} km</span>
          </div>
        </div>

        <!-- AIS TRAFFIC ANALYSIS CARD (Sections 7, 8, 9) -->
        <div class="ais-traffic-card">
          <div class="ais-traffic-header-row">
            <div class="ais-traffic-title">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>
              <span>AIS TRAFFIC ANALYSIS</span>
            </div>
            ${transitSummary.hasCoverage ? `
              <span class="data-tag-pill observed" style="font-size:9px; padding:2px 6px;">DATASET-DERIVED</span>
            ` : `
              <span class="data-tag-pill simulated" style="font-size:9px; padding:2px 6px;">OUTSIDE COVERAGE</span>
            `}
          </div>

          ${transitSummary.hasCoverage ? `
            <div class="ais-dataset-meta-row">
              <span>Dataset: <strong style="color:#fff;">NOAA MarineCadastre 2025</strong> (GeoTIFF)</span>
              <span>Region: <strong style="color:var(--cyan);">${currentScenario.name}</strong></span>
            </div>

            <!-- RADIUS SELECTOR PILLS (Section 8) -->
            <div class="radius-selector-strip">
              <span class="radius-selector-label">SEARCH RADIUS:</span>
              <div class="radius-pills-group">
                <button class="radius-pill-btn" data-radius="5km">5 km</button>
                <button class="radius-pill-btn" data-radius="10km">10 km</button>
                <button class="radius-pill-btn active" data-radius="25km">25 km</button>
                <button class="radius-pill-btn" data-radius="50km">50 km</button>
              </div>
            </div>

            <!-- METRICS GRID (Section 8 & 9) -->
            <div class="ais-metrics-grid">
              <div class="ais-metric-box">
                <span class="ais-metric-label">TOTAL TRANSITS</span>
                <span class="ais-metric-val cyan" id="ais-val-total">${initial25km.totalTransits.toLocaleString()}</span>
                <span class="ais-metric-sub">Annual vessel transits</span>
              </div>
              <div class="ais-metric-box">
                <span class="ais-metric-label">TRAFFIC DENSITY</span>
                <span class="ais-metric-val" id="ais-val-density" style="color:${initial25km.trafficDensity === 'VERY HIGH' ? '#ff3366' : '#ff9900'};">${initial25km.trafficDensity}</span>
                <span class="ais-metric-sub" id="ais-val-mean">${initial25km.meanActiveDensity} transits/cell</span>
              </div>
              <div class="ais-metric-box">
                <span class="ais-metric-label">PEAK CELL DENSITY</span>
                <span class="ais-metric-val" id="ais-val-peak" style="color:#ff9900;">${initial25km.maxDensity.toLocaleString()}</span>
                <span class="ais-metric-sub">Max transits in 100m cell</span>
              </div>
              <div class="ais-metric-box">
                <span class="ais-metric-label">NAVIGABLE COVERAGE</span>
                <span class="ais-metric-val" id="ais-val-coverage" style="color:#00e676;">${initial25km.coveragePct}%</span>
                <span class="ais-metric-sub" id="ais-val-cells">${initial25km.activeCells.toLocaleString()} active cells</span>
              </div>
            </div>

            <div class="ais-traffic-interpretation" id="ais-traffic-interp-text">
              "${initial25km.interpretation}"
            </div>

            <div class="ais-disclaimer-note">
              <span>ℹ️</span>
              <span>Aggregate transit count establishes regional maritime fairway density. Individual vessel attribution is verified via Class-A AIS trajectories & kinematic anomaly scoring.</span>
            </div>
          ` : `
            <div class="ais-no-coverage-box">
              <div class="nc-badge-row">
                <span class="layer-dot" style="background:#ff9900;"></span>
                <strong style="color:#ff9900;">AIS Transit Count Dataset — Outside Coverage</strong>
              </div>
              <p style="font-size:11.5px; color:var(--text-muted); line-height:1.45; margin-top:6px;">
                The supplied <code>ais-transit-count-2025.tif</code> dataset contains official AIS transit records for the United States EEZ.
              </p>
            </div>
          `}
        </div>

        <!-- OCEAN & WEATHER PARAMETERS -->
        <div class="weather-vector-box">
          <span class="weather-header">Ocean & Weather Parameters</span>
          <div class="weather-values-row">
            <div class="weather-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>
              <span>Wind: <strong>${currentScenario.environmental.windSpeedKnots} kn @ ${currentScenario.environmental.windDirectionDeg}°</strong></span>
            </div>
            <div class="weather-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h20"/><path d="M20 12l-4-4"/><path d="M20 12l-4 4"/></svg>
              <span>Current: <strong>${currentScenario.environmental.currentSpeedKnots} kn @ ${currentScenario.environmental.currentDirectionDeg}°</strong></span>
            </div>
          </div>
        </div>

        <!-- TOP SUSPECT VESSEL CARD -->
        <div class="top-suspect-card">
          <div class="top-suspect-badge-row">
            <div class="suspect-label-flag">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Top Suspect Vessel
            </div>
            <span class="priority-tag-critical">${topSuspect.riskLevel}</span>
          </div>

          <div class="suspect-identity">
            <div class="suspect-name-block">
              <h4>${topSuspect.name}</h4>
              <p>${topSuspect.vesselClass} • MMSI: ${topSuspect.mmsi}</p>
            </div>
            <div class="suspect-big-score">
              <span class="score-num-huge">${topSuspect.score}</span>
              <span class="score-denom">/100 score</span>
            </div>
          </div>

          <div class="suspect-distance-desc">
            ${topSuspect.corridorSummary}
          </div>

          <div class="suspect-quick-route-row">
            <button class="suspect-route-btn active" id="btn-toggle-top-route" title="Toggle route display on map">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              <span id="top-route-btn-text">Route Visible</span>
            </button>
            <button class="suspect-route-btn" id="btn-focus-top-route" title="Fit map to full route">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Focus Route</span>
            </button>
          </div>

          <button class="inspect-evidence-btn" id="inspect-top-suspect-btn">
            Inspect Vessel Evidence &gt;
          </button>
        </div>

        <!-- CORRELATED VESSEL ROUTES QUICK-LIST -->
        <div class="vessels-route-card">
          <div class="vessels-route-header">
            <div class="vessels-route-title">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              <span>CORRELATED ROUTES</span>
            </div>
            <span class="vessels-route-sub" id="sidebar-route-status">1 active</span>
          </div>

          <div class="vessels-route-list">
            ${currentScenario.vessels.map(v => {
              const riskColorMap = {
                CRITICAL: '#ef4444',
                HIGH: '#f97316',
                MEDIUM: '#eab308',
                LOW: '#06b6d4'
              };
              const color = riskColorMap[v.riskLevel] || '#00b4d8';
              const isTop = v.rank === 1 || v.mmsi === currentScenario.topSuspectMmsi;
              return `
                <div class="vessel-route-item ${isTop ? 'selected' : ''}" data-mmsi="${v.mmsi}">
                  <div class="vessel-route-item-left">
                    <span class="rank-mini-badge" style="background:${color};">#${v.rank}</span>
                    <div class="vessel-route-info">
                      <div class="vessel-route-name" title="${v.name}">${v.name}</div>
                      <div class="vessel-route-meta">${v.vesselClass} • ${v.distance}</div>
                    </div>
                  </div>
                  <div class="vessel-route-item-actions">
                    <button class="vessel-route-toggle-btn ${isTop ? 'active' : ''}" data-mmsi="${v.mmsi}" title="Toggle route display">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    <button class="vessel-route-focus-btn" data-mmsi="${v.mmsi}" title="Center and zoom to this vessel's route">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- ACTION BUTTONS (DRIFT MODEL, SPILL DETECTION & EVIDENCE REPORT) -->
        <div class="side-action-buttons">
          <button class="side-action-btn" id="btn-jump-sar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m10 15 5-3-5-3v6Z"/></svg>
            SAR Analysis
          </button>
          <button class="side-action-btn" id="btn-jump-drift">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
            Drift Model
          </button>
          <button class="side-action-btn" id="btn-jump-report">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>
            Evidence Report
          </button>
        </div>
      </aside>
    </div>
  `;

  // Mount Pipeline Status Component
  const pipelineEl = container.querySelector('#overview-pipeline-container');
  if (pipelineEl) {
    renderPipelineStatus(pipelineEl, {
      activeStep: 9,
      onStepClick: (stepId, tab) => {
        onNavigateTab(tab);
      }
    });
  }

  // Initialize Leaflet Map with bidirectional route change sync
  const mapEngine = new MaritimeMapEngine('overview-map-canvas', {
    onVesselSelect: (vessel) => onInspectVessel(vessel),
    onRouteChange: () => {
      updateRouteSelectionUI();
    }
  });
  mapEngine.init([centroid.lat, centroid.lon], 9);
  mapEngine.renderScenarioData(currentScenario, stepIntegrations, forecastSteps);

  // --- ROUTE SELECTION & FILTERING LOGIC ---
  const dropdownToggleBtn = container.querySelector('#btn-route-dropdown-toggle');
  const dropdownMenu = container.querySelector('#route-dropdown-menu');
  const dropdownCloseBtn = container.querySelector('#btn-route-menu-close');
  const btnMenuSelectAll = container.querySelector('#btn-menu-select-all');
  const btnMenuClear = container.querySelector('#btn-menu-clear');

  const btnPresetTop = container.querySelector('#btn-route-preset-top');
  const btnPresetSuspects = container.querySelector('#btn-route-preset-suspects');
  const btnPresetAll = container.querySelector('#btn-route-preset-all');
  const btnPresetNone = container.querySelector('#btn-route-preset-none');

  const topRouteToggleBtn = container.querySelector('#btn-toggle-top-route');
  const topRouteFocusBtn = container.querySelector('#btn-focus-top-route');

  function renderRouteDropdownItems() {
    const listContainer = container.querySelector('#route-menu-list-items');
    if (!listContainer) return;

    const riskColorMap = {
      CRITICAL: '#ef4444',
      HIGH: '#f97316',
      MEDIUM: '#eab308',
      LOW: '#06b6d4'
    };

    listContainer.innerHTML = currentScenario.vessels.map(v => {
      const isSelected = mapEngine.isVesselRouteSelected(v.mmsi);
      const color = riskColorMap[v.riskLevel] || '#00b4d8';
      return `
        <div class="route-menu-row ${isSelected ? 'checked' : ''}" data-mmsi="${v.mmsi}">
          <label class="route-menu-checkbox-label">
            <input type="checkbox" class="route-menu-checkbox" data-mmsi="${v.mmsi}" ${isSelected ? 'checked' : ''} />
            <span class="route-menu-rank" style="background:${color};">#${v.rank}</span>
            <div class="route-menu-vessel-text">
              <span class="route-menu-name">${v.name}</span>
              <span class="route-menu-dest">${v.destination || 'Open Sea Corridor'} • CPA ${v.distance}</span>
            </div>
          </label>
          <button class="route-menu-focus-btn" data-mmsi="${v.mmsi}" title="Zoom to route">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </div>
      `;
    }).join('');

    // Checkbox click handlers
    listContainer.querySelectorAll('.route-menu-checkbox').forEach(cb => {
      cb.addEventListener('change', (e) => {
        e.stopPropagation();
        const mmsi = cb.getAttribute('data-mmsi');
        mapEngine.toggleVesselRoute(mmsi);
        updateRouteSelectionUI();
      });
    });

    // Dropdown row focus handlers
    listContainer.querySelectorAll('.route-menu-focus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mmsi = btn.getAttribute('data-mmsi');
        if (!mapEngine.isVesselRouteSelected(mmsi)) {
          mapEngine.toggleVesselRoute(mmsi);
        }
        mapEngine.focusOnVesselRoute(mmsi);
        updateRouteSelectionUI();
      });
    });
  }

  function updateRouteSelectionUI() {
    const selectedCount = mapEngine.getSelectedRouteMmsis().length;
    const mode = mapEngine.getRouteFilterMode();

    // Preset button highlight
    [btnPresetTop, btnPresetSuspects, btnPresetAll, btnPresetNone].forEach(b => b && b.classList.remove('active'));
    if (mode === 'top' && btnPresetTop) btnPresetTop.classList.add('active');
    else if (mode === 'suspects' && btnPresetSuspects) btnPresetSuspects.classList.add('active');
    else if (mode === 'all' && btnPresetAll) btnPresetAll.classList.add('active');
    else if (mode === 'none' && btnPresetNone) btnPresetNone.classList.add('active');

    // Count badge
    const badge = container.querySelector('#route-count-badge');
    if (badge) badge.textContent = selectedCount;

    const statusText = container.querySelector('#route-menu-status');
    if (statusText) statusText.textContent = `${selectedCount} of ${currentScenario.vessels.length} routes visible`;

    const sidebarStatus = container.querySelector('#sidebar-route-status');
    if (sidebarStatus) sidebarStatus.textContent = `${selectedCount} active`;

    // Top Suspect Card Quick Route Button
    const isTopSelected = mapEngine.isVesselRouteSelected(topSuspect.mmsi);
    if (topRouteToggleBtn) {
      topRouteToggleBtn.classList.toggle('active', isTopSelected);
      const btnText = topRouteToggleBtn.querySelector('#top-route-btn-text');
      if (btnText) btnText.textContent = isTopSelected ? 'Route Visible' : 'Show Route';
    }

    // Sidebar items sync
    container.querySelectorAll('.vessel-route-item').forEach(item => {
      const mmsi = item.getAttribute('data-mmsi');
      const isSel = mapEngine.isVesselRouteSelected(mmsi);
      item.classList.toggle('selected', isSel);
      const toggleBtn = item.querySelector('.vessel-route-toggle-btn');
      if (toggleBtn) toggleBtn.classList.toggle('active', isSel);
    });

    renderRouteDropdownItems();
  }

  // Preset Button Listeners
  if (btnPresetTop) {
    btnPresetTop.addEventListener('click', () => {
      mapEngine.setRouteFilterMode('top');
      updateRouteSelectionUI();
    });
  }
  if (btnPresetSuspects) {
    btnPresetSuspects.addEventListener('click', () => {
      mapEngine.setRouteFilterMode('suspects');
      updateRouteSelectionUI();
    });
  }
  if (btnPresetAll) {
    btnPresetAll.addEventListener('click', () => {
      mapEngine.setRouteFilterMode('all');
      updateRouteSelectionUI();
    });
  }
  if (btnPresetNone) {
    btnPresetNone.addEventListener('click', () => {
      mapEngine.setRouteFilterMode('none');
      updateRouteSelectionUI();
    });
  }

  // Dropdown Toggle & Actions
  if (dropdownToggleBtn && dropdownMenu) {
    dropdownToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = dropdownMenu.style.display !== 'none';
      dropdownMenu.style.display = isVisible ? 'none' : 'block';
      if (!isVisible) renderRouteDropdownItems();
    });

    if (dropdownCloseBtn) {
      dropdownCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdownMenu.style.display = 'none';
      });
    }

    if (btnMenuSelectAll) {
      btnMenuSelectAll.addEventListener('click', (e) => {
        e.stopPropagation();
        mapEngine.setRouteFilterMode('all');
        updateRouteSelectionUI();
      });
    }

    if (btnMenuClear) {
      btnMenuClear.addEventListener('click', (e) => {
        e.stopPropagation();
        mapEngine.setRouteFilterMode('none');
        updateRouteSelectionUI();
      });
    }

    document.addEventListener('click', (e) => {
      if (dropdownMenu && dropdownMenu.style.display !== 'none') {
        if (!dropdownMenu.contains(e.target) && !dropdownToggleBtn.contains(e.target)) {
          dropdownMenu.style.display = 'none';
        }
      }
    });
  }

  // Top Suspect Card Route Toggles
  if (topRouteToggleBtn) {
    topRouteToggleBtn.addEventListener('click', () => {
      mapEngine.toggleVesselRoute(topSuspect.mmsi);
      updateRouteSelectionUI();
    });
  }
  if (topRouteFocusBtn) {
    topRouteFocusBtn.addEventListener('click', () => {
      if (!mapEngine.isVesselRouteSelected(topSuspect.mmsi)) {
        mapEngine.toggleVesselRoute(topSuspect.mmsi);
      }
      mapEngine.focusOnVesselRoute(topSuspect.mmsi);
      updateRouteSelectionUI();
    });
  }

  // Sidebar Correlated Routes Toggles & Focus
  container.querySelectorAll('.vessel-route-toggle-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mmsi = btn.getAttribute('data-mmsi');
      mapEngine.toggleVesselRoute(mmsi);
      updateRouteSelectionUI();
    });
  });

  container.querySelectorAll('.vessel-route-focus-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mmsi = btn.getAttribute('data-mmsi');
      if (!mapEngine.isVesselRouteSelected(mmsi)) {
        mapEngine.toggleVesselRoute(mmsi);
      }
      mapEngine.focusOnVesselRoute(mmsi);
      updateRouteSelectionUI();
    });
  });

  container.querySelectorAll('.vessel-route-item').forEach(item => {
    item.addEventListener('click', (e) => {
      // If user clicks anywhere on the row except action buttons
      if (!e.target.closest('button')) {
        const mmsi = item.getAttribute('data-mmsi');
        const vessel = currentScenario.vessels.find(v => v.mmsi === mmsi);
        if (vessel) {
          if (!mapEngine.isVesselRouteSelected(mmsi)) {
            mapEngine.toggleVesselRoute(mmsi);
          }
          mapEngine.focusOnVesselRoute(mmsi);
          updateRouteSelectionUI();
        }
      }
    });
  });

  // Initial Route Selection UI Sync
  updateRouteSelectionUI();

  // Basemap switcher buttons
  const btnDark = container.querySelector('#btn-basemap-dark');
  const btnSat = container.querySelector('#btn-basemap-satellite');
  const btnNaut = container.querySelector('#btn-basemap-nautical');

  function updateActiveBasemapBtn(target) {
    [btnDark, btnSat, btnNaut].forEach(b => b.classList.remove('active'));
    target.classList.add('active');
  }

  btnDark.addEventListener('click', () => {
    mapEngine.setBasemap('dark');
    updateActiveBasemapBtn(btnDark);
  });
  btnSat.addEventListener('click', () => {
    mapEngine.setBasemap('satellite');
    updateActiveBasemapBtn(btnSat);
  });
  btnNaut.addEventListener('click', () => {
    mapEngine.setBasemap('nautical');
    updateActiveBasemapBtn(btnNaut);
  });

  // Map Navigation Buttons
  container.querySelector('#btn-map-center').addEventListener('click', () => {
    mapEngine.resetView([centroid.lat, centroid.lon], 9);
  });
  container.querySelector('#btn-map-zoomin').addEventListener('click', () => {
    mapEngine.zoomIn();
  });
  container.querySelector('#btn-map-zoomout').addEventListener('click', () => {
    mapEngine.zoomOut();
  });

  // Expose global mapEngine instance for Judge Mode and testing
  window.aquaTraceMapEngine = mapEngine;

  // Layer toggles (supports AccessAIS pill switch checkboxes and buttons)
  container.querySelectorAll('.layer-chip').forEach(chip => {
    const isCheckbox = chip.type === 'checkbox';
    const evtName = isCheckbox ? 'change' : 'click';
    chip.addEventListener(evtName, () => {
      const layerName = chip.getAttribute('data-layer');
      const isActive = isCheckbox ? chip.checked : chip.classList.toggle('active');
      mapEngine.toggleLayer(layerName, isActive);

      if (layerName === 'aisTransit') {
        const legendAccordion = container.querySelector('#accessais-transit-legend-accordion');
        if (legendAccordion) legendAccordion.style.display = isActive ? 'block' : 'none';
      }
    });
  });

  // AccessAIS Opacity Slider Listener
  const opacityInput = container.querySelector('#accessais-ais-opacity-slider');
  const opacityValLabel = container.querySelector('#accessais-opacity-val');
  if (opacityInput) {
    opacityInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (opacityValLabel) opacityValLabel.textContent = `${Math.round(val * 100)}%`;
      mapEngine.setAisOverlayOpacity(val);
    });
  }

  // AccessAIS Collapsible Legend Toggle
  const toggleLegendBtn = container.querySelector('#btn-toggle-legend-collapse');
  const legendBody = container.querySelector('#accessais-legend-content');
  const chevronIcon = container.querySelector('#legend-chevron-icon');
  if (toggleLegendBtn && legendBody) {
    toggleLegendBtn.addEventListener('click', () => {
      const isHidden = legendBody.style.display === 'none';
      legendBody.style.display = isHidden ? 'block' : 'none';
      if (chevronIcon) chevronIcon.textContent = isHidden ? '˅' : '›';
    });
  }

  // AccessAIS Dock Tabs: [ LAYERS ] [ BASEMAP ]
  const tabLayersBtn = container.querySelector('#btn-dock-tab-layers');
  const tabBasemapBtn = container.querySelector('#btn-dock-tab-basemap');
  const viewLayers = container.querySelector('#view-dock-layers');
  const viewBasemap = container.querySelector('#view-dock-basemap');
  if (tabLayersBtn && tabBasemapBtn && viewLayers && viewBasemap) {
    tabLayersBtn.addEventListener('click', () => {
      tabLayersBtn.classList.add('active');
      tabBasemapBtn.classList.remove('active');
      viewLayers.style.display = 'block';
      viewBasemap.style.display = 'none';
    });
    tabBasemapBtn.addEventListener('click', () => {
      tabBasemapBtn.classList.add('active');
      tabLayersBtn.classList.remove('active');
      viewLayers.style.display = 'none';
      viewBasemap.style.display = 'block';
    });
  }

  // AccessAIS Basemap Choice Buttons in Dock
  container.querySelectorAll('.basemap-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.basemap-choice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const baseType = btn.getAttribute('data-base');
      mapEngine.setBasemap(baseType);
    });
  });

  // AccessAIS Minimize / Expand Dock Button
  const toggleDockBtn = container.querySelector('#btn-toggle-layers-dock');
  const widgetBody = container.querySelector('#accessais-widget-body');
  if (toggleDockBtn && widgetBody) {
    toggleDockBtn.addEventListener('click', () => {
      widgetBody.classList.toggle('dock-collapsed');
    });
  }

  // AIS Traffic Radius Selector Pills (Section 8)
  container.querySelectorAll('.radius-pill-btn').forEach(pill => {
    pill.addEventListener('click', () => {
      container.querySelectorAll('.radius-pill-btn').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const rKey = pill.getAttribute('data-radius');
      const statsMap = (aisTransitRadiusStatsByScenario && aisTransitRadiusStatsByScenario[currentScenario.id]) || aisTransitRadiusStats;
      const stats = statsMap && statsMap[rKey];
      if (stats) {
        const totalEl = container.querySelector('#ais-val-total');
        const densityEl = container.querySelector('#ais-val-density');
        const meanEl = container.querySelector('#ais-val-mean');
        const peakEl = container.querySelector('#ais-val-peak');
        const coverageEl = container.querySelector('#ais-val-coverage');
        const cellsEl = container.querySelector('#ais-val-cells');
        const interpEl = container.querySelector('#ais-traffic-interp-text');

        if (totalEl) totalEl.textContent = stats.totalTransits.toLocaleString();
        if (densityEl) {
          densityEl.textContent = stats.trafficDensity;
          densityEl.style.color = stats.trafficDensity === 'VERY HIGH' ? '#ff3366' : stats.trafficDensity === 'HIGH' ? '#ff9900' : '#00e676';
        }
        if (meanEl) meanEl.textContent = `${stats.meanActiveDensity} transits/cell`;
        if (peakEl) peakEl.textContent = stats.maxDensity.toLocaleString();
        if (coverageEl) coverageEl.textContent = `${stats.coveragePct}%`;
        if (cellsEl) cellsEl.textContent = `${stats.activeCells.toLocaleString()} active cells`;
        if (interpEl) interpEl.textContent = `"${stats.interpretation}"`;
      }
    });
  });

  // Top Suspect Inspect button
  container.querySelector('#inspect-top-suspect-btn').addEventListener('click', () => {
    onInspectVessel(topSuspect);
  });

  // Jump tabs
  const sarBtn = container.querySelector('#btn-jump-sar');
  if (sarBtn) {
    sarBtn.addEventListener('click', () => {
      onNavigateTab('spill-detection');
    });
  }

  container.querySelector('#btn-jump-drift').addEventListener('click', () => {
    onNavigateTab('drift-model');
  });
  container.querySelector('#btn-jump-report').addEventListener('click', () => {
    onNavigateTab('evidence-report');
  });

  // 4D Timeline Player Logic
  const slider = container.querySelector('#timeline-range-slider');
  const offsetLabel = container.querySelector('#timeline-offset-label');
  const clockDisplay = container.querySelector('#timeline-clock-display');
  const playBtn = container.querySelector('#timeline-play-toggle');
  const playIcon = container.querySelector('#timeline-play-icon');
  const resetPosBtn = container.querySelector('#timeline-reset-pos');
  const speedBtns = container.querySelectorAll('.timeline-speed-btn[data-speed]');

  let isPlaying = false;
  let playSpeed = 1;
  let playInterval = null;
  const baseDate = new Date("2026-09-11T04:30:00Z");

  function updateTimelineUI(offsetVal) {
    slider.value = offsetVal;
    offsetLabel.textContent = `Offset: ${offsetVal >= 0 ? `+${Number(offsetVal).toFixed(1)}h` : `${Number(offsetVal).toFixed(1)}h`}`;
    
    const calculatedDate = new Date(baseDate.getTime() + offsetVal * 3600 * 1000);
    clockDisplay.textContent = calculatedDate.toUTCString().replace("GMT", "UTC");

    mapEngine.updateTimelinePosition(Number(offsetVal), currentScenario, stepIntegrations);
  }

  slider.addEventListener('input', (e) => {
    updateTimelineUI(parseFloat(e.target.value));
  });

  resetPosBtn.addEventListener('click', () => {
    if (isPlaying) togglePlay();
    updateTimelineUI(0);
  });

  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      speedBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      playSpeed = parseFloat(btn.getAttribute('data-speed'));
      if (isPlaying) {
        restartPlaybackInterval();
      }
    });
  });

  function togglePlay() {
    isPlaying = !isPlaying;
    if (isPlaying) {
      playIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
      restartPlaybackInterval();
    } else {
      playIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      if (playInterval) clearInterval(playInterval);
      playInterval = null;
    }
  }

  function restartPlaybackInterval() {
    if (playInterval) clearInterval(playInterval);
    const intervalMs = 250 / playSpeed;
    playInterval = setInterval(() => {
      let currentVal = parseFloat(slider.value);
      currentVal += 0.5;
      if (currentVal > 48) {
        currentVal = -24; // Loop around
      }
      updateTimelineUI(currentVal);
    }, intervalMs);
  }

  playBtn.addEventListener('click', togglePlay);

  return () => {
    if (playInterval) clearInterval(playInterval);
  };
}
