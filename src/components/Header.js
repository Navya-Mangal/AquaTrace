// Header Component with active case, scenario switcher, reset, AI assistant, and presentation tools

export function renderHeader(container, { 
  currentScenario, 
  scenarios, 
  onScenarioChange, 
  onReset, 
  onOpenAssistant,
  onRunInvestigation,
  onToggleJudgeMode,
  onOpenArchitecture
}) {
  container.innerHTML = `
    <header class="top-header">
      <div class="brand-section">
        <div class="brand-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            <path d="M2 12h20"></path>
          </svg>
        </div>
        <div class="brand-title">
          <div class="brand-title-main">AquaTrace</div>
          <div class="brand-partnership-sub">A FORENSIC MARITIME AIS PARTNERSHIP • NOAA & USCG TELEMETRY</div>
        </div>
        <div class="active-case-tag" id="active-case-indicator">
          <div class="live-dot"></div>
          <span>Active Case: ${currentScenario.caseId}</span>
        </div>
      </div>

      <div class="header-controls">
        <div class="scenario-picker">
          <span>Scenario:</span>
          <select class="scenario-select" id="scenario-selector">
            ${Object.values(scenarios).map(s => `
              <option value="${s.id}" ${s.id === currentScenario.id ? 'selected' : ''}>
                ${s.name}
              </option>
            `).join('')}
          </select>
        </div>

        <button class="header-btn runner-btn" id="header-run-investigation-btn" title="Automated 11-Stage Pipeline Demo">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          Run Full Investigation
        </button>

        <button class="header-btn judge-btn" id="header-judge-mode-btn" title="Launch Smart India Hackathon Presentation Dock">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          Judge Mode
        </button>

        <button class="header-btn arch-btn" id="header-arch-btn" title="System Architecture & Data Transparency Flowchart">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="16" y="16" width="6" height="6" rx="1"/>
            <rect x="2" y="16" width="6" height="6" rx="1"/>
            <rect x="9" y="2" width="6" height="6" rx="1"/>
            <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/>
            <path d="M12 12V8"/>
          </svg>
          Architecture
        </button>

        <button class="header-btn" id="header-reset-btn" title="Reset Simulation Parameters">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
            <path d="M3 3v5h5"></path>
          </svg>
          Reset
        </button>

        <button class="header-btn assistant-btn" id="header-assistant-btn" title="Open Maritime AI Assistant">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path>
          </svg>
          Assistant
        </button>
      </div>
    </header>
  `;

  // Attach event listeners
  const selector = container.querySelector('#scenario-selector');
  selector.addEventListener('change', (e) => onScenarioChange(e.target.value));

  const runBtn = container.querySelector('#header-run-investigation-btn');
  if (runBtn && onRunInvestigation) {
    runBtn.addEventListener('click', onRunInvestigation);
  }

  const judgeBtn = container.querySelector('#header-judge-mode-btn');
  if (judgeBtn && onToggleJudgeMode) {
    judgeBtn.addEventListener('click', onToggleJudgeMode);
  }

  const archBtn = container.querySelector('#header-arch-btn');
  if (archBtn && onOpenArchitecture) {
    archBtn.addEventListener('click', onOpenArchitecture);
  }

  const resetBtn = container.querySelector('#header-reset-btn');
  resetBtn.addEventListener('click', onReset);

  const assistantBtn = container.querySelector('#header-assistant-btn');
  assistantBtn.addEventListener('click', onOpenAssistant);
}

