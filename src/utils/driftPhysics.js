// Lagrangian Drift Physics Engine
// Governed by NOAA GNOME / USCG Leeway Dynamics: V_net = V_current + k_wind * V_wind

const K_WIND = 0.031; // Leeway coefficient (3.1%)
const KM_PER_DEG_LAT = 111.139; // Approximate km per degree latitude
const KNOTS_TO_KMH = 1.852; // 1 knot = 1.852 km/h

/**
 * Calculates net drift vector combining ocean current and wind leeway
 * @param {number} windSpeedKnots - Surface wind speed in knots
 * @param {number} windFromDeg - Direction wind blows from (0-360)
 * @param {number} currentSpeedKnots - Ocean current speed in knots
 * @param {number} currentTowardsDeg - Direction current flows towards (0-360)
 */
export function calculateNetVector(windSpeedKnots, windFromDeg, currentSpeedKnots, currentTowardsDeg) {
  // Wind blows towards (windFromDeg + 180) % 360
  const windTowardsRad = ((windFromDeg + 180) % 360) * (Math.PI / 180);
  const currentTowardsRad = currentTowardsDeg * (Math.PI / 180);

  // Leeway vector (knots)
  const vWindKnots = windSpeedKnots * K_WIND;
  const windVx = vWindKnots * Math.sin(windTowardsRad);
  const windVy = vWindKnots * Math.cos(windTowardsRad);

  // Current vector (knots)
  const currentVx = currentSpeedKnots * Math.sin(currentTowardsRad);
  const currentVy = currentSpeedKnots * Math.cos(currentTowardsRad);

  // Net vector
  const netVx = currentVx + windVx;
  const netVy = currentVy + windVy;

  const netVelocityKnots = Math.sqrt(netVx * netVx + netVy * netVy);
  
  // Calculate net bearing in degrees (0-360)
  let netBearingDeg = Math.atan2(netVx, netVy) * (180 / Math.PI);
  if (netBearingDeg < 0) netBearingDeg += 360;

  // Backtrack bearing is opposite (180 degrees reversed)
  let backtrackBearingDeg = (netBearingDeg + 180) % 360;

  return {
    netVelocityKnots: Number(netVelocityKnots.toFixed(2)),
    netBearingDeg: Number(netBearingDeg.toFixed(1)),
    backtrackBearingDeg: Number(backtrackBearingDeg.toFixed(1)),
    netVx,
    netVy
  };
}

/**
 * Computes step integrations for backward backtracking and forward forecasting
 * @param {Object} centroid - { lat, lon }
 * @param {Object} vectors - result of calculateNetVector
 * @param {number} backwardHours - e.g. 24
 * @param {number} stepHours - e.g. 3
 */
export function generateStepIntegrations(centroid, vectors, backwardHours = 24, stepHours = 3) {
  const steps = [];
  const kmPerHour = vectors.netVelocityKnots * KNOTS_TO_KMH;
  
  // Reverse direction components for backward backtracking
  const bearingRad = vectors.backtrackBearingDeg * (Math.PI / 180);
  const dxPerHrKm = kmPerHour * Math.sin(bearingRad);
  const dyPerHrKm = kmPerHour * Math.cos(bearingRad);

  // Base date reference
  const baseDate = new Date("2026-09-11T04:30:00Z");

  const totalSteps = Math.floor(backwardHours / stepHours);

  for (let i = totalSteps; i >= 0; i--) {
    const hoursAgo = i * stepHours;
    const distanceKm = hoursAgo * kmPerHour;

    const latOffsetDeg = (dyPerHrKm * hoursAgo) / KM_PER_DEG_LAT;
    const lonFactor = Math.cos(centroid.lat * (Math.PI / 180)) * KM_PER_DEG_LAT;
    const lonOffsetDeg = (dxPerHrKm * hoursAgo) / lonFactor;

    const stepLat = centroid.lat + latOffsetDeg;
    const stepLon = centroid.lon + lonOffsetDeg;

    // Uncertainty grows with backtrack time
    const uncertaintyKm = Number((2.50 + Math.pow(hoursAgo, 0.78) * 0.58).toFixed(2));

    const stepDate = new Date(baseDate.getTime() - hoursAgo * 3600 * 1000);
    const timeFormatted = stepDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC"
    });

    const latStr = `${Math.abs(stepLat).toFixed(4)}°${stepLat >= 0 ? "N" : "S"}`;
    const lonStr = `${Math.abs(stepLon).toFixed(4)}°${stepLon >= 0 ? "E" : "W"}`;

    steps.push({
      offsetHours: -hoursAgo,
      offsetLabel: `T ${hoursAgo === 0 ? "0h" : `-${hoursAgo}h`}`,
      timestampUtc: timeFormatted,
      fullDateUtc: stepDate.toISOString(),
      lat: Number(stepLat.toFixed(4)),
      lon: Number(stepLon.toFixed(4)),
      latDisplay: latStr,
      lonDisplay: lonStr,
      uncertaintyKm,
      velocityKnots: vectors.netVelocityKnots,
      isOriginWindow: hoursAgo >= 15 && hoursAgo <= 21
    });
  }

  return steps;
}

/**
 * Computes forward spreading forecast corridor steps (+12h to +48h)
 */
export function generateForwardForecast(centroid, vectors, forwardHours = 48, stepHours = 6) {
  const steps = [];
  const kmPerHour = vectors.netVelocityKnots * KNOTS_TO_KMH;
  
  const forwardRad = vectors.netBearingDeg * (Math.PI / 180);
  const dxPerHrKm = kmPerHour * Math.sin(forwardRad);
  const dyPerHrKm = kmPerHour * Math.cos(forwardRad);

  const baseDate = new Date("2026-09-11T04:30:00Z");
  const totalSteps = Math.floor(forwardHours / stepHours);

  for (let i = 1; i <= totalSteps; i++) {
    const hoursAhead = i * stepHours;
    const latOffsetDeg = (dyPerHrKm * hoursAhead) / KM_PER_DEG_LAT;
    const lonFactor = Math.cos(centroid.lat * (Math.PI / 180)) * KM_PER_DEG_LAT;
    const lonOffsetDeg = (dxPerHrKm * hoursAhead) / lonFactor;

    const stepLat = centroid.lat + latOffsetDeg;
    const stepLon = centroid.lon + lonOffsetDeg;
    const uncertaintyKm = Number((2.50 + Math.pow(hoursAhead, 0.8) * 0.65).toFixed(2));

    const stepDate = new Date(baseDate.getTime() + hoursAhead * 3600 * 1000);

    steps.push({
      offsetHours: hoursAhead,
      offsetLabel: `T +${hoursAhead}h`,
      lat: Number(stepLat.toFixed(4)),
      lon: Number(stepLon.toFixed(4)),
      uncertaintyKm,
      timestampUtc: stepDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "UTC" })
    });
  }

  return steps;
}
