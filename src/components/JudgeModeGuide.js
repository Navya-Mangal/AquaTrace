// Presentation & Judge Mode Controller (Section 22)

export const JUDGE_STOPS = [
  {
    step: 1,
    title: "1. Multi-Sensor Satellite Data Acquisition",
    tab: "spill-detection",
    sensor: "sar",
    talkingPoint: "AquaTrace ingests Copernicus Sentinel-1 C-Band SAR and Sentinel-2 optical imagery to monitor maritime EEZ corridors unaffected by clouds or nightfall."
  },
  {
    step: 2,
    title: "2. Deep Learning AI Spill Detection",
    tab: "spill-detection",
    sensor: "sar",
    talkingPoint: "Our AI segmentation model classifies real mineral oil versus lookalikes with 91%+ confidence using capillary wave damping analysis."
  },
  {
    step: 3,
    title: "3. Semantic Segmentation & Characterization",
    tab: "spill-detection",
    sensor: "sar",
    talkingPoint: "DeepLabV3+ semantic segmentation extracts the crisp slick boundary, surface area (34.8 km²), and Bonn-convention estimated discharge volume."
  },
  {
    step: 4,
    title: "4. Environmental Conditions Fusion",
    tab: "overview-map",
    talkingPoint: "We fuse 10m surface winds (15.5 kn) with hydrodynamic ocean surface current vectors (1.2 kn) to compute the governing Lagrangian drift forces."
  },
  {
    step: 5,
    title: "5. Backward Drift Modeling & Origin Backtracking",
    tab: "drift-model",
    talkingPoint: "Using NOAA GNOME leeway physics (3.1% wind factor), AquaTrace reverses hydrodynamic forces to backtrack the slick to its estimated discharge origin."
  },
  {
    step: 6,
    title: "6. Estimated Discharge Origin Epicenter",
    tab: "overview-map",
    focusOrigin: true,
    talkingPoint: "The retrograde backtrack cone isolates the estimated discharge epicenter at 28.025°N, 88.991°W within a ±7.68 km forensic uncertainty zone."
  },
  {
    step: 7,
    title: "7. AIS Transit Count & Fairway Density Overlay",
    tab: "overview-map",
    enableAisTransit: true,
    focusOrigin: true,
    talkingPoint: "We overlay our official NOAA MarineCadastre 2025 AIS Transit Count GeoTIFF to determine vessel traffic density directly over the modelled discharge zone."
  },
  {
    step: 8,
    title: "8. Vessel Traffic Density Around Estimated Source",
    tab: "overview-map",
    enableAisTransit: true,
    talkingPoint: "Forensic radius analysis reveals HIGH shipping fairway density: 101,077 transits within 5 km and 1,770,056 transits within 25 km, confirming an active corridor."
  },
  {
    step: 9,
    title: "9. Historical AIS Vessel Trajectory Reconstruction",
    tab: "overview-map",
    talkingPoint: "AquaTrace reconstructs 24-hour historical tracks for candidate ships to detect physical intersection with the retrograde backtrack cone."
  },
  {
    step: 10,
    title: "10. Behavioral Kinematic Anomaly Detection",
    tab: "vessel-attribution",
    talkingPoint: "Our kinematic engine detects anomalous vessel behaviors: sudden speed drops, course zigzags, and AIS transponder silence intervals during passage."
  },
  {
    step: 11,
    title: "11. Spatio-Temporal Candidate Vessel Ranking",
    tab: "vessel-attribution",
    talkingPoint: "Explainable 6-factor scoring ranks vessels on Spatial Proximity (30), Temporal Correlation (20), Trajectory (20), Kinematics (15), Risk (10), and Telemetry (5)."
  },
  {
    step: 12,
    title: "12. 48-Hour Forward Spreading Forecast",
    tab: "overview-map",
    talkingPoint: "AquaTrace models future slick trajectory over the next 48 hours to issue advance warnings for vulnerable coastal fisheries and navigation fairways."
  },
  {
    step: 13,
    title: "13. MARPOL Annex I Evidence Dossier Handover",
    tab: "evidence-report",
    talkingPoint: "Instant generation of official MARPOL Annex I violation dossiers with SHA-256 chain of custody for Coast Guard priority boarding and enforcement."
  }
];

export function renderJudgeModeGuide(container, {
  currentStepIndex = 0,
  onStepChange,
  onCloseJudgeMode
}) {
  const currentStop = JUDGE_STOPS[currentStepIndex];

  container.innerHTML = `
    <div class="judge-mode-dock">
      <div class="judge-dock-inner">
        <div class="judge-badge-pill">
          <span class="pulse-dot-red"></span>
          <span>SIH 2026 JURY DEMONSTRATION MODE</span>
          <span class="judge-step-indicator">${currentStepIndex + 1} / ${JUDGE_STOPS.length}</span>
        </div>

        <div class="judge-content-block">
          <h4 class="judge-step-title">${currentStop.title}</h4>
          <p class="judge-talking-point">"${currentStop.talkingPoint}"</p>
        </div>

        <div class="judge-nav-controls">
          <button class="judge-btn" id="judge-prev-btn" ${currentStepIndex === 0 ? 'disabled' : ''}>
            &larr; Previous
          </button>
          <button class="judge-btn primary" id="judge-next-btn">
            ${currentStepIndex === JUDGE_STOPS.length - 1 ? 'Finish Demo' : 'Next Step &rarr;'}
          </button>
          <button class="judge-btn exit" id="judge-exit-btn" title="Exit Judge Mode">
            Exit
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#judge-prev-btn').addEventListener('click', () => {
    if (currentStepIndex > 0) {
      onStepChange(currentStepIndex - 1);
    }
  });

  container.querySelector('#judge-next-btn').addEventListener('click', () => {
    if (currentStepIndex < JUDGE_STOPS.length - 1) {
      onStepChange(currentStepIndex + 1);
    } else {
      onCloseJudgeMode();
    }
  });

  container.querySelector('#judge-exit-btn').addEventListener('click', () => {
    onCloseJudgeMode();
  });
}
