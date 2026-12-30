// 10-Step Interactive Case Investigation Pipeline Component (Section 14)

export const PIPELINE_STEPS = [
  { id: 1, label: "1. Satellite Image", short: "Sat Image", tab: "spill-detection", desc: "Acquire Sentinel-1 SAR & Sentinel-2 EO" },
  { id: 2, label: "2. Oil Detected", short: "Detection", tab: "spill-detection", desc: "Damping threshold & lookalike classification" },
  { id: 3, label: "3. Spill Segmented", short: "Segmentation", tab: "spill-detection", desc: "DeepLabV3+ polygon mask & Bonn volume" },
  { id: 4, label: "4. Environment Loaded", short: "Env Data", tab: "overview-map", desc: "Wind, ocean current & sea-state fusion" },
  { id: 5, label: "5. Source Backtracked", short: "Drift Model", tab: "drift-model", desc: "Lagrangian leeway retrograde origin cone" },
  { id: 6, label: "6. AIS Transit & Tracks", short: "AIS Density", tab: "overview-map", desc: "NOAA 2025 GeoTIFF fairway density & spatiotemporal candidate filter" },
  { id: 7, label: "7. Candidates Found", short: "Candidates", tab: "vessel-attribution", desc: "Vessel identification & closest approach" },
  { id: 8, label: "8. Anomalies Analysed", short: "Anomalies", tab: "vessel-attribution", desc: "Speed drops, course alterations, AIS gaps" },
  { id: 9, label: "9. Vessels Ranked", short: "Ranking", tab: "vessel-attribution", desc: "Explainable 6-factor spatio-temporal scoring" },
  { id: 10, label: "10. Evidence Ready", short: "Report", tab: "evidence-report", desc: "MARPOL Annex I dossier & PSC order" }
];

export function renderPipelineStatus(container, { activeStep = 9, onStepClick }) {
  container.innerHTML = `
    <div class="investigation-pipeline-tracker" role="navigation" aria-label="Investigation Pipeline">
      <div class="pipeline-label-box">
        <span class="pipeline-badge">CASE PIPELINE</span>
        <span class="pipeline-sub">SIH26143 WORKFLOW</span>
      </div>

      <div class="pipeline-steps-track">
        ${PIPELINE_STEPS.map(step => {
          const isDone = step.id <= activeStep;
          const isCurrent = step.id === activeStep;

          return `
            <button 
              class="pipeline-step-node ${isDone ? 'completed' : ''} ${isCurrent ? 'current' : ''}" 
              data-step-id="${step.id}"
              data-tab="${step.tab}"
              title="${step.label}: ${step.desc}"
            >
              <div class="step-circle">
                ${isDone ? `
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ` : `
                  <span>${step.id}</span>
                `}
              </div>
              <span class="step-text">${step.short}</span>
            </button>
            ${step.id < PIPELINE_STEPS.length ? `
              <div class="pipeline-connector ${step.id < activeStep ? 'active' : ''}"></div>
            ` : ''}
          `;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.pipeline-step-node').forEach(node => {
    node.addEventListener('click', () => {
      const stepId = parseInt(node.getAttribute('data-step-id'));
      const tab = node.getAttribute('data-tab');
      onStepClick(stepId, tab);
    });
  });
}
