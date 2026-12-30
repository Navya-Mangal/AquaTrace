// AI Maritime Forensic Assistant Component (Copilot Drawer)
import { aisTransitRadiusStatsByScenario } from '../data/aisTransitData.js';

export function renderAssistantDrawer(container, { currentScenario, allScenarios, forecastSteps, onClose, onInspectVessel }) {
  const topSuspect = currentScenario.vessels.find(v => v.mmsi === currentScenario.topSuspectMmsi) || currentScenario.vessels[0];

  const initialMessages = [
    {
      sender: "assistant",
      text: `Hello Officer. I am the **AquaTrace Forensic Copilot**. I am currently monitoring **Active Case #${currentScenario.caseId}** (${currentScenario.incidentTitle}).\n\nHow can I assist your maritime investigation? You can ask about suspect vessel attribution, Lagrangian drift mechanics, or regulatory enforcement.`
    }
  ];

  let messages = [...initialMessages];

  const quickPrompts = [
    "Forecast the next oil spill risk using traffic and prior spills",
    `Why is ${topSuspect.name} ranked #1?`,
    "Explain the Lagrangian drift backtrack formula",
    "What MARPOL violation penalties apply?",
    `Compare Rank #1 (${topSuspect.name}) vs Rank #2`,
    "How does SAR radar distinguish oil from lookalikes?"
  ];

  function buildAnalysisPrompt(userText) {
    const historicalSpills = Object.values(allScenarios || {}).filter(s => s.id !== currentScenario.id).map(s => ({
      region: s.name,
      incident: s.incidentTitle,
      detectionTime: s.spill.detectionTime,
      location: s.centroid,
      areaKm2: s.spillAreaKm2,
      volume: s.spill.estimatedVolumeM3,
      confidencePct: s.confidencePct,
      traffic25km: aisTransitRadiusStatsByScenario[s.id]?.['25km'],
      environmental: s.environmental
    }));

    return `Analyze this AquaTrace request: "${userText}"\n\nActive case evidence:\n${JSON.stringify({
      caseId: currentScenario.caseId,
      region: currentScenario.region,
      spill: currentScenario.spill,
      satellite: currentScenario.satellite,
      environment: currentScenario.environmental,
      estimatedOrigin: currentScenario.estimatedOrigin,
      topSuspect,
      vesselEvidence: currentScenario.vessels.slice(0, 6),
      traffic25km: aisTransitRadiusStatsByScenario[currentScenario.id]?.['25km'],
      forwardDriftForecast: forecastSteps
    }, null, 2)}\n\nPrior confirmed cases in this project (use as contextual examples, not a statistical population):\n${JSON.stringify(historicalSpills, null, 2)}\n\nAnswer for an investigator. For a future-spill request, title sections exactly: Risk assessment, Evidence, Uncertainty, Actions. State that this is not a live alert and do not imply causation from traffic density alone.`;
  }

  async function getGeminiResponse(userText) {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: buildAnalysisPrompt(userText) })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Gemini analysis failed.');
    return payload.text;
  }

  function getAiResponse(userText) {
    const q = userText.toLowerCase();

    if (q.includes("why") || q.includes("ranked") || q.includes("#1") || q.includes(topSuspect.name.toLowerCase()) || q.includes(topSuspect.mmsi)) {
      const factors = topSuspect.scoreFactors || {};
      return `**${topSuspect.name} (MMSI: ${topSuspect.mmsi})** scored **${topSuspect.score} / 100** due to a convergence of 6 critical factors:\n
1. **Spatial Proximity (${factors.spatialProximity ? factors.spatialProximity.score : 30}/30):** Closest point of approach was **${topSuspect.distance}** from the estimated discharge origin (well within the ≤5 km corridor).
2. **Temporal Correlation (${factors.temporalCorrelation ? factors.temporalCorrelation.score : 18}/20):** Transited the origin epicenter within the calculated discharge window (${topSuspect.closestTime}).
3. **Trajectory Alignment (${factors.trajectoryAlignment ? factors.trajectoryAlignment.score : 20}/20):** High track alignment with the Lagrangian retrograde drift vector.
4. **Kinematic / AIS Anomaly (${factors.behavioralAnomalies ? factors.behavioralAnomalies.score : 15}/15):** Telemetry flagged **${topSuspect.anomalies}**.
5. **Vessel Risk Profile (${factors.vesselRiskProfile ? factors.vesselRiskProfile.score : 10}/10):** Registered as ${topSuspect.vesselClass} (${topSuspect.dwt || 'Heavy displacement'}).
6. **Telemetry Continuity (${factors.aisContinuity ? factors.aisContinuity.score : 5}/5):** Class-A AIS transceiver logged physical transit through the target coordinates.`;
    }

    if (q.includes("formula") || q.includes("drift") || q.includes("physics") || q.includes("lagrangian")) {
      return `The **Lagrangian Leeway Drift Model** is governed by NOAA GNOME and USCG search-and-rescue dynamics:\n
$$\\vec{V}_{net} = \\vec{V}_{current} + k_{wind} \\cdot \\vec{V}_{wind}$$
- **$k_{wind} = 0.031$ (3.1%)**: Aerodynamic leeway transfer coefficient for surface oil films.
- **$\\vec{V}_{current}$**: Hydrodynamic ocean surface current vector (${currentScenario.environmental.currentSpeedKnots} kn @ ${currentScenario.environmental.currentDirectionDeg}°).
- **$\\vec{V}_{wind}$**: 10m surface wind vector (${currentScenario.environmental.windSpeedKnots} kn @ ${currentScenario.environmental.windDirectionDeg}°).
- **Retrograde Backtrack:** We invert $\\vec{V}_{net}$ to project the slick backward in discrete time steps ($\\Delta T = 3.0h$), computing spreading uncertainty as $\\sigma(t) = \\sigma_0 + \\alpha \\cdot t$.`;
    }

    if (q.includes("marpol") || q.includes("penalty") || q.includes("law") || q.includes("regulation")) {
      return `Under **IMO MARPOL 73/78 Annex I (Regulation 15)**:\n
- Any discharge of oil or oily mixtures into the sea from ships of 400 GT and above is strictly prohibited unless the oil content does not exceed **15 parts per million (ppm)** and an approved oil filtering equipment (ODME) is operational.
- The estimated slick volume of **${currentScenario.satelliteSar.estimatedVolumeM3}** (${currentScenario.spillAreaKm2} km²) vastly exceeds the 15 ppm threshold, constituting an illegal operational discharge.
- Recommended action: Issue a **Port State Control (PSC) Priority Inspection Order** for detention and physical tank inspection upon arrival at ${topSuspect.destination}.`;
    }

    if (q.includes("compare") || q.includes("rank #2") || q.includes("vs")) {
      const secondVessel = currentScenario.vessels[1] || currentScenario.vessels[0];
      return `**Comparative Forensic Analysis:**\n
- **${topSuspect.name} (Rank #1, Score ${topSuspect.score}):** ${topSuspect.vesselClass}. Distance ${topSuspect.distance}. Flagged for ${topSuspect.anomalies}.
- **${secondVessel.name} (Rank #2, Score ${secondVessel.score}):** ${secondVessel.vesselClass}. Distance ${secondVessel.distance}. Flagged for ${secondVessel.anomalies}.`;
    }

    if (q.includes("lookalike") || q.includes("sar") || q.includes("radar")) {
      return `In **Sentinel-1 C-Band SAR imagery**, oil slicks dampen capillary waves, causing low radar backscatter (dark spots).\n
AquaTrace uses deep learning to distinguish real oil from lookalikes:
1. **Low-wind areas (&lt;3 m/s):** Ruled out because local wind speed is measured at **${currentScenario.environmental.windSpeedKnots} knots** (${(currentScenario.environmental.windSpeedKnots * 0.5144).toFixed(1)} m/s).
2. **Biogenic slicks / Algae:** Ruled out by high damping ratio (Δ = 6.8 dB) and sharp edge gradients characteristic of mineral hydrocarbon viscosity.
3. **Classification Confidence:** ${currentScenario.satelliteSar.lookalikes[0].label} (${currentScenario.satelliteSar.lookalikes[0].confidencePct}%), Low Wind Area (${currentScenario.satelliteSar.lookalikes[1].confidencePct}%).`;
    }

    return `I have logged your inquiry regarding "${userText}". Based on the current SAR telemetry and AIS track reconstruction for **Case #${currentScenario.caseId}** (${currentScenario.incidentTitle}), **${topSuspect.name}** remains the primary investigative suspect with an attribution score of ${topSuspect.score}/100. You can examine its kinematic anomaly logs in the Suspect Detail view or download the complete Evidence Report.`;
  }

  function render() {
    container.innerHTML = `
      <div class="assistant-drawer-backdrop" id="drawer-backdrop">
        <div class="assistant-drawer">
          <!-- HEADER -->
          <div class="assistant-header">
            <div class="assistant-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
              <span>AquaTrace Maritime AI Copilot</span>
            </div>
            <button class="modal-close-btn" id="drawer-close-btn" title="Close Assistant">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <!-- BODY CHAT -->
          <div class="assistant-body" id="assistant-chat-body">
            ${messages.map(m => `
              <div class="chat-bubble ${m.sender}">
                <div style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:2px;">
                  ${m.sender === 'assistant' ? 'AQUATRACE FORENSIC AI' : 'MARITIME OFFICER'}
                </div>
                <div>${formatMarkdownSimple(m.text)}</div>
              </div>
            `).join('')}
          </div>

          <!-- QUICK PROMPT CHIPS -->
          <div class="quick-prompts-tray">
            ${quickPrompts.map(p => `
              <button class="prompt-chip" data-prompt="${p}">${p}</button>
            `).join('')}
          </div>

          <!-- INPUT BAR -->
          <div class="assistant-input-bar">
            <input type="text" id="assistant-input-field" placeholder="Ask about vessel attribution, drift physics, MARPOL..."/>
            <button class="assistant-send-btn" id="assistant-send-btn" title="Send Query">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Scroll to bottom of chat
    const chatBody = container.querySelector('#assistant-chat-body');
    if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;

    // Event listeners
    const closeBtn = container.querySelector('#drawer-close-btn');
    const backdrop = container.querySelector('#drawer-backdrop');
    const closeDrawer = () => {
      container.innerHTML = '';
      onClose();
    };
    closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', (e) => {
      if (e.target.id === 'drawer-backdrop') closeDrawer();
    });

    // Prompt chips
    container.querySelectorAll('.prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.getAttribute('data-prompt');
        submitMessage(text);
      });
    });

    // Input submission
    const input = container.querySelector('#assistant-input-field');
    const sendBtn = container.querySelector('#assistant-send-btn');

    function submitMessage(text) {
      if (!text.trim()) return;
      messages.push({ sender: 'user', text });
      render();

      setTimeout(() => {
        getGeminiResponse(text)
          .catch(() => getAiResponse(text))
          .then(reply => {
            messages.push({ sender: 'assistant', text: reply });
            render();
          });
      }, 350);
    }

    sendBtn.addEventListener('click', () => {
      submitMessage(input.value);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        submitMessage(input.value);
      }
    });
  }

  function formatMarkdownSimple(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
  }

  render();
}
