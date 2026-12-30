// AIS Records Tab Component (Raw & Correlated Telemetry Feed)

export function renderAisRecordsTab(container, { currentScenario, onInspectVessel }) {
  let isLiveStreaming = false;
  let streamInterval = null;
  let searchQuery = '';

  // Generate baseline AIS records for the scenario vessels
  const baseRecords = [];
  currentScenario.vessels.forEach(vessel => {
    baseRecords.push({
      timestamp: "2026-09-10 12:52:14 UTC",
      mmsi: vessel.mmsi,
      name: vessel.name,
      vesselClass: vessel.vesselClass,
      lat: vessel.lat.toFixed(4),
      lon: vessel.lon.toFixed(4),
      sog: vessel.avgSpeed,
      cog: `${vessel.heading}°`,
      draught: vessel.draught,
      status: "Underway Using Engine",
      flag: vessel.flag,
      anomaly: vessel.anomalyCount > 0 ? `${vessel.anomalyCount} Flagged` : "Normal",
      anomalyCount: vessel.anomalyCount,
      vesselObj: vessel
    });

    // Add prior historical records
    baseRecords.push({
      timestamp: "2026-09-10 11:30:00 UTC",
      mmsi: vessel.mmsi,
      name: vessel.name,
      vesselClass: vessel.vesselClass,
      lat: (vessel.lat - 0.08).toFixed(4),
      lon: (vessel.lon + 0.09).toFixed(4),
      sog: vessel.maxSpeed,
      cog: `${(vessel.heading + 2) % 360}°`,
      draught: vessel.draught,
      status: "Underway Using Engine",
      flag: vessel.flag,
      anomaly: "Normal",
      anomalyCount: 0,
      vesselObj: vessel
    });
  });

  let records = [...baseRecords];

  function render() {
    let displayed = [...records];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      displayed = displayed.filter(r => 
        r.name.toLowerCase().includes(q) || 
        r.mmsi.includes(q) || 
        r.vesselClass.toLowerCase().includes(q)
      );
    }

    container.innerHTML = `
      <div class="ais-records-view">
        <!-- HEADER -->
        <div class="attribution-view-header">
          <div class="attribution-title-row">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" stroke-width="2"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>
            <h2>USCG NAIS & MarineCadastre Real-Time AIS Stream</h2>
            <span class="transparent-heuristic-badge">ITU-R M.1371-5 COMPLIANT</span>
          </div>
          <p class="attribution-description">
            Continuous Class-A broadcast logs capturing Speed Over Ground (SOG), Course Over Ground (COG), heading, and vessel status.
          </p>
        </div>

        <!-- CONTROLS BAR -->
        <div class="ais-controls-bar">
          <div style="display:flex; align-items:center; gap:12px;">
            <button class="header-btn" id="toggle-live-stream-btn" style="background:${isLiveStreaming ? 'rgba(0, 230, 118, 0.15)' : 'var(--bg-card)'}; border-color:${isLiveStreaming ? '#00e676' : 'var(--border-subtle)'}; color:${isLiveStreaming ? '#00e676' : 'var(--text-secondary)'};">
              <span class="live-dot" style="background:${isLiveStreaming ? '#00e676' : '#5e779e'}; box-shadow:none;"></span>
              ${isLiveStreaming ? 'Live AIS Stream: CONNECTED' : 'Simulate Live Pings: OFF'}
            </button>
            <span style="font-size:11px; color:var(--text-muted); font-family:var(--font-mono);">
              TOTAL RECORDS: ${displayed.length}
            </span>
          </div>

          <div class="search-input-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="ais-search-input" placeholder="Search MMSI, Vessel, Flag..." value="${searchQuery}"/>
          </div>
        </div>

        <!-- AIS TABLE -->
        <div class="attribution-table-container">
          <table class="attribution-table">
            <thead>
              <tr>
                <th>TIMESTAMP (UTC)</th>
                <th>MMSI</th>
                <th>VESSEL NAME</th>
                <th>CLASS</th>
                <th>COORDINATES</th>
                <th>SOG</th>
                <th>COG</th>
                <th>DRAUGHT</th>
                <th>NAV STATUS</th>
                <th>ANOMALY</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              ${displayed.map(r => `
                <tr>
                  <td style="font-family:var(--font-mono); font-size:11px;">${r.timestamp}</td>
                  <td class="mmsi-cell">${r.mmsi}</td>
                  <td class="vessel-name-cell">${r.name}</td>
                  <td>${r.vesselClass}</td>
                  <td style="font-family:var(--font-mono); font-size:11px;">${r.lat}°N, ${Math.abs(r.lon)}°W</td>
                  <td style="font-family:var(--font-mono); color:var(--cyan);">${r.sog}</td>
                  <td style="font-family:var(--font-mono);">${r.cog}</td>
                  <td style="font-family:var(--font-mono);">${r.draught}</td>
                  <td style="font-size:11px;">${r.status}</td>
                  <td>
                    <span class="anomaly-badge ${r.anomalyCount > 0 ? 'flagged' : 'normal'}">
                      ${r.anomaly}
                    </span>
                  </td>
                  <td>
                    <button class="examine-btn" data-mmsi="${r.mmsi}">
                      Inspect &gt;
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind event listeners
    const toggleBtn = container.querySelector('#toggle-live-stream-btn');
    toggleBtn.addEventListener('click', () => {
      isLiveStreaming = !isLiveStreaming;
      if (isLiveStreaming) {
        streamInterval = setInterval(() => {
          // Generate new simulated ping
          const randVessel = currentScenario.vessels[Math.floor(Math.random() * currentScenario.vessels.length)];
          const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
          records.unshift({
            timestamp: nowStr,
            mmsi: randVessel.mmsi,
            name: randVessel.name,
            vesselClass: randVessel.vesselClass,
            lat: (randVessel.lat + (Math.random() - 0.5) * 0.01).toFixed(4),
            lon: (randVessel.lon + (Math.random() - 0.5) * 0.01).toFixed(4),
            sog: randVessel.avgSpeed,
            cog: `${randVessel.heading}°`,
            draught: randVessel.draught,
            status: "Underway Using Engine",
            flag: randVessel.flag,
            anomaly: randVessel.anomalyCount > 0 ? `${randVessel.anomalyCount} Flagged` : "Normal",
            anomalyCount: randVessel.anomalyCount,
            vesselObj: randVessel
          });
          if (records.length > 50) records.pop();
          render();
        }, 3000);
      } else {
        if (streamInterval) clearInterval(streamInterval);
      }
      render();
    });

    const searchInput = container.querySelector('#ais-search-input');
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });

    container.querySelectorAll('.examine-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mmsi = btn.getAttribute('data-mmsi');
        const target = currentScenario.vessels.find(v => v.mmsi === mmsi);
        if (target) onInspectVessel(target);
      });
    });
  }

  render();

  return () => {
    if (streamInterval) clearInterval(streamInterval);
  };
}
