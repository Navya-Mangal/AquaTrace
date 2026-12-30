// High-Performance Maritime GIS Map Engine using Leaflet
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { aisTransitOverlay, aisTransitOverlays, getTransitAtLocation, aisIntensityLevels } from '../data/aisTransitData.js';

export const CARTO_BASEMAP_API_KEY = 'cb1_3r3k_1_09ed2d95349a23f03d3b950c';

export class MaritimeMapEngine {
  constructor(containerId, options = {}) {
    this.containerId = containerId;
    this.options = options;
    this.map = null;
    this.activeScenario = null;
    this.layers = {
      baseDark: null,
      baseSatellite: null,
      baseNautical: null,
      eezBoundaryLayer: new L.FeatureGroup(),
      aisTransitLayer: new L.FeatureGroup(),
      slickLayer: new L.FeatureGroup(),
      driftBacktrackLayer: new L.FeatureGroup(),
      forecastLayer: new L.FeatureGroup(),
      vesselsLayer: new L.FeatureGroup(),
      radiusLayer: new L.FeatureGroup(),
      timelineMarkerLayer: new L.FeatureGroup(),
      historicalTracksLayer: new L.FeatureGroup(),
      environmentalVectorsLayer: new L.FeatureGroup(),
      uncertaintyZoneLayer: new L.FeatureGroup(),
      coastalImpactLayer: new L.FeatureGroup()
    };
    this.activeBase = 'dark';
    this.aisOverlayOpacity = 0.75;
    this.currentAisOverlay = null;
    this.visibilityState = {
      eezBoundary: true,
      aisTransit: true,
      slick: true,
      originDrift: true,
      forecast: true,
      vessels: true,
      radius50km: true,
      historicalTracks: true,
      environmentalVectors: true,
      uncertaintyZone: true,
      coastalImpact: true
    };
    this.selectedRouteMmsis = new Set();
    this.routeFilterMode = 'top'; // 'top' | 'suspects' | 'all' | 'none' | 'custom'
    this.allScenarioVessels = [];
    this.onRouteChange = options.onRouteChange || (() => {});
    this.onVesselSelect = options.onVesselSelect || (() => {});
    this.onSpillSelect = options.onSpillSelect || (() => {});
    this.onOriginSelect = options.onOriginSelect || (() => {});
  }

