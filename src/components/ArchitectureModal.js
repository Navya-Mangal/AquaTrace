// Technical Architecture & Model Transparency Component (Sections 19 & 20)

export function renderArchitectureModal(container, onClose) {
  container.innerHTML = `
    <div class="modal-overlay-backdrop" id="arch-backdrop">
      <div class="architecture-modal-sheet">
        <div class="modal-header-section">
          <div class="modal-vessel-title-group">
            <div class="modal-rank-box" style="background:var(--cyan); color:#000;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
            </div>
            <div>
              <h3 style="font-size:17px; font-weight:800; color:#fff;">
                AquaTrace Technical Architecture & Model Transparency
              </h3>
              <div class="modal-sub-details">
                Smart India Hackathon 2026 • Problem Statement SIH26143 System Specifications
              </div>
            </div>
          </div>
          <button class="modal-close-btn" id="arch-close-btn" title="Close Architecture Sheet">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="modal-body-content" style="gap:24px;">
          <!-- END-TO-END PIPELINE FLOWCHART -->
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="section-label-with-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              <span>End-to-End System Pipeline Flowchart</span>
            </div>

            <div class="arch-flowchart-strip">
              <div class="arch-node">
                <span class="an-stage">01</span>
                <strong>Satellite Data</strong>
                <span>Sentinel-1 SAR & Sentinel-2 EO</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">02</span>
                <strong>Preprocessing</strong>
                <span>Radiometric Calib & Lee Speckle Filter</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">03</span>
                <strong>AI Segmentation</strong>
                <span>DeepLabV3+ & ResNet-101 Backbone</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">04</span>
                <strong>Geolocation</strong>
                <span>Pixel Centroid to WGS84 GIS Polygon</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">05</span>
                <strong>Environmental Fusion</strong>
                <span>NOAA / ECMWF Wind & Currents</span>
              </div>
            </div>

            <div class="arch-flowchart-strip" style="margin-top:4px;">
              <div class="arch-node">
                <span class="an-stage">06</span>
                <strong>Drift Engine</strong>
                <span>Lagrangian Leeway Retrograde Solver</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">07</span>
                <strong>AIS Correlation</strong>
                <span>50 km Spatio-Temporal Query</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">08</span>
                <strong>Anomaly Engine</strong>
                <span>Kinematic Speed Drop & Gap Detector</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">09</span>
                <strong>Attribution Score</strong>
                <span>Transparent 6-Factor Prioritization</span>
              </div>
              <div class="arch-arrow">&rarr;</div>

              <div class="arch-node">
                <span class="an-stage">10</span>
                <strong>Evidence Report</strong>
                <span>MARPOL PSC Handover Dossier</span>
              </div>
            </div>
          </div>

          <!-- MODEL & ALGORITHMIC DETAILS -->
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="section-label-with-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>Scientific Methodology & Algorithm Transparency</span>
            </div>

            <div class="factors-grid-2col">
              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title" style="color:var(--cyan);">1. Oil Spill Detection & Lookalike Discrimination</span>
                </div>
                <p class="factor-detail-desc" style="font-size:11.5px; line-height:1.45;">
                  Uses <strong>DeepLabV3+ with Atrous Spatial Pyramid Pooling (ASPP)</strong> trained on Copernicus Sentinel-1 IW C-band SAR and Sentinel-2 optical imagery. Distinguishes mineral oil from low-wind calm waters and biogenic slicks through capillary wave damping ratio analysis ($>6.0\\text{ dB}$ suppression) and local wind speed thresholding ($>3.0\\text{ m/s}$).
                </p>
              </div>

              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title" style="color:#ff9900;">2. Lagrangian Leeway Drift Physics</span>
                </div>
                <p class="factor-detail-desc" style="font-size:11.5px; line-height:1.45;">
                  Governed by <strong>NOAA GNOME / USCG Leeway Dynamics</strong>:
                  <code style="display:block; margin:4px 0; background:rgba(0,0,0,0.3); padding:4px 6px; border-radius:3px; color:var(--cyan); font-family:var(--font-mono);">V_net = V_current + 0.031 * V_wind</code>
                  Backward integration in discrete time steps ($\\Delta T = 3.0h$) projects retrograde slick motion to estimate the origin coordinate and expanding uncertainty ellipse $\\sigma(t) = \\sigma_0 + \\alpha \\cdot t$.
                </p>
              </div>

              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title" style="color:#00e676;">3. Spatio-Temporal AIS Trajectory Matching</span>
                </div>
                <p class="factor-detail-desc" style="font-size:11.5px; line-height:1.45;">
                  Reconstructs 24-hour historical tracks from ITU-R M.1371 Class-A AIS telemetry within a 50 km boundary. Calculates Closest Point of Approach (CPA), time delta relative to calculated discharge window, and geometric corridor overlap percentage.
                </p>
              </div>

              <div class="factor-card">
                <div class="factor-header-row">
                  <span class="factor-title" style="color:var(--critical);">4. Behavioral Kinematic Anomaly Detection</span>
                </div>
                <p class="factor-detail-desc" style="font-size:11.5px; line-height:1.45;">
                  Statistical anomaly filters evaluate sudden speed drops ($>50\\%$ speed loss without distress beacon), abrupt heading alterations ($>30^\\circ$ course deviation), loitering patterns, and suspicious transponder silence periods (AIS gaps $>1.5h$).
                </p>
              </div>
            </div>
          </div>

          <!-- DATA INTEGRITY & DEMARCATION -->
          <div style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:14px; display:flex; flex-direction:column; gap:8px;">
            <div style="font-size:12px; font-weight:700; color:#fff; text-transform:uppercase;">
              Scientific Data Demarcation & Legal SafeHarbor Notice
            </div>
            <p style="font-size:12px; color:var(--text-secondary); line-height:1.45;">
              To ensure full transparency during hackathon evaluation, AquaTrace distinguishes four data categories:
            </p>
            <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; font-size:11px; margin-top:4px;">
              <div style="background:var(--bg-primary); padding:8px; border-radius:4px; border:1px solid var(--border-subtle);">
                <strong style="color:#00e5ff;">1. OBSERVED DATA</strong>
                <p style="color:var(--text-muted); margin-top:2px;">Raw Sentinel-1/2 satellite pixel arrays and verified historical USCG NAIS telemetry broadcasts.</p>
              </div>
              <div style="background:var(--bg-primary); padding:8px; border-radius:4px; border:1px solid var(--border-subtle);">
                <strong style="color:#ff9900;">2. MODELLED DATA</strong>
                <p style="color:var(--text-muted); margin-top:2px;">Deterministic Lagrangian leeway drift retrograde backtrack vectors and slick polygons.</p>
              </div>
              <div style="background:var(--bg-primary); padding:8px; border-radius:4px; border:1px solid var(--border-subtle);">
                <strong style="color:#ff3366;">3. PREDICTED DATA</strong>
                <p style="color:var(--text-muted); margin-top:2px;">+48 hour forward spreading forecast cones and coastal boundary impact warnings.</p>
              </div>
              <div style="background:var(--bg-primary); padding:8px; border-radius:4px; border:1px solid var(--border-subtle);">
                <strong style="color:#bb86fc;">4. DATASET BENCHMARK</strong>
                <p style="color:var(--text-muted); margin-top:2px;">Demonstration scenarios (Gulf of Mexico, Southern California Bight, Chesapeake Bay) calibrated to NOAA MarineCadastre AIS dataset.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer-actions">
          <button class="modal-close-action-btn" id="arch-footer-close-btn">
            Close Architecture View
          </button>
        </div>
      </div>
    </div>
  `;

  const closeModal = () => {
    container.innerHTML = '';
    onClose();
  };

  container.querySelector('#arch-close-btn').addEventListener('click', closeModal);
  container.querySelector('#arch-footer-close-btn').addEventListener('click', closeModal);
  container.querySelector('#arch-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'arch-backdrop') closeModal();
  });
}
