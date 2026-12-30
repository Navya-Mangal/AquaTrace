// Automated Investigation Runner Component (Demo Mode - Section 21)
import { getScenarioTransitSummary } from '../data/aisTransitData.js';

export function runFullInvestigation(container, { currentScenario, onComplete, onClose }) {
  const topSuspect = currentScenario.vessels.find(v => v.mmsi === currentScenario.topSuspectMmsi) || currentScenario.vessels[0];
  const sar = currentScenario.satellite.sar;
  const transitSummary = getScenarioTransitSummary(currentScenario.id, '25km');

  const stages = [
    { id: 1, text: "Acquiring satellite imagery from Copernicus Sentinel-1 SAR & Sentinel-2 MSI...", timeMs: 650 },
    { id: 2, text: "Running DeepLabV3+ AI convolutional neural network segmentation...", timeMs: 700 },
    { id: 3, text: `Oil spill detected — confidence ${currentScenario.confidencePct}% (${currentScenario.spillAreaKm2} km² slick confirmed)...`, timeMs: 650 },
    { id: 4, text: `Loading oceanographic conditions (Wind ${currentScenario.environmental.windSpeedKnots} kn, Current ${currentScenario.environmental.currentSpeedKnots} kn)...`, timeMs: 650 },
    { id: 5, text: "Backtracking spill trajectory using Lagrangian Leeway drift equations...", timeMs: 750 },
    { id: 6, text: `Estimated source region identified at ${currentScenario.estimatedOrigin.display} (±${currentScenario.searchRadiusKm} km)...`, timeMs: 700 },
    { id: 7, text: "Loading AIS transit-count dataset (NOAA MarineCadastre 2025 GeoTIFF)...", timeMs: 650 },
    { id: 8, text: `Analysing vessel traffic around estimated source (±${currentScenario.searchRadiusKm} km)...`, timeMs: 700 },
    { id: 9, text: `AIS traffic analysis complete: ${transitSummary.trafficDensity} density (${transitSummary.totalTransits.toLocaleString()} transits in 25 km radius).`, timeMs: 650 },
    { id: 10, text: `Querying historical AIS vessel records within 50 km boundary during discharge window...`, timeMs: 750 },
    { id: 11, text: `Reconstructing 24-hour historical trajectories for ${currentScenario.correlatedVesselsCount} correlated vessels...`, timeMs: 800 },
    { id: 12, text: "Detecting AIS anomalies (speed drops, course zigzags, transmission gaps)...", timeMs: 800 },
    { id: 13, text: `Calculating 6-factor spatio-temporal vessel correlation scores (Top: ${topSuspect.name} - ${topSuspect.score}/100)...`, timeMs: 750 },
    { id: 14, text: "Generating MARPOL Annex I maritime investigation evidence report...", timeMs: 650 }
  ];

  let currentStageIndex = 0;
  let isCancelled = false;
  let timer = null;

  function renderStage() {
    if (isCancelled) return;

    if (currentStageIndex >= stages.length) {
      renderCompleted();
      return;
    }

    const stage = stages[currentStageIndex];
    const progressPct = Math.round(((currentStageIndex + 1) / stages.length) * 100);

    container.innerHTML = `
      <div class="modal-overlay-backdrop" id="runner-backdrop">
        <div class="investigation-runner-modal">
          <div class="runner-header">
            <div class="runner-brand">
              <div class="runner-pulse-spinner"></div>
              <div>
                <h3>Autonomous Forensic Investigation Pipeline</h3>
                <p>Executing live correlation across satellite, oceanographic, and AIS telemetry streams</p>
              </div>
            </div>
            <button class="modal-close-btn" id="runner-cancel-btn" title="Close Runner">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="runner-body">
            <div class="runner-progress-bar-wrap">
              <div class="runner-progress-fill" style="width: ${progressPct}%;"></div>
            </div>
            <div class="runner-progress-text-row">
              <span class="runner-stage-tag">STAGE ${stage.id} OF ${stages.length}</span>
              <span class="runner-pct-val">${progressPct}% COMPLETED</span>
            </div>

            <div class="runner-terminal-console">
              <div class="terminal-dots">
                <span style="background:#ff5f56;"></span>
                <span style="background:#ffbd2e;"></span>
                <span style="background:#27c93f;"></span>
                <span class="terminal-title">AQUATRACE_AUTONOMOUS_DAEMON.EXE</span>
              </div>
              <div class="terminal-log-stream" id="runner-log-stream">
                ${stages.slice(0, currentStageIndex + 1).map((s, idx) => `
                  <div class="terminal-log-line ${idx === currentStageIndex ? 'active-line' : 'done-line'}">
                    <span class="log-ts">[${new Date().toLocaleTimeString()}]</span>
                    <span class="log-check">${idx < currentStageIndex ? '✓' : '▶'}</span>
                    <span class="log-text">${s.text}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="runner-footer">
            <button class="report-btn secondary" id="runner-skip-btn">
              Skip Animation / Instant Results
            </button>
          </div>
        </div>
      </div>
    `;

    // Auto-scroll terminal log
    const stream = container.querySelector('#runner-log-stream');
    if (stream) stream.scrollTop = stream.scrollHeight;

    container.querySelector('#runner-cancel-btn').addEventListener('click', () => {
      isCancelled = true;
      if (timer) clearTimeout(timer);
      container.innerHTML = '';
      onClose();
    });

    container.querySelector('#runner-skip-btn').addEventListener('click', () => {
      if (timer) clearTimeout(timer);
      renderCompleted();
    });

    timer = setTimeout(() => {
      currentStageIndex++;
      renderStage();
    }, stage.timeMs);
  }

  function renderCompleted() {
    container.innerHTML = `
      <div class="modal-overlay-backdrop" id="runner-backdrop">
        <div class="investigation-runner-modal completed-modal">
          <div class="runner-header" style="border-bottom-color: rgba(0, 230, 118, 0.3);">
            <div class="runner-brand">
              <div class="completed-check-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00e676" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <div>
                <h3 style="color:#00e676;">INVESTIGATION COMPLETE</h3>
                <p>Autonomous evidence correlation synthesized across all sensor domains</p>
              </div>
            </div>
            <button class="modal-close-btn" id="runner-done-close-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="runner-body">
            <div class="completed-summary-grid">
              <div class="completed-summary-card">
                <span class="cs-label">OIL SPILL DETECTED</span>
                <span class="cs-val cyan">${currentScenario.spillAreaKm2} km²</span>
                <span class="cs-sub">Confidence: ${currentScenario.confidencePct}% (Confirmed Mineral Oil)</span>
              </div>

              <div class="completed-summary-card">
                <span class="cs-label">ESTIMATED ORIGIN</span>
                <span class="cs-val" style="color:#ff9900;">${currentScenario.estimatedOrigin.display}</span>
                <span class="cs-sub">Discharge: ${currentScenario.dischargeWindow.split(' ')[0]}</span>
              </div>

              <div class="completed-summary-card">
                <span class="cs-label">AIS TRAFFIC CONTEXT</span>
                <span class="cs-val" style="color:#00e5ff;">${transitSummary.trafficDensity}</span>
                <span class="cs-sub">${transitSummary.totalTransits.toLocaleString()} transits (25 km radius)</span>
              </div>

              <div class="completed-summary-card">
                <span class="cs-label">CANDIDATE VESSELS</span>
                <span class="cs-val">${currentScenario.correlatedVesselsCount} vessels</span>
                <span class="cs-sub">${currentScenario.suspectCount} prioritized candidates analyzed</span>
              </div>

              <div class="completed-summary-card" style="border-color:var(--critical-border); background:rgba(255,51,102,0.06);">
                <span class="cs-label">HIGHEST CORRELATION</span>
                <span class="cs-val" style="color:var(--critical);">${topSuspect.name}</span>
                <span class="cs-sub">Score: <strong style="color:var(--critical); font-size:14px;">${topSuspect.score}/100</strong> (Critical Priority)</span>
              </div>
            </div>

            <div class="completed-forecast-box">
              <div class="cf-header">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ff3366" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>
                <span>48-HOUR SPREAD FORECAST & IMPACT WARNING</span>
              </div>
              <p style="font-size:12px; color:var(--text-secondary); line-height:1.45;">
                Governing net drift vector (1.65 kn) projects forward movement toward 311.5° True. Projected to impact commercial fairway boundaries in 18 hours. Immediate boom containment deployment recommended.
              </p>
            </div>
          </div>

          <div class="runner-footer">
            <button class="report-btn secondary" id="runner-view-dossier-btn">
              Open Evidence Report
            </button>
            <button class="report-btn primary" id="runner-explore-map-btn">
              Explore Operational GIS Map
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#runner-done-close-btn').addEventListener('click', () => {
      container.innerHTML = '';
      onClose();
    });

    container.querySelector('#runner-explore-map-btn').addEventListener('click', () => {
      container.innerHTML = '';
      onComplete('overview-map');
    });

    container.querySelector('#runner-view-dossier-btn').addEventListener('click', () => {
      container.innerHTML = '';
      onComplete('evidence-report');
    });
  }

  renderStage();
}
