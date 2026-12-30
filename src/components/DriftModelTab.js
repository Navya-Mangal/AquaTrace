// Lagrangian Drift Modeling Engine Component (Screenshot 5)
import { calculateNetVector, generateStepIntegrations, generateForwardForecast } from '../utils/driftPhysics.js';
import { MaritimeMapEngine } from '../utils/mapEngine.js';

export function renderDriftModelTab(container, {
  currentScenario,
  stepIntegrations,
  onUpdateDriftParams
}) {
  let windSpeed = currentScenario.environmental.windSpeedKnots;
  let windDir = currentScenario.environmental.windDirectionDeg;
  let currentSpeed = currentScenario.environmental.currentSpeedKnots;
  let currentDir = currentScenario.environmental.currentDirectionDeg;
  let backwardHours = 24;
  let forwardHours = 48;

  let currentVectors = calculateNetVector(windSpeed, windDir, currentSpeed, currentDir);
  let currentSteps = generateStepIntegrations(currentScenario.centroid, currentVectors, backwardHours, 3);
  let forecastSteps = generateForwardForecast(currentScenario.centroid, currentVectors, forwardHours, 6);

  let driftMapEngine = null;

  function render() {
    container.innerHTML = `
      <div class="drift-model-view">
        <!-- HEADER STRIP -->
        <div class="drift-model-header-strip">
          <div class="drift-header-title-block">
            <div class="drift-title-row">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
              <h2>Lagrangian Drift Modeling Engine</h2>
              <span class="physics-prototype-badge">PHYSICS PROTOTYPE: V_net = V_current + k_wind * V_wind</span>
            </div>
            <p style="font-size:12px; color:var(--text-muted);">
              Reverses hydrodynamic and aerodynamic force vectors to estimate discharge origin, and models future spreading corridors.
            </p>
          </div>

          <button class="recalculate-drift-btn" id="recalculate-drift-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Recalculate Drift Model
          </button>
        </div>

        <!-- BODY GRID -->
        <div class="drift-body-grid">
          <!-- LEFT CONTROLS COLUMN -->
          <div class="drift-controls-column">
            <div class="vector-group-card">
              <div class="vector-group-header">
                <span style="display:flex; align-items:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/></svg>
                  Surface Wind
                </span>
                <span class="vector-header-tag" id="wind-header-val">${windSpeed} kn @ ${windDir}°</span>
              </div>

              <div class="slider-field">
                <div class="slider-field-label">
                  <span>Direction (Origin):</span>
                  <span id="wind-dir-val">${windDir}°</span>
                </div>
                <input type="range" class="slider-input-range" id="wind-dir-input" min="0" max="360" value="${windDir}">
              </div>

              <div class="slider-field">
                <div class="slider-field-label">
                  <span>Speed:</span>
                  <span id="wind-spd-val">${windSpeed} knots</span>
                </div>
                <input type="range" class="slider-input-range" id="wind-spd-input" min="0" max="40" step="0.5" value="${windSpeed}">
              </div>
            </div>

            <div class="vector-group-card">
              <div class="vector-group-header">
                <span style="display:flex; align-items:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h20"/><path d="M20 12l-4-4"/><path d="M20 12l-4 4"/></svg>
                  Ocean Current
                </span>
                <span class="vector-header-tag" id="current-header-val">${currentSpeed} kn @ ${currentDir}°</span>
              </div>

              <div class="slider-field">
                <div class="slider-field-label">
                  <span>Direction (Flowing to):</span>
                  <span id="current-dir-val">${currentDir}°</span>
                </div>
                <input type="range" class="slider-input-range" id="current-dir-input" min="0" max="360" value="${currentDir}">
              </div>

              <div class="slider-field">
                <div class="slider-field-label">
                  <span>Current Speed:</span>
                  <span id="current-spd-val">${currentSpeed} knots</span>
                </div>
                <input type="range" class="slider-input-range" id="current-spd-input" min="0" max="5" step="0.1" value="${currentSpeed}">
              </div>
            </div>

            <!-- SIMULATION TIME HORIZONS -->
            <div class="simulation-horizons-card">
              <span style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">Simulation Time Horizons</span>
              
              <div class="horizon-row">
                <span>Backward Backtrack:</span>
                <select class="horizon-select" id="horizon-backward-select">
                  <option value="12" ${backwardHours === 12 ? 'selected' : ''}>-12 Hours</option>
                  <option value="18" ${backwardHours === 18 ? 'selected' : ''}>-18 Hours</option>
                  <option value="24" ${backwardHours === 24 ? 'selected' : ''}>-24 Hours</option>
                  <option value="36" ${backwardHours === 36 ? 'selected' : ''}>-36 Hours</option>
                  <option value="48" ${backwardHours === 48 ? 'selected' : ''}>-48 Hours</option>
                </select>
              </div>

              <div class="horizon-row">
                <span>Forward Forecast:</span>
                <select class="horizon-select" id="horizon-forward-select">
                  <option value="24" ${forwardHours === 24 ? 'selected' : ''}>+24 Hours</option>
                  <option value="48" ${forwardHours === 48 ? 'selected' : ''}>+48 Hours</option>
                  <option value="72" ${forwardHours === 72 ? 'selected' : ''}>+72 Hours</option>
                </select>
              </div>
            </div>

            <!-- CALCULATED OUTPUTS -->
            <div class="drift-calculated-outputs">
              <div class="calculated-item">
                <span>Net Velocity:</span>
                <strong id="net-velocity-val">${currentVectors.netVelocityKnots} knots</strong>
              </div>
              <div class="calculated-item">
                <span>Net Bearing:</span>
                <strong id="net-bearing-val">${currentVectors.netBearingDeg}° True</strong>
              </div>
              <div class="calculated-item">
                <span>Backtrack Bearing:</span>
                <strong id="backtrack-bearing-val">${currentVectors.backtrackBearingDeg}° Reverse</strong>
              </div>
            </div>
          </div>

          <!-- RIGHT VISUALS COLUMN -->
          <div class="drift-visuals-column">
            <!-- MAP PREVIEW -->
            <div class="drift-map-preview" id="drift-map-canvas"></div>

            <!-- STEP INTEGRATIONS TABLE -->
            <div class="step-integrations-card">
              <div class="step-integrations-header">
                <h3>Lagrangian Leeway Step Integrations</h3>
                <span class="delta-badge">TIME STEP: ΔT = 3.0H</span>
              </div>

              <div class="attribution-table-container">
                <table class="attribution-table">
                  <thead>
                    <tr>
                      <th>OFFSET</th>
                      <th>TIMESTAMP (UTC)</th>
                      <th>LATITUDE</th>
                      <th>LONGITUDE</th>
                      <th>UNCERTAINTY</th>
                      <th>VELOCITY</th>
                    </tr>
                  </thead>
                  <tbody id="integrations-table-body">
                    ${currentSteps.map(step => `
                      <tr style="${step.isOriginWindow ? 'background: rgba(255, 153, 0, 0.08);' : ''}">
                        <td style="font-family:var(--font-mono); color:${step.offsetHours === 0 ? 'var(--cyan)' : step.isOriginWindow ? '#ff9900' : 'var(--text-secondary)'}; font-weight:700;">
                          ${step.offsetLabel}
                        </td>
                        <td>${step.timestampUtc}</td>
                        <td style="font-family:var(--font-mono);">${step.latDisplay}</td>
                        <td style="font-family:var(--font-mono);">${step.lonDisplay}</td>
                        <td style="font-family:var(--font-mono); color:var(--text-muted);">±${step.uncertaintyKm} km</td>
                        <td style="font-family:var(--font-mono); color:var(--cyan);">${step.velocityKnots} kn</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- AFFECTED COASTAL & MARINE ZONES SECTION -->
            <div class="coastal-impact-section">
              <div class="coastal-impact-header">
                <div class="coastal-impact-title">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff3366" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <span>Projected Coastal Landfall & Vulnerability Analysis</span>
                </div>
                <span class="delta-badge" style="background:rgba(255, 51, 102, 0.15); border-color:#ff3366; color:#ff3366;">
                  LEAD TIME: ≤ 32 HOURS
                </span>
              </div>

              <div class="coastal-zones-grid">
                ${(currentScenario.affectedCoastalZones || []).map(zone => {
                  const pClass = (zone.responsePriority || 'HIGH').toLowerCase();
                  return `
                    <div class="coastal-zone-card ${pClass}">
                      <div class="coastal-zone-top">
                        <span class="coastal-zone-name">${zone.zoneName}</span>
                        <span class="rank-badge ${pClass}">${zone.responsePriority}</span>
                      </div>
                      <div class="coastal-zone-stats">
                        <span>Distance: <strong>${zone.distanceKm} km</strong></span>
                        <span>ETA: <strong style="color:var(--cyan);">${zone.estimatedImpactHours}</strong></span>
                      </div>
                      <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">
                        ${zone.notes}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Initialize Leaflet mini map
    setTimeout(() => {
      driftMapEngine = new MaritimeMapEngine('drift-map-canvas');
      driftMapEngine.init([currentScenario.centroid.lat, currentScenario.centroid.lon], 9);
      driftMapEngine.renderScenarioData(currentScenario, currentSteps, forecastSteps);
    }, 50);

    // Event listeners for sliders
    const windDirInput = container.querySelector('#wind-dir-input');
    const windSpdInput = container.querySelector('#wind-spd-input');
    const currentDirInput = container.querySelector('#current-dir-input');
    const currentSpdInput = container.querySelector('#current-spd-input');

    const updateSliderReadouts = () => {
      windDir = Number(windDirInput.value);
      windSpeed = Number(windSpdInput.value);
      currentDir = Number(currentDirInput.value);
      currentSpeed = Number(currentSpdInput.value);

      container.querySelector('#wind-dir-val').textContent = `${windDir}°`;
      container.querySelector('#wind-spd-val').textContent = `${windSpeed} knots`;
      container.querySelector('#wind-header-val').textContent = `${windSpeed} kn @ ${windDir}°`;

      container.querySelector('#current-dir-val').textContent = `${currentDir}°`;
      container.querySelector('#current-spd-val').textContent = `${currentSpeed} knots`;
      container.querySelector('#current-header-val').textContent = `${currentSpeed} kn @ ${currentDir}°`;

      // Live calculate vector outputs
      currentVectors = calculateNetVector(windSpeed, windDir, currentSpeed, currentDir);
      container.querySelector('#net-velocity-val').textContent = `${currentVectors.netVelocityKnots} knots`;
      container.querySelector('#net-bearing-val').textContent = `${currentVectors.netBearingDeg}° True`;
      container.querySelector('#backtrack-bearing-val').textContent = `${currentVectors.backtrackBearingDeg}° Reverse`;
    };

    [windDirInput, windSpdInput, currentDirInput, currentSpdInput].forEach(inp => {
      inp.addEventListener('input', updateSliderReadouts);
    });

    container.querySelector('#horizon-backward-select').addEventListener('change', (e) => {
      backwardHours = parseInt(e.target.value);
    });

    container.querySelector('#horizon-forward-select').addEventListener('change', (e) => {
      forwardHours = parseInt(e.target.value);
    });

    // Recalculate Button Action
    container.querySelector('#recalculate-drift-btn').addEventListener('click', () => {
      currentSteps = generateStepIntegrations(currentScenario.centroid, currentVectors, backwardHours, 3);
      forecastSteps = generateForwardForecast(currentScenario.centroid, currentVectors, forwardHours, 6);

      // Notify parent app of new integrations
      onUpdateDriftParams({
        windSpeed,
        windDir,
        currentSpeed,
        currentDir,
        currentVectors,
        stepIntegrations: currentSteps,
        forecastSteps
      });

      render();
    });
  }

  render();
}