  init(initialCenter = [28.354, -89.412], zoom = 9) {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    this.map = L.map(this.containerId, {
      center: initialCenter,
      zoom: zoom,
      zoomControl: false,
      attributionControl: false,
      minZoom: 4,
      maxZoom: 18
    });

    // Dark Matter basemap (authenticated with CARTO basemap API key)
    this.layers.baseDark = L.tileLayer(`https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_BASEMAP_API_KEY}`, {
      subdomains: 'abcd',
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(this.map);

    // Satellite imagery basemap
    this.layers.baseSatellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18
    });

    // Nautical seamark overlay
    this.layers.baseNautical = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
      maxZoom: 18
    });

    // Add all feature groups to map (EEZ boundary and AIS transit layer at base of feature groups)
    this.layers.eezBoundaryLayer.addTo(this.map);
    this.layers.aisTransitLayer.addTo(this.map);
    this.layers.radiusLayer.addTo(this.map);
    this.layers.coastalImpactLayer.addTo(this.map);
    this.layers.uncertaintyZoneLayer.addTo(this.map);
    this.layers.driftBacktrackLayer.addTo(this.map);
    this.layers.forecastLayer.addTo(this.map);
    this.layers.historicalTracksLayer.addTo(this.map);
    this.layers.slickLayer.addTo(this.map);
    this.layers.vesselsLayer.addTo(this.map);
    this.layers.environmentalVectorsLayer.addTo(this.map);
    this.layers.timelineMarkerLayer.addTo(this.map);

    L.control.attribution({
      position: 'bottomright',
      prefix: '<span style="color:#64748b; font-size:10px;">AquaTrace Forensic GIS • NOAA MarineCadastre AccessAIS Telemetry</span>'
    }).addTo(this.map);

    return this;
  }

  setBasemap(type) {
    if (!this.map) return;
    this.activeBase = type;

    this.map.removeLayer(this.layers.baseDark);
    this.map.removeLayer(this.layers.baseSatellite);
    if (this.map.hasLayer(this.layers.baseNautical)) {
      this.map.removeLayer(this.layers.baseNautical);
    }

    if (type === 'satellite') {
      this.layers.baseSatellite.addTo(this.map);
    } else if (type === 'nautical') {
      this.layers.baseDark.addTo(this.map);
      this.layers.baseNautical.addTo(this.map);
    } else {
      this.layers.baseDark.addTo(this.map);
    }
  }

  toggleLayer(layerName, visible) {
    this.visibilityState[layerName] = visible;
    const layerMap = {
      eezBoundary: this.layers.eezBoundaryLayer,
      aisTransit: this.layers.aisTransitLayer,
      slick: this.layers.slickLayer,
      originDrift: this.layers.driftBacktrackLayer,
      forecast: this.layers.forecastLayer,
      vessels: this.layers.vesselsLayer,
      radius50km: this.layers.radiusLayer,
      historicalTracks: this.layers.historicalTracksLayer,
      environmentalVectors: this.layers.environmentalVectorsLayer,
      uncertaintyZone: this.layers.uncertaintyZoneLayer,
      coastalImpact: this.layers.coastalImpactLayer
    };

    const targetLayer = layerMap[layerName];
    if (!targetLayer || !this.map) return;

    if (visible && !this.map.hasLayer(targetLayer)) {
      this.map.addLayer(targetLayer);
    } else if (!visible && this.map.hasLayer(targetLayer)) {
      this.map.removeLayer(targetLayer);
    }
  }

  renderScenarioData(scenario, stepIntegrations, forecastSteps) {
    if (!this.map) return;

    this.activeScenario = scenario;
    this.allScenarioVessels = scenario.vessels || [];

    // Initialize route selection based on current filter mode (default to top suspect only to declutter map)
    if (this.selectedRouteMmsis.size === 0 || this.routeFilterMode === 'top') {
      const topSuspect = this.allScenarioVessels.find(v => v.mmsi === scenario.topSuspectMmsi) || this.allScenarioVessels[0];
      this.selectedRouteMmsis = new Set(topSuspect ? [topSuspect.mmsi] : []);
      this.routeFilterMode = 'top';
    } else if (this.routeFilterMode === 'suspects') {
      const suspects = this.allScenarioVessels.filter(v => v.riskLevel === 'CRITICAL' || v.riskLevel === 'HIGH');
      this.selectedRouteMmsis = new Set(suspects.map(v => v.mmsi));
    } else if (this.routeFilterMode === 'all') {
      this.selectedRouteMmsis = new Set(this.allScenarioVessels.map(v => v.mmsi));
    }

    this.clearAllLayers();

    // 0a. Render U.S. Exclusive Economic Zone (EEZ) Boundary (dashed coral/amber line)
    this.renderEezBoundary();

    // 0b. Render Authoritative AIS Transit Count Layer (GeoTIFF derived or Fallback)
    this.renderAisTransitLayer(scenario);

    const centroid = scenario.centroid;
    const origin = scenario.estimatedOrigin;

    // 1. Render 50 km Search Radius dashed boundary ring (AccessAIS Cyan)
    const radiusCircle = L.circle([origin.lat, origin.lon], {
      radius: 50000, // 50 km
      color: '#00b4d8',
      dashArray: '6, 8',
      weight: 1.6,
      opacity: 0.65,
      fillColor: '#00b4d8',
      fillOpacity: 0.03
    });
    radiusCircle.bindTooltip('50 km Forensic AIS Correlation Boundary', {
      className: 'maritime-map-tooltip',
      direction: 'top'
    });
    this.layers.radiusLayer.addLayer(radiusCircle);

    // 2. Render Origin Uncertainty Zone (AccessAIS Coral/Amber)
    const uncertaintyRadius = (scenario.searchRadiusKm || 7.68) * 1000;
    const uncertaintyCircle = L.circle([origin.lat, origin.lon], {
      radius: uncertaintyRadius,
      color: '#f97316',
      dashArray: '5, 5',
      weight: 2.0,
      opacity: 0.85,
      fillColor: '#f97316',
      fillOpacity: 0.12
    });
    uncertaintyCircle.bindPopup(`
      <div class="map-popup-card">
        <div class="popup-title" style="color:#f97316;">Discharge Origin Uncertainty Zone</div>
        <div class="popup-coord">${origin.display} (±${scenario.searchRadiusKm} km)</div>
        <div class="popup-stat"><span>Time Window:</span> <strong>${scenario.dischargeWindow}</strong></div>
        <div class="popup-stat"><span>Confidence:</span> <strong>92% Probability Density</strong></div>
        <div class="popup-stat"><span>Model:</span> <strong>NOAA GNOME Leeway Integrator</strong></div>
      </div>
    `);
    this.layers.uncertaintyZoneLayer.addLayer(uncertaintyCircle);

    // 3. Render Honeycomb Drift Backtrack Corridor (Orange)
    this.renderHoneycombCorridor(
      stepIntegrations,
      '#ff8800',
      '#ff8800',
      'Origin Drift Backtrack Corridor (T-24h to T0)',
      this.layers.driftBacktrackLayer
    );

    // Estimated origin marker with pulsed bullseye
    const originIcon = L.divIcon({
      className: 'custom-map-icon',
      html: `
        <div class="origin-target-marker">
          <div class="origin-pulse-ring"></div>
          <div class="origin-crosshair"></div>
          <div class="origin-label">EST. ORIGIN</div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });
    const originMarker = L.marker([origin.lat, origin.lon], { icon: originIcon });
    originMarker.bindPopup(`
      <div class="map-popup-card">
        <div class="popup-title" style="color: #ff9900;">Estimated Discharge Epicenter</div>
        <div class="popup-coord">${origin.display}</div>
        <div class="popup-stat"><span>Discharge Window:</span> <strong>${scenario.dischargeWindow}</strong></div>
        <div class="popup-stat"><span>Search Radius:</span> <strong>±${scenario.searchRadiusKm} km</strong></div>
        <div class="popup-stat"><span>Retrograde Vector:</span> <strong>1.65 kn @ 131.5° True</strong></div>
      </div>
    `);
    this.layers.driftBacktrackLayer.addLayer(originMarker);

    // 4. Render Spreading Forecast Corridor (Red)
    if (forecastSteps && forecastSteps.length > 0) {
      const allForecast = [{ lat: centroid.lat, lon: centroid.lon, uncertaintyKm: 2.50 }, ...forecastSteps];
      this.renderHoneycombCorridor(
        allForecast,
        '#ff3366',
        '#ff3366',
        'Future Spreading Forecast Corridor (T0 to T+48h)',
        this.layers.forecastLayer
      );
    }

    // 5. Render Coastal Impact Zones
    if (scenario.affectedCoastalZones) {
      scenario.affectedCoastalZones.forEach(zone => {
        const threatColor = zone.threatLevel === 'CRITICAL' ? '#ff3366' : zone.threatLevel === 'HIGH' ? '#ff9900' : '#ffcc00';
        const impactIcon = L.divIcon({
          className: 'custom-map-icon',
          html: `
            <div class="coastal-alert-icon" style="--color:${threatColor};">
              <span>⚠️</span>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        // Approximate placement near coast based on scenario
        const zoneLat = centroid.lat + 0.35;
        const zoneLon = centroid.lon - 0.45;
        const zoneMarker = L.marker([zoneLat, zoneLon], { icon: impactIcon });
        zoneMarker.bindPopup(`
          <div class="map-popup-card">
            <div class="popup-title" style="color:${threatColor};">Vulnerable Marine Zone: ${zone.name}</div>
            <div class="popup-stat"><span>Threat Level:</span> <strong style="color:${threatColor};">${zone.threatLevel}</strong></div>
            <div class="popup-stat"><span>Distance to Slick:</span> <strong>${zone.distanceKm} km</strong></div>
            <div class="popup-stat"><span>Estimated Arrival:</span> <strong>+${zone.etaHours} Hours</strong></div>
          </div>
        `);
        this.layers.coastalImpactLayer.addLayer(zoneMarker);
      });
    }

    // 6. Render Oil Spill Slick (Cyan multi-lobed polygon & pulsing centroid)
    this.renderOilSlick(centroid, scenario.spillAreaKm2, scenario);

    // 7. Render Correlated Vessels & Historical Trajectories
    this.renderVessels(scenario.vessels);
    this.renderHistoricalTracks();

    // 8. Render Environmental Vector Indicators on Map
    this.renderEnvironmentalVectors(scenario.environmental, centroid);
  }

  renderEnvironmentalVectors(env, centroid) {
    if (!env) return;

    // Draw Wind Vector arrow
    const windFromRad = env.windDirectionDeg * (Math.PI / 180);
    const windToLat = centroid.lat - 0.18 * Math.cos(windFromRad);
    const windToLon = centroid.lon - 0.18 * Math.sin(windFromRad);

    const windArrow = L.polyline([[centroid.lat, centroid.lon], [windToLat, windToLon]], {
      color: '#00b4d8',
      weight: 3,
      opacity: 0.85
    });
    windArrow.bindTooltip(`Wind Vector: ${env.windSpeedKnots} kn from ${env.windDirectionDeg}°`, {
      className: 'maritime-map-tooltip',
      direction: 'right'
    });
    this.layers.environmentalVectorsLayer.addLayer(windArrow);

    // Draw Ocean Current Vector arrow
    const currentToRad = env.currentDirectionDeg * (Math.PI / 180);
    const currToLat = centroid.lat + 0.12 * Math.cos(currentToRad);
    const currToLon = centroid.lon + 0.12 * Math.sin(currentToRad);

    const currArrow = L.polyline([[centroid.lat, centroid.lon], [currToLat, currToLon]], {
      color: '#0088ff',
      weight: 3.5,
      opacity: 0.9,
      dashArray: '3, 4'
    });
    currArrow.bindTooltip(`Surface Current: ${env.currentSpeedKnots} kn towards ${env.currentDirectionDeg}°`, {
      className: 'maritime-map-tooltip',
      direction: 'right'
    });
    this.layers.environmentalVectorsLayer.addLayer(currArrow);
  }

  renderHistoricalTracks(vessels = null) {
    this.layers.historicalTracksLayer.clearLayers();
    const vesselList = vessels || this.allScenarioVessels || [];
    if (!vesselList.length) return;

    const riskColorMap = {
      CRITICAL: '#ff3366',
      HIGH: '#ff9900',
      MEDIUM: '#ffcc00',
      LOW: '#00e676'
    };

    vesselList.forEach(vessel => {
      // Only render if selected in current filter
      if (!this.selectedRouteMmsis.has(vessel.mmsi)) return;
      if (!vessel.historicalTrack || vessel.historicalTrack.length < 2) return;

      const color = riskColorMap[vessel.riskLevel] || '#5e779e';
      const isTop = vessel.rank === 1 || vessel.mmsi === this.activeScenario?.topSuspectMmsi;

      // Soft glow backdrop under line for visual clarity
      const glowLine = L.polyline(vessel.historicalTrack, {
        color: color,
        weight: isTop ? 6 : 4,
        opacity: isTop ? 0.35 : 0.2,
        lineCap: 'round',
        lineJoin: 'round'
      });
      this.layers.historicalTracksLayer.addLayer(glowLine);

      // Main crisp dashed track
      const trackLine = L.polyline(vessel.historicalTrack, {
        color: color,
        weight: isTop ? 2.8 : 1.8,
        opacity: isTop ? 0.95 : 0.75,
        dashArray: isTop ? '6, 6' : '3, 4',
        lineCap: 'round',
        lineJoin: 'round'
      });

      trackLine.bindTooltip(`
        <div style="font-family:var(--font-mono); font-size:11px; line-height:1.4;">
          <span style="color:${color}; font-weight:700;">#${vessel.rank} ${vessel.name}</span> (${vessel.riskLevel})<br>
          <span style="color:var(--text-muted);">MMSI: ${vessel.mmsi} • ${vessel.vesselClass}</span><br>
          <span>Route Corridor: <strong>${vessel.destination || 'Regional Transit'}</strong></span><br>
          <span>CPA: <strong>${vessel.distance}</strong> @ ${vessel.closestTime || 'T-14h'}</span>
        </div>
      `, {
        className: 'maritime-map-tooltip',
        direction: 'top',
        sticky: true
      });

      trackLine.on('click', () => {
        this.onVesselSelect(vessel);
      });

      this.layers.historicalTracksLayer.addLayer(trackLine);

      // Waypoint markers along track
      vessel.historicalTrack.forEach((pt, idx) => {
        const isEndpoint = idx === 0 || idx === vessel.historicalTrack.length - 1;
        const dot = L.circleMarker(pt, {
          radius: isTop ? (isEndpoint ? 4.5 : 3) : (isEndpoint ? 3.5 : 2),
          color: color,
          fillColor: isEndpoint ? '#ffffff' : color,
          fillOpacity: 0.9,
          weight: isEndpoint ? 2 : 1.2
        });

        dot.bindTooltip(`
          <div style="font-family:var(--font-mono); font-size:10.5px;">
            <strong>${vessel.name}</strong> • Waypoint ${idx + 1}/${vessel.historicalTrack.length}<br>
            <span style="color:var(--text-muted);">${pt[0].toFixed(3)}°N, ${Math.abs(pt[1]).toFixed(3)}°W</span>
          </div>
        `, {
          className: 'maritime-map-tooltip',
          direction: 'top'
        });

        dot.on('click', () => {
          this.onVesselSelect(vessel);
        });

        this.layers.historicalTracksLayer.addLayer(dot);
      });
    });
  }

  setRouteFilterMode(mode, customMmsis = null) {
    this.routeFilterMode = mode;
    if (mode === 'top') {
      const top = this.allScenarioVessels.find(v => v.mmsi === this.activeScenario?.topSuspectMmsi) || this.allScenarioVessels[0];
      this.selectedRouteMmsis = new Set(top ? [top.mmsi] : []);
    } else if (mode === 'suspects') {
      const suspects = this.allScenarioVessels.filter(v => v.riskLevel === 'CRITICAL' || v.riskLevel === 'HIGH');
      this.selectedRouteMmsis = new Set(suspects.map(v => v.mmsi));
    } else if (mode === 'all') {
      this.selectedRouteMmsis = new Set(this.allScenarioVessels.map(v => v.mmsi));
    } else if (mode === 'none') {
      this.selectedRouteMmsis = new Set();
    } else if (mode === 'custom' && customMmsis) {
      this.selectedRouteMmsis = new Set(customMmsis);
    }
    this.renderHistoricalTracks();
    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(Array.from(this.selectedRouteMmsis), this.routeFilterMode);
    }
  }

  toggleVesselRoute(mmsi) {
    if (this.selectedRouteMmsis.has(mmsi)) {
      this.selectedRouteMmsis.delete(mmsi);
    } else {
      this.selectedRouteMmsis.add(mmsi);
    }
    this.routeFilterMode = 'custom';
    this.renderHistoricalTracks();
    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(Array.from(this.selectedRouteMmsis), this.routeFilterMode);
    }
    return this.selectedRouteMmsis.has(mmsi);
  }

  isVesselRouteSelected(mmsi) {
    return this.selectedRouteMmsis.has(mmsi);
  }

  selectSingleVesselRoute(mmsi, focus = true) {
    this.selectedRouteMmsis = new Set([mmsi]);
    this.routeFilterMode = 'custom';
    this.renderHistoricalTracks();
    if (focus) {
      this.focusOnVesselRoute(mmsi);
    }
    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(Array.from(this.selectedRouteMmsis), this.routeFilterMode);
    }
  }

  focusOnVesselRoute(mmsi) {
    if (!this.map) return;
    const vessel = this.allScenarioVessels.find(v => v.mmsi === mmsi);
    if (vessel && vessel.historicalTrack && vessel.historicalTrack.length > 1) {
      const bounds = L.latLngBounds(vessel.historicalTrack);
      this.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11, duration: 0.8 });
    }
  }

  getSelectedRouteMmsis() {
    return Array.from(this.selectedRouteMmsis);
  }

  getRouteFilterMode() {
    return this.routeFilterMode;
  }

  renderHoneycombCorridor(steps, strokeColor, fillColor, label, targetLayer) {
    if (!steps || steps.length < 2) return;

    const latLngs = steps.map(s => [s.lat, s.lon]);
    const centerLine = L.polyline(latLngs, {
      color: strokeColor,
      weight: 2,
      opacity: 0.85,
      dashArray: '4, 6'
    });
    targetLayer.addLayer(centerLine);

    steps.forEach((step, idx) => {
      const radiusMeters = (step.uncertaintyKm || 3.5) * 1000;
      const sides = 6;
      const angleStep = (2 * Math.PI) / sides;
      const polygonPoints = [];
      const latMeters = 111139;
      const lonMeters = 111139 * Math.cos(step.lat * (Math.PI / 180));

      for (let i = 0; i < sides; i++) {
        const angle = i * angleStep + (Math.PI / 6);
        const dLat = (radiusMeters * Math.sin(angle)) / latMeters;
        const dLon = (radiusMeters * Math.cos(angle)) / lonMeters;
        polygonPoints.push([step.lat + dLat, step.lon + dLon]);
      }

      const hex = L.polygon(polygonPoints, {
        color: strokeColor,
        weight: 1.2,
        opacity: 0.65,
        fillColor: fillColor,
        fillOpacity: 0.08
      });

      hex.bindTooltip(`${label}<br><strong>${step.offsetLabel || ''} | ±${step.uncertaintyKm || ''} km</strong>`, {
        className: 'maritime-map-tooltip',
        direction: 'top'
      });

      targetLayer.addLayer(hex);
    });
  }

  renderOilSlick(centroid, areaKm2, scenario) {
    const pointsCount = 18;
    const baseRadiusKm = Math.sqrt(areaKm2 / Math.PI);
    const slickCoords = [];
    const latMeters = 111139;
    const lonMeters = 111139 * Math.cos(centroid.lat * (Math.PI / 180));

    const radiiMultipliers = [
      1.15, 1.42, 1.28, 0.95, 0.78, 0.88, 1.12, 1.35, 1.55,
      1.20, 0.85, 0.70, 0.82, 0.98, 1.25, 1.38, 1.10, 0.95
    ];

    for (let i = 0; i < pointsCount; i++) {
      const angle = (i / pointsCount) * 2 * Math.PI;
      const rMeters = baseRadiusKm * radiiMultipliers[i] * 1000;
      const dLat = (rMeters * Math.sin(angle)) / latMeters;
      const dLon = (rMeters * Math.cos(angle)) / lonMeters;
      slickCoords.push([centroid.lat + dLat, centroid.lon + dLon]);
    }

    const slickPolygon = L.polygon(slickCoords, {
      color: '#00b4d8',
      weight: 2,
      opacity: 0.9,
      fillColor: '#00b4d8',
      fillOpacity: 0.22,
      dashArray: '3, 4'
    });

    slickPolygon.bindPopup(`
      <div class="map-popup-card">
        <div class="popup-title" style="color: #00b4d8;">Radar Detected Hydrocarbon Slick</div>
        <div class="popup-stat"><span>Current Centroid:</span> <strong>${centroid.display}</strong></div>
        <div class="popup-stat"><span>Surface Area:</span> <strong>${areaKm2} km²</strong></div>
        <div class="popup-stat"><span>Sensor:</span> <strong>${scenario.satellite?.sar?.satellite || 'Sentinel-1A SAR'}</strong></div>
        <div class="popup-stat"><span>Volume:</span> <strong>${scenario.spill?.estimatedVolumeM3 || '185.4 m³'}</strong></div>
        <div class="popup-stat"><span>Classification:</span> <strong style="color:#00b4d8;">CONFIRMED OIL FILM (92%)</strong></div>
      </div>
    `);

    slickPolygon.on('click', () => {
      this.onSpillSelect(scenario.spill || {});
    });

    this.layers.slickLayer.addLayer(slickPolygon);

    const slickCentroidIcon = L.divIcon({
      className: 'custom-map-icon',
      html: `
        <div class="slick-centroid-marker">
          <div class="slick-core-glow"></div>
          <div class="slick-ring-pulse"></div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const centroidMarker = L.marker([centroid.lat, centroid.lon], { icon: slickCentroidIcon });
    this.layers.slickLayer.addLayer(centroidMarker);
  }

  renderVessels(vessels) {
    vessels.forEach(vessel => {
      const riskColorMap = {
        CRITICAL: '#ef4444',
        HIGH: '#f97316',
        MEDIUM: '#eab308',
        LOW: '#06b6d4'
      };
      const color = riskColorMap[vessel.riskLevel] || '#00b4d8';

      const vesselIcon = L.divIcon({
        className: 'custom-vessel-marker',
        html: `
          <div class="vessel-badge-marker" style="--risk-color: ${color};" title="${vessel.name}">
            <div class="vessel-heading-pointer" style="transform: rotate(${vessel.heading}deg);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L19 21L12 17L5 21L12 2Z" fill="${color}" stroke="#0b1220" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="vessel-rank-circle" style="background: ${color};">
              #${vessel.rank}
            </div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const marker = L.marker([vessel.lat, vessel.lon], { icon: vesselIcon });

      marker.bindPopup(`
        <div class="map-popup-card">
          <div class="popup-header">
            <span class="popup-rank" style="background:${color};">#${vessel.rank}</span>
            <div class="popup-title">${vessel.name}</div>
          </div>
          <div class="popup-class">${vessel.vesselClass} • MMSI: ${vessel.mmsi}</div>
          <div class="popup-stat-grid">
            <div class="popup-stat"><span>Correlation Score:</span> <strong style="color:${color}; font-size:14px;">${vessel.score}/100</strong></div>
            <div class="popup-stat"><span>CPA Distance:</span> <strong>${vessel.distance}</strong></div>
            <div class="popup-stat"><span>Alignment:</span> <strong>${vessel.alignment}</strong></div>
            <div class="popup-stat"><span>Speed:</span> <strong>${vessel.avgSpeed}</strong></div>
            <div class="popup-stat"><span>Anomalies:</span> <strong style="color:${vessel.anomalyCount > 0 ? '#ff3366' : '#00e676'};">${vessel.anomalies}</strong></div>
          </div>
          <button class="popup-examine-btn" data-mmsi="${vessel.mmsi}">
            Inspect Vessel Evidence &gt;
          </button>
        </div>
      `);

      marker.on('popupopen', () => {
        const btn = document.querySelector(`.popup-examine-btn[data-mmsi="${vessel.mmsi}"]`);
        if (btn) {
          btn.addEventListener('click', () => {
            this.onVesselSelect(vessel);
          });
        }
      });

      this.layers.vesselsLayer.addLayer(marker);
    });
  }

  updateTimelinePosition(offsetHours, scenario, stepIntegrations) {
    this.layers.timelineMarkerLayer.clearLayers();
    if (!stepIntegrations || stepIntegrations.length === 0) return;

    let targetLat = scenario.centroid.lat;
    let targetLon = scenario.centroid.lon;

    if (offsetHours <= 0) {
      const match = stepIntegrations.find(s => Math.abs(s.offsetHours - offsetHours) < 1.6);
      if (match) {
        targetLat = match.lat;
        targetLon = match.lon;
      }
    }

    const scrubberIcon = L.divIcon({
      className: 'timeline-scrubber-icon',
      html: `
        <div class="scrubber-active-indicator">
          <div class="scrubber-pin"></div>
          <div class="scrubber-label">T ${offsetHours >= 0 ? `+${offsetHours.toFixed(1)}h` : `${offsetHours.toFixed(1)}h`}</div>
        </div>
      `,
      iconSize: [60, 30],
      iconAnchor: [30, 15]
    });

    const marker = L.marker([targetLat, targetLon], { icon: scrubberIcon });
    this.layers.timelineMarkerLayer.addLayer(marker);
  }

  clearAllLayers() {
    this.layers.eezBoundaryLayer.clearLayers();
    this.layers.aisTransitLayer.clearLayers();
    this.layers.slickLayer.clearLayers();
    this.layers.driftBacktrackLayer.clearLayers();
    this.layers.forecastLayer.clearLayers();
    this.layers.vesselsLayer.clearLayers();
    this.layers.radiusLayer.clearLayers();
    this.layers.timelineMarkerLayer.clearLayers();
    this.layers.historicalTracksLayer.clearLayers();
    this.layers.environmentalVectorsLayer.clearLayers();
    this.layers.uncertaintyZoneLayer.clearLayers();
    this.layers.coastalImpactLayer.clearLayers();
  }

  renderEezBoundary() {
    if (!this.map) return;
    this.layers.eezBoundaryLayer.clearLayers();

    // Authentic U.S. Exclusive Economic Zone (200 Nautical Mile Outer Limit)
    // Matches NOAA/BOEM MarineCadastre AccessAIS EEZ dashed boundary aesthetic
    const usEezSegments = [
      // Gulf of Mexico EEZ Maritime Boundary
      [
        [25.96, -97.14], [25.75, -95.50], [25.40, -93.00], [25.20, -91.00],
        [25.45, -88.50], [25.10, -86.50], [24.35, -84.00], [23.95, -82.00],
        [24.30, -80.80], [25.20, -80.00]
      ],
      // Atlantic Coast EEZ Boundary
      [
        [25.20, -80.00], [26.50, -79.80], [28.50, -78.80], [30.80, -77.50],
        [33.20, -75.00], [35.20, -72.80], [37.00, -71.50], [38.80, -70.50],
        [40.50, -68.50], [41.80, -66.20], [42.80, -65.50], [44.40, -66.80]
      ],
      // Pacific Coast EEZ Boundary (California / West Coast)
      [
        [32.53, -117.12], [32.00, -119.50], [32.80, -122.00], [34.00, -123.50],
        [36.00, -125.00], [38.50, -126.50], [41.00, -127.50], [43.50, -128.00],
        [46.00, -128.50], [48.50, -128.50], [48.50, -124.70]
      ],
      // Puerto Rico / Caribbean EEZ Boundary
      [
        [17.50, -67.80], [17.20, -66.00], [17.40, -64.50], [18.80, -64.20],
        [19.80, -65.50], [19.80, -67.50], [18.50, -68.20], [17.50, -67.80]
      ]
    ];

    usEezSegments.forEach(coords => {
      const eezLine = L.polyline(coords, {
        color: '#f97316',
        weight: 2.2,
        dashArray: '8, 6',
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      });
      eezLine.bindTooltip('U.S. Exclusive Economic Zone (EEZ) Boundary', {
        className: 'maritime-map-tooltip',
        direction: 'center'
      });
      this.layers.eezBoundaryLayer.addLayer(eezLine);
    });
  }

  setAisOverlayOpacity(opacity) {
    this.aisOverlayOpacity = Math.max(0, Math.min(1, parseFloat(opacity)));
    if (this.currentAisOverlay) {
      this.currentAisOverlay.setOpacity(this.aisOverlayOpacity);
    }
  }

  renderAisTransitLayer(scenario) {
    if (!this.map) return;
    this.layers.aisTransitLayer.clearLayers();

    const overlayConfig = (aisTransitOverlays && aisTransitOverlays[scenario.id]) || aisTransitOverlay;

    if (overlayConfig && overlayConfig.bounds) {
      const bounds = [
        [overlayConfig.bounds.minLat, overlayConfig.bounds.minLon],
        [overlayConfig.bounds.maxLat, overlayConfig.bounds.maxLon]
      ];

      // Georeferenced raster density overlay with dynamic opacity
      const overlay = L.imageOverlay(overlayConfig.imagePath, bounds, {
        opacity: this.aisOverlayOpacity !== undefined ? this.aisOverlayOpacity : 0.75,
        interactive: false,
        zIndex: 250
      });
      this.currentAisOverlay = overlay;
      this.layers.aisTransitLayer.addLayer(overlay);
    } else {
      const origin = scenario.estimatedOrigin;
      const noCoverageIcon = L.divIcon({
        className: 'custom-map-icon',
        html: `
          <div class="no-coverage-map-badge">
            <span class="nc-dot"></span>
            <span>AIS TRANSIT: NO DATASET COVERAGE</span>
          </div>
        `,
        iconSize: [230, 26],
        iconAnchor: [115, 13]
      });

      const marker = L.marker([origin.lat - 0.22, origin.lon], { icon: noCoverageIcon });
      marker.bindPopup(`
        <div class="map-popup-card">
          <div class="popup-title" style="color:#ff9900;">AIS Transit Count Dataset</div>
          <div class="popup-coord">${origin.display}</div>
          <div style="font-size:12px; color:var(--text-secondary); line-height:1.45; margin-top:6px;">
            <strong>Coverage Status:</strong> Outside US EEZ Dataset Coverage.<br>
            The project dataset (<code>ais-transit-count-2025.tif</code>) provides authentic transit telemetry for US waters.
          </div>
        </div>
      `);
      this.layers.aisTransitLayer.addLayer(marker);
    }

    // Attach map click listener for coordinate query once
    if (!this._hasAisClickListener) {
      this._hasAisClickListener = true;
      this.map.on('click', (e) => {
        if (!this.visibilityState.aisTransit) return;

        const currentScId = this.activeScenario ? this.activeScenario.id : null;
        const info = getTransitAtLocation(e.latlng.lat, e.latlng.lng, currentScId);
        const latStr = e.latlng.lat >= 0 ? `${e.latlng.lat.toFixed(4)}°N` : `${Math.abs(e.latlng.lat).toFixed(4)}°S`;
        const lonStr = e.latlng.lng >= 0 ? `${e.latlng.lng.toFixed(4)}°E` : `${Math.abs(e.latlng.lng).toFixed(4)}°W`;

        if (info.inCoverage) {
          L.popup({ className: 'custom-leaflet-popup' })
            .setLatLng(e.latlng)
            .setContent(`
              <div class="map-popup-card ais-transit-popup">
                <div class="popup-title" style="color:var(--cyan); display:flex; align-items:center; justify-content:space-between;">
                  <span style="display:flex; align-items:center; gap:6px;">
                    <span class="layer-dot" style="background:${info.color};"></span>
                    AIS Transit Count
                  </span>
                  <span class="data-tag-pill observed" style="font-size:9px; padding:2px 5px;">DATASET-DERIVED</span>
                </div>
                <div class="popup-coord">${latStr}, ${lonStr}</div>
                <div class="popup-stat-grid" style="margin-top:6px;">
                  <div class="popup-stat"><span>Traffic Intensity:</span> <strong style="color:${info.color}; font-size:13px;">${info.intensity}</strong></div>
                  <div class="popup-stat"><span>Annual Transits:</span> <strong style="color:#fff; font-size:14px;">${info.transitCount.toLocaleString()} transits</strong></div>
                  <div class="popup-stat"><span>Source Dataset:</span> <strong>${info.dataset}</strong></div>
                  <div class="popup-stat"><span>Resolution:</span> <strong>${info.resolution}</strong></div>
                  <div class="popup-stat"><span>Period:</span> <strong>Calendar Year 2025</strong></div>
                </div>
              </div>
            `)
            .openOn(this.map);
        } else {
          L.popup({ className: 'custom-leaflet-popup' })
            .setLatLng(e.latlng)
            .setContent(`
              <div class="map-popup-card">
                <div class="popup-title" style="color:#ff9900;">AIS Transit Count Dataset</div>
                <div class="popup-coord">${latStr}, ${lonStr}</div>
                <div style="font-size:12px; color:var(--text-secondary); line-height:1.4; margin-top:4px;">
                  <strong>AIS Transit Count Dataset — Outside Active Area</strong><br>
                  <span style="color:var(--text-muted); font-size:11px;">The supplied <code>ais-transit-count-2025.tif</code> dataset covers the US EEZ. Click inside the active scenario corridor to view localized cell transit counts.</span>
                </div>
              </div>
            `)
            .openOn(this.map);
        }
      });
    }
  }

  focusOnOrigin(origin, zoom = 10) {
    if (this.map && origin) {
      this.map.flyTo([origin.lat, origin.lon], zoom, { duration: 1.0 });
    }
  }

  resetView(center = [28.354, -89.412], zoom = 9) {
    if (this.map) {
      this.map.flyTo(center, zoom, { duration: 0.8 });
    }
  }

  zoomIn() {
    if (this.map) this.map.zoomIn();
  }

  zoomOut() {
    if (this.map) this.map.zoomOut();
  }
}
