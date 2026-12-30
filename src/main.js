// AquaTrace Application Coordinator & State Orchestrator
import './style.css';
import { scenarios } from './data/scenarios.js';
import { calculateNetVector, generateStepIntegrations, generateForwardForecast } from './utils/driftPhysics.js';
import { renderHeader } from './components/Header.js';
import { renderNavigation } from './components/Navigation.js';
import { renderOverviewMapTab } from './components/OverviewMapTab.js';
import { renderVesselAttributionTab } from './components/VesselAttributionTab.js';
import { renderDriftModelTab } from './components/DriftModelTab.js';
import { renderSpillDetectionTab } from './components/SpillDetectionTab.js';
import { renderAisRecordsTab } from './components/AisRecordsTab.js';
import { renderEvidenceReportTab } from './components/EvidenceReportTab.js';
import { renderDataSourcesTab } from './components/DataSourcesTab.js';
import { renderVesselModal } from './components/VesselModal.js';
import { renderAssistantDrawer } from './components/AssistantDrawer.js';
import { runFullInvestigation } from './components/InvestigationRunner.js';
import { renderJudgeModeGuide, JUDGE_STOPS } from './components/JudgeModeGuide.js';
import { renderArchitectureModal } from './components/ArchitectureModal.js';

class AquaTraceApp {
  constructor() {
    this.activeScenarioId = 'gulf-of-mexico';
    this.activeTab = 'overview-map';
    this.selectedVessel = null;
    this.isAssistantOpen = false;
    this.isRunnerOpen = false;
    this.isJudgeModeActive = false;
    this.judgeStepIndex = 0;
    this.isArchModalOpen = false;

    // Active Drift State
    this.initDriftState();

    this.cleanupTab = null;
  }

  initDriftState() {
    const scenario = scenarios[this.activeScenarioId];
    this.vectors = calculateNetVector(
      scenario.environmental.windSpeedKnots,
      scenario.environmental.windDirectionDeg,
      scenario.environmental.currentSpeedKnots,
      scenario.environmental.currentDirectionDeg
    );
    this.stepIntegrations = generateStepIntegrations(scenario.centroid, this.vectors, 24, 3);
    this.forecastSteps = generateForwardForecast(scenario.centroid, this.vectors, 48, 6);
  }

  init() {
    const appEl = document.getElementById('app');
    appEl.innerHTML = `
      <div id="header-container"></div>
      <div id="navigation-container"></div>
      <main id="tab-content-container" class="tab-content-area"></main>
      <div id="modal-container"></div>
      <div id="assistant-container"></div>
      <div id="runner-container"></div>
      <div id="judge-container"></div>
      <div id="arch-container"></div>
    `;

    this.renderAll();
  }

  renderAll() {
    this.renderHeader();
    this.renderNavigation();
    this.renderActiveTab();
    this.renderModal();
    this.renderAssistant();
    this.renderRunner();
    this.renderJudgeMode();
    this.renderArchModal();
  }

  renderHeader() {
    const headerEl = document.getElementById('header-container');
    const scenario = scenarios[this.activeScenarioId];
    renderHeader(headerEl, {
      currentScenario: scenario,
      scenarios,
      onScenarioChange: (newScenarioId) => {
        this.activeScenarioId = newScenarioId;
        this.initDriftState();
        this.selectedVessel = null;
        this.renderAll();
      },
      onReset: () => {
        this.initDriftState();
        this.renderAll();
      },
      onOpenAssistant: () => {
        this.isAssistantOpen = true;
        this.renderAssistant();
      },
      onRunInvestigation: () => {
        this.isRunnerOpen = true;
        this.renderRunner();
      },
      onToggleJudgeMode: () => {
        this.isJudgeModeActive = !this.isJudgeModeActive;
        if (this.isJudgeModeActive) {
          const targetStop = JUDGE_STOPS[this.judgeStepIndex];
          if (targetStop && targetStop.tab && targetStop.tab !== this.activeTab) {
            this.activeTab = targetStop.tab;
            this.renderNavigation();
            this.renderActiveTab();
          }
          if (targetStop && targetStop.enableAisTransit && window.aquaTraceMapEngine) {
            window.aquaTraceMapEngine.toggleLayer('aisTransit', true);
            const chip = document.querySelector('.layer-chip[data-layer="aisTransit"]');
            if (chip) chip.classList.add('active');
            const leg = document.querySelector('#ais-transit-map-legend');
            if (leg) leg.style.display = 'block';
          }
          if (targetStop && targetStop.focusOrigin && window.aquaTraceMapEngine) {
            const sc = scenarios[this.activeScenarioId];
            if (sc && sc.estimatedOrigin) {
              window.aquaTraceMapEngine.focusOnOrigin(sc.estimatedOrigin, 10);
            }
          }
        }
        this.renderJudgeMode();
      },
      onOpenArchitecture: () => {
        this.isArchModalOpen = true;
        this.renderArchModal();
      }
    });
  }

  renderNavigation() {
    const navEl = document.getElementById('navigation-container');
    renderNavigation(navEl, {
      activeTab: this.activeTab,
      onTabChange: (tabId) => {
        this.activeTab = tabId;
        this.renderNavigation();
        this.renderActiveTab();
      }
    });
  }

