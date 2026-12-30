// Satellite Oil Spill Detection & Lookalike Discrimination Component (Sections 1, 2, 3)

export function renderSpillDetectionTab(container, { currentScenario, onStartSourceInvestigation }) {
  let activeSensor = "sar"; // "sar" | "optical"
  let activeViewMode = "combined"; // "original" | "detection" | "mask" | "heatmap" | "combined"
  let overlayOpacity = 0.75;
  let thresholdDb = -16.5;

  const satData = currentScenario.satellite;
  const spill = currentScenario.spill;
  const lookalike = satData.lookalikeClassification;

  function render() {
    const currentSat = activeSensor === "sar" ? satData.sar : satData.optical;

    container.innerHTML = `
      <div class="spill-detection-view">
        <!-- HEADER STRIP -->
        <div class="drift-model-header-strip">
          <div class="drift-header-title-block">
            <div class="drift-title-row">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg>
              <h2>AI Satellite Oil Spill Segmentation & Multi-Sensor Intelligence</h2>
              <span class="transparent-heuristic-badge">${currentSat.satellite}</span>
            </div>
            <p style="font-size:12px; color:var(--text-muted);">
              Multi-spectral and radar satellite intelligence pipeline executing deep convolutional segmentation, lookalike discrimination, and spill parameter extraction.
            </p>
          </div>

          <!-- SENSOR SWITCHER PILL -->
          <div class="sensor-switcher-pill">
            <button class="sensor-btn ${activeSensor === 'sar' ? 'active' : ''}" id="btn-sensor-sar">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
              Sentinel-1 SAR (Radar)
            </button>
            <button class="sensor-btn ${activeSensor === 'optical' ? 'active' : ''}" id="btn-sensor-optical">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>
              Sentinel-2 EO (Optical)
            </button>
          </div>
        </div>

        <!-- PIPELINE FLOW STATUS BAR -->
        <div class="detection-pipeline-flow-bar">
          <div class="dp-step done"><span>01</span> Satellite Ingest (${currentSat.satellite})</div>
          <div class="dp-arrow">&rarr;</div>
          <div class="dp-step done"><span>02</span> Preprocessing (${activeSensor === 'sar' ? 'Lee Speckle Filtering' : 'Atmospheric Correction'})</div>
          <div class="dp-arrow">&rarr;</div>
          <div class="dp-step done"><span>03</span> AI Segmentation (${satData.modelUsed.split(' ')[0]})</div>
          <div class="dp-arrow">&rarr;</div>
          <div class="dp-step done"><span>04</span> Binary Mask</div>
          <div class="dp-arrow">&rarr;</div>
          <div class="dp-step current"><span>05</span> Spill Characterization</div>
        </div>

        <!-- MAIN GRID: VIEWER & LOOKALIKE / PROFILE SIDEBAR -->
        <div class="sar-pipeline-grid">
          <!-- MAIN SATELLITE CANVAS CARD -->
          <div class="sar-viewer-card">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border-subtle); padding-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-weight:700; color:#fff; font-size:12.5px;">
                  ${activeSensor === 'sar' ? 'C-Band Radar Backscatter (σ° Intensity Array)' : 'High-Resolution True-Color & SWIR Anomaly'}
                </span>
                <span style="font-size:11px; color:var(--cyan); font-family:var(--font-mono);">
                  ${activeSensor === 'sar' ? `${satData.sar.mode} | ${satData.sar.polarization}` : satData.optical.bands}
                </span>
              </div>

              <!-- VIEW MODE BUTTONS -->
              <div class="view-mode-buttons-tray">
                <button class="view-mode-btn ${activeViewMode === 'original' ? 'active' : ''}" data-mode="original">Original</button>
                <button class="view-mode-btn ${activeViewMode === 'detection' ? 'active' : ''}" data-mode="detection">AI Detection</button>
                <button class="view-mode-btn ${activeViewMode === 'mask' ? 'active' : ''}" data-mode="mask">Mask</button>
                <button class="view-mode-btn ${activeViewMode === 'heatmap' ? 'active' : ''}" data-mode="heatmap">Confidence</button>
                <button class="view-mode-btn ${activeViewMode === 'combined' ? 'active' : ''}" data-mode="combined">Combined</button>
              </div>
            </div>

            <!-- SIMULATED SATELLITE HIGH-RES CANVAS -->
            <div class="sar-canvas-wrapper" id="satellite-screen">
              <!-- Radar sweep grid lines -->
              <svg width="100%" height="100%" style="position:absolute; inset:0; opacity:${activeSensor === 'sar' ? '0.18' : '0.08'};">
                <defs>
                  <pattern id="radarGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00e5ff" stroke-width="0.75"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#radarGrid)" />
                <circle cx="50%" cy="50%" r="80" fill="none" stroke="#00e5ff" stroke-dasharray="4,4"/>
                <circle cx="50%" cy="50%" r="160" fill="none" stroke="#00e5ff" stroke-dasharray="4,4"/>
              </svg>

              <!-- Ocean texture gradient -->
              <div style="position:absolute; inset:0; background: ${activeSensor === 'sar' ? 'radial-gradient(circle at 48% 46%, #0b1c36 0%, #030812 100%)' : 'radial-gradient(circle at 48% 46%, #08283e 0%, #03101c 100%)'};"></div>

              <!-- SATELLITE SLICK GRAPHICS -->
              <svg width="100%" height="100%" viewBox="0 0 540 360" style="position:relative; z-index:2;">
                <!-- ORIGINAL SATELLITE SURFACE -->
                ${activeSensor === 'sar' ? `
                  <!-- Radar dark backscatter damping -->
                  <path 
                    d="M 180 160 C 190 120, 260 95, 310 110 C 370 125, 410 150, 390 195 C 370 230, 310 245, 260 235 C 210 225, 160 210, 180 160 Z" 
                    fill="#02050b" 
                    stroke="#07152b" 
                    stroke-width="3"
                  />
                ` : `
                  <!-- Optical sea surface with metallic sunglint & rainbow sheen -->
                  <path 
                    d="M 180 160 C 190 120, 260 95, 310 110 C 370 125, 410 150, 390 195 C 370 230, 310 245, 260 235 C 210 225, 160 210, 180 160 Z" 
                    fill="#0e1a24" 
                    stroke="#1c3548" 
                    stroke-width="2"
                  />
                  <!-- Optical rainbow dispersion sheen ring -->
                  <path 
                    d="M 175 155 C 185 115, 265 90, 315 105 C 375 120, 415 145, 395 200 C 375 235, 315 250, 255 240 C 205 230, 155 205, 175 155 Z" 
                    fill="none" 
                    stroke="rgba(0, 229, 255, 0.4)" 
                    stroke-width="4"
                  />
                `}

                <!-- AI DETECTION BOUNDING BOX -->
                ${activeViewMode === 'detection' || activeViewMode === 'combined' ? `
                  <rect x="150" y="85" width="280" height="175" fill="none" stroke="rgba(0, 229, 255, 0.6)" stroke-width="1.5" stroke-dasharray="6,4"/>
                  <rect x="150" y="70" width="160" height="16" fill="rgba(0, 229, 255, 0.2)"/>
                  <text x="155" y="82" fill="#00e5ff" font-size="10" font-family="monospace" font-weight="bold">AI_DETECTION: ${currentScenario.confidencePct}% CONF</text>
                ` : ''}

                <!-- SEGMENTATION MASK (Binary / Color) -->
                ${activeViewMode === 'mask' || activeViewMode === 'combined' ? `
                  <path 
                    d="M 180 160 C 190 120, 260 95, 310 110 C 370 125, 410 150, 390 195 C 370 230, 310 245, 260 235 C 210 225, 160 210, 180 160 Z" 
                    fill="rgba(0, 229, 255, ${overlayOpacity * 0.35})" 
                    stroke="#00e5ff" 
                    stroke-width="2" 
                    stroke-dasharray="4, 4"
                  />
                  <!-- Thick emulsion core -->
                  <path 
                    d="M 230 165 C 240 145, 290 135, 320 145 C 350 160, 355 185, 335 200 C 305 215, 260 210, 240 195 Z" 
                    fill="rgba(255, 51, 102, ${overlayOpacity * 0.45})" 
                    stroke="#ff3366" 
                    stroke-width="1.5"
                  />
                ` : ''}

                <!-- CONFIDENCE HEATMAP GRADIENT -->
                ${activeViewMode === 'heatmap' ? `
                  <defs>
                    <radialGradient id="heatmapGrad" cx="55%" cy="50%" r="45%">
                      <stop offset="0%" stop-color="#ff3366" stop-opacity="0.8"/>
                      <stop offset="45%" stop-color="#ff9900" stop-opacity="0.6"/>
                      <stop offset="75%" stop-color="#00e5ff" stop-opacity="0.3"/>
                      <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
                    </radialGradient>
                  </defs>
                  <path 
                    d="M 180 160 C 190 120, 260 95, 310 110 C 370 125, 410 150, 390 195 C 370 230, 310 245, 260 235 C 210 225, 160 210, 180 160 Z" 
                    fill="url(#heatmapGrad)" 
                    stroke="#ff3366" 
                    stroke-width="1.5"
                  />
                ` : ''}

                <!-- Centroid crosshair & target marker -->
                <circle cx="285" cy="170" r="4" fill="#00e5ff"/>
                <line x1="285" y1="135" x2="285" y2="205" stroke="#00e5ff" stroke-width="1" stroke-opacity="0.7"/>
                <line x1="250" y1="170" x2="320" y2="170" stroke="#00e5ff" stroke-width="1" stroke-opacity="0.7"/>
                <text x="295" y="174" fill="#fff" font-size="10" font-family="monospace" font-weight="bold">${currentScenario.centroid.display}</text>
              </svg>

              <!-- In-Viewer Telemetry HUD -->
              <div class="hud-bottom-left">
                <span>ACQ: <strong>${currentSat.acquisitionTime}</strong></span>
                <span>SENSOR: <strong>${activeSensor === 'sar' ? currentSat.sensor : currentSat.satellite}</strong></span>
                <span>MODEL: <strong>${satData.modelUsed.split(' ')[0]}</strong></span>
              </div>

              <div class="hud-bottom-right">
                <span style="color:var(--cyan);">RESOLUTION: <strong>${currentSat.resolution}</strong></span>
                <span>${activeSensor === 'sar' ? `DAMPING: <strong>${currentSat.dampingRatioDb}</strong>` : `CLOUD: <strong>${currentSat.cloudCoverPct}%</strong>`}</span>
              </div>
            </div>

            <!-- OPACITY & THRESHOLD CONTROLS -->
            <div class="sar-controls-strip">
              <div style="display:flex; align-items:center; gap:10px; width:45%;">
                <span style="font-size:11px; color:var(--text-muted); white-space:nowrap;">Overlay Opacity:</span>
                <input type="range" class="slider-input-range" id="overlay-opacity-slider" min="0.1" max="1" step="0.05" value="${overlayOpacity}">
                <span style="font-family:var(--font-mono); font-size:11px; color:var(--cyan); width:35px;" id="opacity-readout">${Math.round(overlayOpacity * 100)}%</span>
              </div>

              <div style="display:flex; align-items:center; gap:10px; width:50%;">
                <span style="font-size:11px; color:var(--text-muted); white-space:nowrap;">Detection Threshold (dB):</span>
                <input type="range" class="slider-input-range" id="sar-threshold-slider" min="-24" max="-10" step="0.5" value="${thresholdDb}">
                <span style="font-family:var(--font-mono); font-size:11px; color:var(--cyan); width:55px;" id="threshold-readout">${thresholdDb} dB</span>
              </div>
            </div>
          </div>

          <!-- SIDEBAR: FALSE-POSITIVE ANALYSIS & SPILL CHARACTERIZATION PROFILE -->
          <div class="sar-sidebar-card">
            <!-- SECTION 2: FALSE POSITIVE / LOOKALIKE ANALYSIS -->
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="section-label-with-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span>AI False-Positive & Lookalike Analysis</span>
              </div>

              <div class="lookalike-classification-banner">
                <div style="font-size:12px; font-weight:800; color:var(--cyan);">
                  ${lookalike.classificationSummary}
                </div>
                <div style="font-size:10.5px; color:var(--text-muted); margin-top:2px;">
                  Multi-spectral backscatter & texture discrimination matrix
                </div>
              </div>

              <!-- Probability Density Bars -->
              <div class="probability-bars-list">
                <div class="prob-row">
                  <div class="prob-label"><span>Mineral Oil Spill</span> <strong style="color:var(--cyan);">${lookalike.oilSpillPct}%</strong></div>
                  <div class="prob-track"><div class="prob-fill full" style="width:${lookalike.oilSpillPct}%;"></div></div>
                </div>
                <div class="prob-row">
                  <div class="prob-label"><span>Low-Wind Calm Area (<3 m/s)</span> <strong>${lookalike.lowWindPct}%</strong></div>
                  <div class="prob-track"><div class="prob-fill low" style="width:${lookalike.lowWindPct * 5}%;"></div></div>
                </div>
                <div class="prob-row">
                  <div class="prob-label"><span>Natural Biogenic Slick</span> <strong>${lookalike.naturalSlickPct}%</strong></div>
                  <div class="prob-track"><div class="prob-fill low" style="width:${lookalike.naturalSlickPct * 5}%;"></div></div>
                </div>
                <div class="prob-row">
                  <div class="prob-label"><span>Algae / Biological Bloom</span> <strong>${lookalike.algaePct}%</strong></div>
                  <div class="prob-track"><div class="prob-fill low" style="width:${lookalike.algaePct * 5}%;"></div></div>
                </div>
                <div class="prob-row">
                  <div class="prob-label"><span>Sensor Noise / Speckle</span> <strong>${lookalike.sensorNoisePct}%</strong></div>
                  <div class="prob-track"><div class="prob-fill low" style="width:${lookalike.sensorNoisePct * 5}%;"></div></div>
                </div>
              </div>

              <!-- Scientific Rationale Bullets -->
              <div class="scientific-rationale-box">
                <span style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase;">AI CLASSIFICATION RATIONALE:</span>
                <ul class="rationale-bullets">
                  ${lookalike.reasoning.map(r => `<li>${r}</li>`).join('')}
                </ul>
              </div>
            </div>

            <!-- SECTION 3: AUTOMATIC SPILL CHARACTERIZATION PROFILE -->
            <div class="spill-profile-card">
              <div class="section-label-with-icon" style="color:#fff;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff9900" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <span>Automated Spill Profile</span>
              </div>

              <div class="spill-profile-stats-grid">
                <div class="spill-stat-item">
                  <span class="ss-label">SPILL ID</span>
                  <span class="ss-val" style="color:var(--cyan); font-family:var(--font-mono);">${spill.spillId}</span>
                </div>
                <div class="spill-stat-item">
                  <span class="ss-label">CONFIDENCE</span>
                  <span class="ss-val" style="color:#00e676;">${spill.confidence}</span>
                </div>
                <div class="spill-stat-item">
                  <span class="ss-label">SURFACE AREA</span>
                  <span class="ss-val">${spill.areaKm2} km²</span>
                </div>
                <div class="spill-stat-item">
                  <span class="ss-label">PERIMETER</span>
                  <span class="ss-val">${spill.perimeterKm} km</span>
                </div>
                <div class="spill-stat-item">
                  <span class="ss-label">DIMENSIONS</span>
                  <span class="ss-val">${currentScenario.lengthKm} × ${currentScenario.widthKm} km</span>
                </div>
                <div class="spill-stat-item">
                  <span class="ss-label">ORIENTATION</span>
                  <span class="ss-val">${spill.orientation}</span>
                </div>
                <div class="spill-stat-item" style="grid-column: span 2;">
                  <span class="ss-label">ESTIMATED VOLUME RANGE</span>
                  <span class="ss-val" style="color:#fff; font-size:13px;">${spill.estimatedVolumeM3} <span style="font-size:11px; color:var(--text-muted);">(${spill.volumeRange})</span></span>
                </div>
                <div class="spill-stat-item" style="grid-column: span 2;">
                  <span class="ss-label">BONN APPEARANCE CODE</span>
                  <span class="ss-val" style="font-size:11.5px; color:var(--text-secondary);">${spill.bonnAppearance}</span>
                </div>
              </div>

              <!-- CTA BUTTON TO TRIGGER BACKWARD DRIFT -->
              <button class="start-investigation-cta-btn" id="start-investigation-cta-btn">
                <span>Start Source Investigation</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Sensor Toggle
    container.querySelector('#btn-sensor-sar').addEventListener('click', () => {
      activeSensor = 'sar';
      render();
    });
    container.querySelector('#btn-sensor-optical').addEventListener('click', () => {
      activeSensor = 'optical';
      render();
    });

    // View Mode buttons
    container.querySelectorAll('.view-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeViewMode = btn.getAttribute('data-mode');
        render();
      });
    });

    // Sliders
    const opSlider = container.querySelector('#overlay-opacity-slider');
    opSlider.addEventListener('input', (e) => {
      overlayOpacity = parseFloat(e.target.value);
      container.querySelector('#opacity-readout').textContent = `${Math.round(overlayOpacity * 100)}%`;
    });

    const thSlider = container.querySelector('#sar-threshold-slider');
    thSlider.addEventListener('input', (e) => {
      thresholdDb = parseFloat(e.target.value);
      container.querySelector('#threshold-readout').textContent = `${thresholdDb} dB`;
    });

    // CTA Button
    container.querySelector('#start-investigation-cta-btn').addEventListener('click', () => {
      onStartSourceInvestigation();
    });
  }

  render();
}
