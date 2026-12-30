// Vessel Attribution Tab Component (Screenshot 4)

export function renderVesselAttributionTab(container, { vessels, onInspectVessel }) {
  let currentFilter = 'ALL';
  let currentSort = 'SCORE_DESC';
  let searchQuery = '';
  // Default to expanding the top suspect
  let expandedMmsi = vessels.length > 0 ? vessels[0].mmsi : null;

  function render() {
    let filtered = [...vessels];

    // Filter by Risk Level
    if (currentFilter !== 'ALL') {
      filtered = filtered.filter(v => v.riskLevel === currentFilter);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(v => 
        v.name.toLowerCase().includes(q) || 
        v.mmsi.includes(q) || 
        v.vesselClass.toLowerCase().includes(q)
      );
    }

    // Sort
    if (currentSort === 'SCORE_DESC') {
      filtered.sort((a, b) => b.score - a.score);
    } else if (currentSort === 'SCORE_ASC') {
      filtered.sort((a, b) => a.score - b.score);
    } else if (currentSort === 'DIST_ASC') {
      filtered.sort((a, b) => a.distanceVal - b.distanceVal);
    } else if (currentSort === 'ANOMALIES_DESC') {
      filtered.sort((a, b) => b.anomalyCount - a.anomalyCount);
    }

    container.innerHTML = `
      <div class="vessel-attribution-view">
        <!-- HEADER -->
        <div class="attribution-view-header">
          <div class="attribution-title-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <h2>Responsible Vessel Prioritization Index</h2>
            <span class="transparent-heuristic-badge">TRANSPARENT 6-FACTOR HEURISTIC</span>
          </div>
          <p class="attribution-description">
            Evaluates maritime targets across spatial proximity (30), temporal correlation (20), trajectory leeway alignment (20), kinematic/AIS anomalies (15), vessel risk class (10), and telemetry continuity (5).
          </p>
        </div>

        <!-- OPERATIONAL GUIDELINE ALERT -->
        <div class="operational-guideline-alert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <div>
            <strong>Operational Guideline:</strong> Correlation score is an algorithmic decision-support indicator, not legal proof of liability. High scores designate priority for Port State Control (PSC) physical boarding and bilge inspection.
          </div>
        </div>

        <!-- CONTROLS ROW -->
        <div class="attribution-controls-row">
          <div class="filters-group">
            <div class="filter-item">
              <span>Risk Level:</span>
              <select class="filter-select" id="risk-filter-select">
                <option value="ALL" ${currentFilter === 'ALL' ? 'selected' : ''}>All Priorities</option>
                <option value="CRITICAL" ${currentFilter === 'CRITICAL' ? 'selected' : ''}>Critical Only</option>
                <option value="HIGH" ${currentFilter === 'HIGH' ? 'selected' : ''}>High Only</option>
                <option value="MEDIUM" ${currentFilter === 'MEDIUM' ? 'selected' : ''}>Medium Only</option>
                <option value="LOW" ${currentFilter === 'LOW' ? 'selected' : ''}>Low Only</option>
              </select>
            </div>

            <div class="filter-item">
              <span>Sort By:</span>
              <select class="filter-select" id="sort-filter-select">
                <option value="SCORE_DESC" ${currentSort === 'SCORE_DESC' ? 'selected' : ''}>Risk Score (Highest First)</option>
                <option value="SCORE_ASC" ${currentSort === 'SCORE_ASC' ? 'selected' : ''}>Risk Score (Lowest First)</option>
                <option value="DIST_ASC" ${currentSort === 'DIST_ASC' ? 'selected' : ''}>CPA Distance (Closest First)</option>
                <option value="ANOMALIES_DESC" ${currentSort === 'ANOMALIES_DESC' ? 'selected' : ''}>Anomalies (Most Flagged)</option>
              </select>
            </div>
          </div>

          <div class="search-input-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="vessel-search-input" placeholder="Search MMSI or Vessel Name..." value="${searchQuery}"/>
          </div>
        </div>

        <!-- ATTRIBUTION TABLE -->
        <div class="attribution-table-container">
          <table class="attribution-table">
            <thead>
              <tr>
                <th>RANK</th>
                <th>VESSEL NAME</th>
                <th>MMSI</th>
                <th>VESSEL CLASS</th>
                <th>DISTANCE</th>
                <th>CLOSEST TIME (UTC)</th>
                <th>ALIGNMENT</th>
                <th>ANOMALIES</th>
                <th>ATTRIBUTION SCORE</th>
                <th>RISK LEVEL</th>
                <th>EXPLAINABILITY & ACTION</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(vessel => {
                const riskClass = vessel.riskLevel.toLowerCase();
                const isExpanded = expandedMmsi === vessel.mmsi;
                const factors = vessel.scoreFactors || {};

                return `
                  <tr class="vessel-main-row ${isExpanded ? 'row-expanded' : ''}" data-mmsi="${vessel.mmsi}">
                    <td>
                      <span class="rank-badge ${riskClass}">#${vessel.rank}</span>
                    </td>
                    <td class="vessel-name-cell">
                      <strong>${vessel.name}</strong>
                      <span style="font-size:10.5px; color:var(--text-muted); display:block;">${vessel.flag || 'Panama'} • ${vessel.destination || 'In Transit'}</span>
                    </td>
                    <td class="mmsi-cell">${vessel.mmsi}</td>
                    <td>${vessel.vesselClass}</td>
                    <td class="distance-cell">${vessel.distance}</td>
                    <td>${vessel.closestTime}</td>
                    <td>${vessel.alignment}</td>
                    <td>
                      <span class="anomaly-badge ${vessel.anomalyCount > 0 ? 'flagged' : 'normal'}">
                        ${vessel.anomalies}
                      </span>
                    </td>
                    <td>
                      <span class="score-cell ${riskClass}">
                        ${vessel.score} <span style="font-size:10px; color:var(--text-muted); font-weight:normal;">/100</span>
                      </span>
                    </td>
                    <td>
                      <span class="rank-badge ${riskClass}">
                        ${vessel.riskLevel}
                      </span>
                    </td>
                    <td>
                      <div style="display:flex; align-items:center; gap:6px;">
                        <button class="toggle-why-btn" data-mmsi="${vessel.mmsi}" title="Explain Why Ranked">
                          ${isExpanded ? 'Hide ▲' : 'Why Ranked? ▼'}
                        </button>
                        <button class="examine-btn" data-mmsi="${vessel.mmsi}">
                          Examine &gt;
                        </button>
                      </div>
                    </td>
                  </tr>

                  ${isExpanded ? `
                    <tr class="why-ranked-drawer-row">
                      <td colspan="11">
                        <div class="why-ranked-drawer-content">
                          <div class="why-ranked-header-bar">
                            <div class="why-ranked-title">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m12 16 4-4-4-4"/><path d="M8 12h8"/></svg>
                              Why was <strong>${vessel.name}</strong> assigned Rank #${vessel.rank}?
                            </div>
                            <span class="why-ranked-score-pill">
                              Score: ${vessel.score} / 100 (${vessel.riskLevel})
                            </span>
                          </div>

                          <!-- 6-Factor Mini Grid -->
                          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:6px; margin: 4px 0 8px;">
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">SPATIAL PROXIMITY</span>
                              <strong style="color:var(--cyan); font-size:11.5px;">${factors.spatialProximity ? factors.spatialProximity.score : 0} / 30</strong>
                            </div>
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">TEMPORAL WINDOW</span>
                              <strong style="color:var(--cyan); font-size:11.5px;">${factors.temporalCorrelation ? factors.temporalCorrelation.score : 0} / 20</strong>
                            </div>
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">TRAJECTORY ALIGN</span>
                              <strong style="color:var(--cyan); font-size:11.5px;">${factors.trajectoryAlignment ? factors.trajectoryAlignment.score : 0} / 20</strong>
                            </div>
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">BEHAVIOR ANOMALIES</span>
                              <strong style="color:${factors.behavioralAnomalies && factors.behavioralAnomalies.score > 8 ? '#ff3366' : 'var(--text-secondary)'}; font-size:11.5px;">${factors.behavioralAnomalies ? factors.behavioralAnomalies.score : 0} / 15</strong>
                            </div>
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">VESSEL RISK CLASS</span>
                              <strong style="color:var(--cyan); font-size:11.5px;">${factors.vesselRiskProfile ? factors.vesselRiskProfile.score : 0} / 10</strong>
                            </div>
                            <div style="background:#040914; border:1px solid var(--border-subtle); padding:6px 8px; border-radius:4px;">
                              <span style="font-size:9.5px; color:var(--text-muted); display:block;">AIS CONTINUITY</span>
                              <strong style="color:var(--low); font-size:11.5px;">${factors.aisContinuity ? factors.aisContinuity.score : 0} / 5</strong>
                            </div>
                          </div>

                          <!-- Forensic Bullet Rationale -->
                          <div class="why-ranked-bullets-list">
                            ${(vessel.whyRanked || [
                              `Closest approach to backtrack origin: ${vessel.distance}.`,
                              `Transited within estimated discharge window.`,
                              `Classified as ${vessel.vesselClass} with ${vessel.anomalies}.`
                            ]).map(bullet => `
                              <div class="why-ranked-bullet">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                                <span>${bullet}</span>
                              </div>
                            `).join('')}
                          </div>

                          <div style="display:flex; justify-content:flex-end; margin-top:4px;">
                            <button class="examine-btn" data-mmsi="${vessel.mmsi}" style="background:var(--cyan); color:#050a14; font-weight:700; border:none; padding:5px 12px; border-radius:4px; cursor:pointer;">
                              Open Full Dossier & Telemetry &gt;
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ` : ''}
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind event listeners
    const riskSelect = container.querySelector('#risk-filter-select');
    riskSelect.addEventListener('change', (e) => {
      currentFilter = e.target.value;
      render();
    });

    const sortSelect = container.querySelector('#sort-filter-select');
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      render();
    });

    const searchInput = container.querySelector('#vessel-search-input');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });

    // Toggle Why Ranked Drawer
    container.querySelectorAll('.toggle-why-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const mmsi = btn.getAttribute('data-mmsi');
        expandedMmsi = expandedMmsi === mmsi ? null : mmsi;
        render();
      });
    });

    container.querySelectorAll('.examine-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mmsi = btn.getAttribute('data-mmsi');
        const targetVessel = vessels.find(v => v.mmsi === mmsi);
        if (targetVessel) {
          onInspectVessel(targetVessel);
        }
      });
    });
  }

  render();
}