  renderActiveTab() {
    if (this.cleanupTab) {
      this.cleanupTab();
      this.cleanupTab = null;
    }

    const tabContainer = document.getElementById('tab-content-container');
    const scenario = scenarios[this.activeScenarioId];

    switch (this.activeTab) {
      case 'overview-map':
        this.cleanupTab = renderOverviewMapTab(tabContainer, {
          currentScenario: scenario,
          stepIntegrations: this.stepIntegrations,
          forecastSteps: this.forecastSteps,
          onInspectVessel: (vessel) => {
            this.selectedVessel = vessel;
            this.renderModal();
          },
          onNavigateTab: (tabId) => {
            this.activeTab = tabId;
            this.renderNavigation();
            this.renderActiveTab();
          }
        });
        break;

      case 'vessel-attribution':
        renderVesselAttributionTab(tabContainer, {
          vessels: scenario.vessels,
          onInspectVessel: (vessel) => {
            this.selectedVessel = vessel;
            this.renderModal();
          }
        });
        break;

      case 'drift-model':
        renderDriftModelTab(tabContainer, {
          currentScenario: scenario,
          stepIntegrations: this.stepIntegrations,
          onUpdateDriftParams: (newParams) => {
            this.vectors = newParams.currentVectors;
            this.stepIntegrations = newParams.stepIntegrations;
            this.forecastSteps = newParams.forecastSteps;
          }
        });
        break;

      case 'spill-detection':
        renderSpillDetectionTab(tabContainer, {
          currentScenario: scenario
        });
        break;

      case 'ais-records':
        this.cleanupTab = renderAisRecordsTab(tabContainer, {
          currentScenario: scenario,
          onInspectVessel: (vessel) => {
            this.selectedVessel = vessel;
            this.renderModal();
          }
        });
        break;

      case 'evidence-report':
        renderEvidenceReportTab(tabContainer, {
          currentScenario: scenario,
          stepIntegrations: this.stepIntegrations
        });
        break;

      case 'data-sources':
        renderDataSourcesTab(tabContainer, {
          currentScenario: scenario
        });
        break;

      default:
        tabContainer.innerHTML = `<div>Tab not found</div>`;
    }
  }

  renderModal() {
    const modalEl = document.getElementById('modal-container');
    if (!this.selectedVessel) {
      modalEl.innerHTML = '';
      return;
    }

    renderVesselModal(modalEl, this.selectedVessel, () => {
      this.selectedVessel = null;
      modalEl.innerHTML = '';
    });
  }

  renderAssistant() {
    const drawerEl = document.getElementById('assistant-container');
    if (!this.isAssistantOpen) {
      drawerEl.innerHTML = '';
      return;
    }

    const scenario = scenarios[this.activeScenarioId];
    renderAssistantDrawer(drawerEl, {
      currentScenario: scenario,
      allScenarios: scenarios,
      forecastSteps: this.forecastSteps,
      onClose: () => {
        this.isAssistantOpen = false;
        drawerEl.innerHTML = '';
      },
      onInspectVessel: (vessel) => {
        this.selectedVessel = vessel;
        this.renderModal();
      }
    });
  }

  renderRunner() {
    const runnerEl = document.getElementById('runner-container');
    if (!this.isRunnerOpen) {
      runnerEl.innerHTML = '';
      return;
    }

    const scenario = scenarios[this.activeScenarioId];
    runFullInvestigation(runnerEl, {
      currentScenario: scenario,
      onComplete: (targetTab) => {
        this.isRunnerOpen = false;
        runnerEl.innerHTML = '';
        if (targetTab) {
          this.activeTab = targetTab;
          this.renderNavigation();
          this.renderActiveTab();
        }
      },
      onClose: () => {
        this.isRunnerOpen = false;
        runnerEl.innerHTML = '';
      }
    });
  }

  renderJudgeMode() {
    const judgeEl = document.getElementById('judge-container');
    if (!this.isJudgeModeActive) {
      judgeEl.innerHTML = '';
      return;
    }

    renderJudgeModeGuide(judgeEl, {
      currentStepIndex: this.judgeStepIndex,
      onStepChange: (newIndex) => {
        this.judgeStepIndex = newIndex;
        const targetStop = JUDGE_STOPS[newIndex];
        if (targetStop && targetStop.tab && targetStop.tab !== this.activeTab) {
          this.activeTab = targetStop.tab;
          this.renderNavigation();
          this.renderActiveTab();
        }

        if (targetStop && targetStop.enableAisTransit && window.aquaTraceMapEngine) {
          window.aquaTraceMapEngine.toggleLayer('aisTransit', true);
          const chip = document.querySelector('.layer-chip[data-layer="aisTransit"]');
          if (chip) chip.classList.add('active');
          const leg = document.querySelector('#ais-transit-map-legend');
          if (leg) leg.style.display = 'block';
        }
        if (targetStop && targetStop.focusOrigin && window.aquaTraceMapEngine) {
          const sc = scenarios[this.activeScenarioId];
          if (sc && sc.estimatedOrigin) {
            window.aquaTraceMapEngine.focusOnOrigin(sc.estimatedOrigin, 10);
          }
        }

        this.renderJudgeMode();
      },
      onCloseJudgeMode: () => {
        this.isJudgeModeActive = false;
        judgeEl.innerHTML = '';
      }
    });
  }

  renderArchModal() {
    const archEl = document.getElementById('arch-container');
    if (!this.isArchModalOpen) {
      archEl.innerHTML = '';
      return;
    }

    renderArchitectureModal(archEl, () => {
      this.isArchModalOpen = false;
      archEl.innerHTML = '';
    });
  }
}

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
  const app = new AquaTraceApp();
  app.init();
});
