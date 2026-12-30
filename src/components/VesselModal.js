// Suspect Vessel Evidence Inspection Modal (Screenshot 3)
import Chart from 'chart.js/auto';

export function renderVesselModal(container, vessel, onClose) {
  const breakdown = vessel.algorithmicBreakdown;

  container.innerHTML = `
    <div class="modal-overlay-backdrop" id="modal-backdrop">
      <div class="vessel-evidence-modal" role="dialog" aria-modal="true">
        <!-- HEADER -->
        <div class="modal-header-section">
          <div class="modal-vessel-title-group">
            <div class="modal-rank-box">#${vessel.rank}</div>
            <div class="modal-vessel-names">
              <h3>
                ${vessel.name}
                <span class="modal-mmsi-code">MMSI: ${vessel.mmsi}</span>
                <span class="priority-tag-critical">${vessel.riskLevel} PRIORITY</span>
              </h3>
              <div class="modal-sub-details">
                ${vessel.vesselClass} • ${vessel.imo} • Call Sign: ${vessel.callSign} • Flag/Cargo: ${vessel.flag} / ${vessel.cargo}
              </div>
            </div>
          </div>
          <button class="modal-close-btn" id="modal-close-x-btn" title="Close Modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <!-- BODY -->
        <div class="modal-body-content">
          <!-- KPI SUMMARY TILES -->
          <div class="modal-kpi-summary-row">
            <div class="kpi-score-tile">
              <div class="score-display-lead">
                ${vessel.score} <span>/ 100 max index</span>
              </div>
              <div class="score-subtext">
                Prioritization index for manual inspection by port state control and coast guard.
              </div>
            </div>

            <div class="kpi-tile">
              <span class="kpi-label">CPA DISTANCE</span>
              <span class="kpi-value cyan">${vessel.distance}</span>
            </div>

            <div class="kpi-tile">
              <span class="kpi-label">TRAJECTORY MATCH</span>
              <span class="kpi-value cyan">${vessel.alignment}</span>
            </div>

            <div class="kpi-tile">
              <span class="kpi-label">AVG / MAX SPEED</span>
              <span class="kpi-value">${vessel.avgSpeed} / ${vessel.maxSpeed}</span>
            </div>

            <div class="kpi-tile">
              <span class="kpi-label">AIS ANOMALIES</span>
              <span class="kpi-value ${vessel.anomalyCount > 0 ? 'flagged' : ''}">
                ${vessel.anomalies}
              </span>
            </div>
          </div>

          <!-- 6-FACTOR ALGORITHMIC BREAKDOWN -->
          <div class="algorithmic-breakdown-section">
            <div class="section-label-with-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>Transparent 6-Factor Algorithmic Breakdown</span>
            </div>

            <div class="factors-grid-2col">
              <!-- Factor 1 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">1. Spatial Proximity</span>
                  <span class="factor-points">${breakdown.spatialProximity.score} / ${breakdown.spatialProximity.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill full" style="width: ${(breakdown.spatialProximity.score / breakdown.spatialProximity.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.spatialProximity.detail}</p>
              </div>

              <!-- Factor 2 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">2. Temporal Correlation</span>
                  <span class="factor-points">${breakdown.temporalCorrelation.score} / ${breakdown.temporalCorrelation.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill ${breakdown.temporalCorrelation.score < breakdown.temporalCorrelation.max ? 'warn' : 'full'}" style="width: ${(breakdown.temporalCorrelation.score / breakdown.temporalCorrelation.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.temporalCorrelation.detail}</p>
              </div>

              <!-- Factor 3 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">3. Trajectory Corridor Alignment</span>
                  <span class="factor-points">${breakdown.trajectoryAlignment.score} / ${breakdown.trajectoryAlignment.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill full" style="width: ${(breakdown.trajectoryAlignment.score / breakdown.trajectoryAlignment.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.trajectoryAlignment.detail}</p>
              </div>

              <!-- Factor 4 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">4. Kinematic & Behavioural Anomaly</span>
                  <span class="factor-points">${breakdown.kinematicAnomaly.score} / ${breakdown.kinematicAnomaly.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill full" style="width: ${(breakdown.kinematicAnomaly.score / breakdown.kinematicAnomaly.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.kinematicAnomaly.detail}</p>
              </div>

              <!-- Factor 5 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">5. Vessel Type & Risk Profile</span>
                  <span class="factor-points">${breakdown.vesselRiskProfile.score} / ${breakdown.vesselRiskProfile.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill full" style="width: ${(breakdown.vesselRiskProfile.score / breakdown.vesselRiskProfile.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.vesselRiskProfile.detail}</p>
              </div>

              <!-- Factor 6 -->
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title">6. AIS Telemetry Continuity</span>
                  <span class="factor-points">${breakdown.telemetryContinuity.score} / ${breakdown.telemetryContinuity.max}</span>
                </div>
                <div class="factor-progress-track">
                  <div class="factor-progress-fill full" style="width: ${(breakdown.telemetryContinuity.score / breakdown.telemetryContinuity.max) * 100}%;"></div>
                </div>
                <p class="factor-detail-desc">${breakdown.telemetryContinuity.detail}</p>
              </div>
            </div>
          </div>

          <!-- KINEMATIC SPEED OVER GROUND CHART -->
          <div class="kinematic-chart-section">
            <div class="chart-header-row">
              <div class="section-label-with-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                <span>Speed Over Ground (Knots) Kinematic Profile</span>
              </div>
              <span style="font-size:11px; color:#ff9900; font-weight:600;">
                Sudden Speed Reduction (14.4 kn → 3.8 kn) during estimated discharge
              </span>
            </div>
            <div class="chart-container-box">
              <canvas id="vessel-sog-chart"></canvas>
            </div>
          </div>
        </div>

        <!-- FOOTER -->
        <div class="modal-footer-actions">
          <button class="modal-close-action-btn" id="modal-footer-close-btn">
            Close Detail View
          </button>
        </div>
      </div>
    </div>
  `;

  // Render Chart.js Kinematic Graph
  const ctx = container.querySelector('#vessel-sog-chart');
  if (ctx && vessel.speedProfile) {
    const labels = vessel.speedProfile.map(p => p.time);
    const data = vessel.speedProfile.map(p => p.speed);

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Speed (knots)',
          data: data,
          borderColor: '#00e5ff',
          backgroundColor: 'rgba(0, 229, 255, 0.08)',
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointBackgroundColor: '#00e5ff',
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b1426',
            titleColor: '#fff',
            bodyColor: '#00e5ff',
            borderColor: '#1a3258',
            borderWidth: 1
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(20, 34, 61, 0.5)' },
            ticks: { color: '#5e779e', font: { size: 10 } }
          },
          y: {
            min: 0,
            max: 18,
            grid: { color: 'rgba(20, 34, 61, 0.5)' },
            ticks: { color: '#5e779e', font: { size: 10 } }
          }
        }
      }
    });
  }

  // Close handlers
  const closeModal = () => {
    container.innerHTML = '';
    onClose();
  };

  container.querySelector('#modal-close-x-btn').addEventListener('click', closeModal);
  container.querySelector('#modal-footer-close-btn').addEventListener('click', closeModal);
  container.querySelector('#modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
}
