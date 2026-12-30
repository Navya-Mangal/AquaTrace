#!/usr/bin/env python3
"""
Generates src/data/vessels.js with:
1. gulfOfMexicoVessels (preserved from original)
2. santaBarbaraVessels (replacing mumbaiOffshoreVessels)
3. chesapeakeBayVessels (replacing bayOfBengalVessels)
With backward-compatible aliases:
export const mumbaiOffshoreVessels = santaBarbaraVessels;
export const bayOfBengalVessels = chesapeakeBayVessels;
"""

import json

# Read existing GOM lines
with open('src/data/vessels.js', 'r') as f:
    lines = f.readlines()

gom_part = "".join(lines[:619])

socal_code = '''
// --- SCENARIO 2: SOUTHERN CALIFORNIA BIGHT / SAN PEDRO CHANNEL (AT-SBC-2026-042) ---
export const santaBarbaraVessels = [
  {
    rank: 1,
    name: "MT PACIFIC TITAN",
    mmsi: "367128450",
    imo: "IMO9528419",
    callSign: "WDB7128",
    flag: "USA",
    cargo: "Crude Oil (Alaska North Slope / California Heavy)",
    vesselClass: "Aframax Crude Tanker",
    distance: "1.62 km",
    distanceVal: 1.62,
    closestTime: "02 Sep 2026 06:15",
    alignment: "100%",
    alignmentVal: 100,
    anomalies: "4 Flagged",
    anomalyCount: 4,
    score: 96,
    riskLevel: "CRITICAL",
    riskClass: "critical",
    lat: 33.588,
    lon: -118.142,
    heading: 300,
    avgSpeed: "10.6 kn",
    maxSpeed: "14.8 kn",
    draught: "14.5 m",
    destination: "PORT OF LONG BEACH",
    eta: "02 Sep 18:00",
    corridorSummary: "1.62 km from suspected origin (threshold ≤5 km). Severe speed drop to 3.2 kn during approach to coastal pipeline field.",
    whyRanked: [
      "Closest Point of Approach (CPA) was 1.62 km from estimated discharge point near Platform Elly pipeline fairway.",
      "Transited origin zone at 06:15 UTC, directly within the backward Lagrangian drift window.",
      "100% convergence with Southern California Bight coastal current backtrack vectors.",
      "Anomalous speed drop from 14.8 kn down to 3.2 kn lasting 4.5 hours with unannounced course variations.",
      "115,000 DWT Aframax Crude Tanker carrying heavy liquid crude.",
      "Continuous Class-A AIS broadcast verified with US Coast Guard VTS Los Angeles/Long Beach radar."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 30, max: 30, detail: "1.62 km from suspected origin (threshold ≤5 km)" },
      temporalCorrelation: { score: 18, max: 20, detail: "Transit within 1.2 hrs of estimated discharge event" },
      trajectoryAlignment: { score: 20, max: 20, detail: "100% overlap with backtrack current drift corridor" },
      kinematicAnomaly: { score: 14, max: 15, detail: "4 flagged events (PROXIMITY ENTRY, SPEED ANOMALY, COURSE SHIFT, AIS GAP)" },
      vesselRiskProfile: { score: 9, max: 10, detail: "High-risk crude oil carrier (115,000 DWT, laden)" },
      telemetryContinuity: { score: 5, max: 5, detail: "Full Class-A AIS reporting to USCG VTS" }
    },
    flaggedEvents: [
      { time: "02 Sep 02:00 UTC", type: "CRUISING", desc: "Steady transit 14.8 kn inbound via San Pedro Channel" },
      { time: "02 Sep 05:30 UTC", type: "CORRIDOR_ENTRY", desc: "Crossed 5 km origin search radius" },
      { time: "02 Sep 06:15 UTC", type: "CPA_ORIGIN", desc: "Closest Point of Approach: 1.62 km from slick origin" },
      { time: "02 Sep 07:00 - 11:30 UTC", type: "ANOMALOUS_SPEED_DROP", desc: "Speed dropped abruptly to 3.2 kn (drifting/slow steaming without casualty broadcast)" },
      { time: "02 Sep 12:15 UTC", type: "RESUMED_TRANSIT", desc: "Accelerated back to 11.5 kn toward Long Beach tanker anchorage" }
    ],
    speedProfile: [
      { time: "02:00 AM", speed: 14.8 },
      { time: "04:00 AM", speed: 14.5 },
      { time: "06:00 AM", speed: 9.8 },
      { time: "08:00 AM", speed: 3.2 },
      { time: "10:00 AM", speed: 3.5 },
      { time: "12:00 PM", speed: 11.2 },
      { time: "02:00 PM", speed: 10.8 }
    ],
    historicalTrack: [
      [32.80, -119.60],
      [33.05, -119.25],
      [33.25, -118.90],
      [33.45, -118.50],
      [33.55, -118.25],
      [33.588, -118.142],
      [33.64, -118.18],
      [33.71, -118.22],
      [33.74, -118.26]
    ]
  },
  {
    rank: 2,
    name: "LONG BEACH EXPRESS",
    mmsi: "219842000",
    imo: "IMO9723140",
    callSign: "OZLB2",
    flag: "Denmark",
    cargo: "Container Cargo (14,000 TEU)",
    vesselClass: "Ultra Large Container Ship",
    distance: "3.10 km",
    distanceVal: 3.10,
    closestTime: "02 Sep 2026 08:30",
    alignment: "100%",
    alignmentVal: 100,
    anomalies: "1 Flagged",
    anomalyCount: 1,
    score: 82,
    riskLevel: "CRITICAL",
    riskClass: "critical",
    lat: 33.605,
    lon: -118.125,
    heading: 310,
    avgSpeed: "19.2 kn",
    maxSpeed: "21.5 kn",
    draught: "13.8 m",
    destination: "PORT OF LOS ANGELES",
    eta: "02 Sep 14:00",
    corridorSummary: "3.10 km from origin corridor. High speed container approach crossing drift vector.",
    whyRanked: [
      "Passed within 3.10 km of estimated discharge point during the active window.",
      "High-speed transit (19.2 kn) directly transiting the San Pedro approach corridor.",
      "Logged minor course deviation while avoiding inbound tanker traffic."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 28, max: 30, detail: "3.10 km from estimated origin" },
      temporalCorrelation: { score: 17, max: 20, detail: "Transit within 2.5 hrs of estimated discharge" },
      trajectoryAlignment: { score: 18, max: 20, detail: "Intersecting trajectory with drift corridor" },
      kinematicAnomaly: { score: 8, max: 15, detail: "1 course deviation flagged" },
      vesselRiskProfile: { score: 6, max: 10, detail: "Large container ship with heavy bunker fuel tanks" },
      telemetryContinuity: { score: 5, max: 5, detail: "Continuous Class-A telemetry" }
    },
    flaggedEvents: [
      { time: "02 Sep 08:30 UTC", type: "CORRIDOR_TRANSIT", desc: "Passed 3.1 km east of origin at 19.4 kn" }
    ],
    speedProfile: [
      { time: "04:00 AM", speed: 21.0 },
      { time: "08:00 AM", speed: 19.2 },
      { time: "12:00 PM", speed: 16.5 }
    ],
    historicalTrack: [
      [32.90, -119.40],
      [33.15, -119.00],
      [33.40, -118.55],
      [33.605, -118.125],
      [33.72, -118.25]
    ]
  },
  {
    rank: 3,
    name: "CALIFORNIA STAR",
    mmsi: "538004910",
    imo: "IMO9612088",
    callSign: "V7CA4",
    flag: "Marshall Islands",
    cargo: "Refined Petroleum Products",
    vesselClass: "Chemical/Product Tanker",
    distance: "3.85 km",
    distanceVal: 3.85,
    closestTime: "02 Sep 2026 05:00",
    alignment: "75%",
    alignmentVal: 75,
    anomalies: "1 Flagged",
    anomalyCount: 1,
    score: 77,
    riskLevel: "HIGH",
    riskClass: "high",
    lat: 33.565,
    lon: -118.180,
    heading: 290,
    avgSpeed: "12.8 kn",
    maxSpeed: "14.2 kn",
    draught: "11.2 m",
    destination: "EL SEGUNDO CA",
    eta: "02 Sep 12:00",
    corridorSummary: "3.85 km from origin. Product tanker inbound to El Segundo refinery terminal.",
    whyRanked: [
      "Passed within 3.85 km of suspected origin during early discharge window.",
      "Product tanker carrying refined distillate cargos."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 26, max: 30, detail: "3.85 km from origin" },
      temporalCorrelation: { score: 16, max: 20, detail: "Within 1.5 hrs of estimated discharge window" },
      trajectoryAlignment: { score: 15, max: 20, detail: "75% alignment with backward drift corridor" },
      kinematicAnomaly: { score: 7, max: 15, detail: "1 minor speed fluctuation" },
      vesselRiskProfile: { score: 8, max: 10, detail: "Petroleum product tanker classification" },
      telemetryContinuity: { score: 5, max: 5, detail: "Good AIS reporting continuity" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "03:00 AM", speed: 13.8 },
      { time: "06:00 AM", speed: 12.5 },
      { time: "09:00 AM", speed: 12.9 }
    ],
    historicalTrack: [
      [32.85, -119.10],
      [33.10, -118.75],
      [33.35, -118.45],
      [33.565, -118.180],
      [33.85, -118.45]
    ]
  },
  {
    rank: 4,
    name: "HORIZON PACIFIC",
    mmsi: "367912000",
    imo: "IMO9488102",
    callSign: "WDF9120",
    flag: "USA",
    cargo: "Bulk Mineral / Aggregates",
    vesselClass: "Bulk Carrier",
    distance: "4.90 km",
    distanceVal: 4.90,
    closestTime: "02 Sep 2026 09:40",
    alignment: "70%",
    alignmentVal: 70,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 68,
    riskLevel: "HIGH",
    riskClass: "high",
    lat: 33.620,
    lon: -118.195,
    heading: 315,
    avgSpeed: "13.4 kn",
    maxSpeed: "14.6 kn",
    draught: "12.0 m",
    destination: "PORT HUENEME CA",
    eta: "03 Sep 04:00",
    corridorSummary: "4.90 km distance. Steady commercial bulk carrier navigation.",
    whyRanked: [
      "Transited within 4.90 km boundary during active investigation timeline.",
      "Bulk carrier without persistent liquid hydrocarbon cargo."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 24, max: 30, detail: "4.90 km from origin" },
      temporalCorrelation: { score: 15, max: 20, detail: "Within 3.5 hrs of estimated discharge" },
      trajectoryAlignment: { score: 14, max: 20, detail: "70% trajectory convergence" },
      kinematicAnomaly: { score: 4, max: 15, detail: "Normal navigation parameters" },
      vesselRiskProfile: { score: 6, max: 10, detail: "Dry bulk carrier / bunker fuel only" },
      telemetryContinuity: { score: 5, max: 5, detail: "Full telemetry" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "06:00 AM", speed: 13.5 },
      { time: "10:00 AM", speed: 13.2 }
    ],
    historicalTrack: [
      [33.10, -118.80],
      [33.35, -118.50],
      [33.620, -118.195],
      [33.90, -118.80]
    ]
  },
  {
    rank: 5,
    name: "SEATTLE VOYAGER",
    mmsi: "636015820",
    imo: "IMO9391204",
    callSign: "A8TK5",
    flag: "Liberia",
    cargo: "Container Cargo (6,500 TEU)",
    vesselClass: "Container Ship",
    distance: "5.80 km",
    distanceVal: 5.80,
    closestTime: "02 Sep 2026 04:15",
    alignment: "65%",
    alignmentVal: 65,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 59,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 33.540,
    lon: -118.220,
    heading: 320,
    avgSpeed: "17.5 kn",
    maxSpeed: "19.0 kn",
    draught: "12.5 m",
    destination: "OAKLAND CA",
    eta: "03 Sep 20:00",
    corridorSummary: "5.80 km from origin. Coastal container transit northbound.",
    whyRanked: [
      "Moderate distance (5.80 km) from origin corridor.",
      "Steady northward container passage outside prime spill boundary."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 21, max: 30, detail: "5.80 km from origin" },
      temporalCorrelation: { score: 14, max: 20, detail: "Within 2.0 hrs of peak probability" },
      trajectoryAlignment: { score: 13, max: 20, detail: "65% trajectory alignment" },
      kinematicAnomaly: { score: 3, max: 15, detail: "No anomalies flagged" },
      vesselRiskProfile: { score: 5, max: 10, detail: "General container carrier" },
      telemetryContinuity: { score: 3, max: 5, detail: "Standard Class-A telemetry" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "02:00 AM", speed: 17.8 },
      { time: "06:00 AM", speed: 17.4 }
    ],
    historicalTrack: [
      [33.10, -118.70],
      [33.30, -118.45],
      [33.540, -118.220],
      [33.80, -118.60]
    ]
  },
  {
    rank: 6,
    name: "PACIFIC TULIP",
    mmsi: "352001940",
    imo: "IMO9412995",
    callSign: "3FPT9",
    flag: "Panama",
    cargo: "LPG (Liquefied Petroleum Gas)",
    vesselClass: "LPG Carrier",
    distance: "7.10 km",
    distanceVal: 7.10,
    closestTime: "02 Sep 2026 10:20",
    alignment: "55%",
    alignmentVal: 55,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 48,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 33.640,
    lon: -118.080,
    heading: 135,
    avgSpeed: "14.0 kn",
    maxSpeed: "15.5 kn",
    draught: "10.4 m",
    destination: "PANAMA CANAL",
    eta: "09 Sep 12:00",
    corridorSummary: "7.10 km from origin. Outbound gas carrier heading southeast.",
    whyRanked: [
      "Beyond 5 km core search radius (7.10 km).",
      "Gas carrier with low persistent liquid oil discharge potential."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 18, max: 30, detail: "7.10 km distance from origin" },
      temporalCorrelation: { score: 12, max: 20, detail: "Late arrival relative to discharge window" },
      trajectoryAlignment: { score: 11, max: 20, detail: "55% trajectory correlation" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Standard steady navigation" },
      vesselRiskProfile: { score: 3, max: 10, detail: "LPG pressurized gas cargo" },
      telemetryContinuity: { score: 2, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "08:00 AM", speed: 14.2 },
      { time: "12:00 PM", speed: 13.9 }
    ],
    historicalTrack: [
      [33.72, -118.25],
      [33.640, -118.080],
      [33.40, -117.80],
      [33.10, -117.50]
    ]
  },
  {
    rank: 7,
    name: "CATALINA CHALLENGER",
    mmsi: "368145220",
    imo: "IMO9789124",
    callSign: "WDI7891",
    flag: "USA",
    cargo: "Offshore Support / Crew & Equipment",
    vesselClass: "Offshore Supply Vessel",
    distance: "12.40 km",
    distanceVal: 12.40,
    closestTime: "02 Sep 2026 07:15",
    alignment: "50%",
    alignmentVal: 50,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 42,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 33.510,
    lon: -118.320,
    heading: 210,
    avgSpeed: "11.2 kn",
    maxSpeed: "12.5 kn",
    draught: "4.8 m",
    destination: "AVALON CATALINA",
    eta: "02 Sep 10:00",
    corridorSummary: "12.40 km from origin. Island support vessel navigating between mainland and Catalina.",
    whyRanked: [
      "Operating 12.4 km southwest of estimated origin.",
      "Small offshore utility craft with minimal fuel capacity."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 15, max: 30, detail: "12.40 km from origin" },
      temporalCorrelation: { score: 12, max: 20, detail: "Within operational day window" },
      trajectoryAlignment: { score: 10, max: 20, detail: "Perpendicular island transit" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Normal transit speed" },
      vesselRiskProfile: { score: 2, max: 10, detail: "Offshore utility vessel" },
      telemetryContinuity: { score: 1, max: 5, detail: "Class-B/A AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "06:00 AM", speed: 11.4 },
      { time: "09:00 AM", speed: 11.0 }
    ],
    historicalTrack: [
      [33.72, -118.25],
      [33.62, -118.28],
      [33.510, -118.320],
      [33.35, -118.35]
    ]
  },
  {
    rank: 8,
    name: "SAN PEDRO NAVIGATOR",
    mmsi: "311000845",
    imo: "IMO9511200",
    callSign: "C6SP8",
    flag: "Bahamas",
    cargo: "Bunker Fuel Oil",
    vesselClass: "Bunkering Tanker",
    distance: "16.80 km",
    distanceVal: 16.80,
    closestTime: "02 Sep 2026 11:00",
    alignment: "40%",
    alignmentVal: 40,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 36,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 33.730,
    lon: -118.200,
    heading: 90,
    avgSpeed: "8.5 kn",
    maxSpeed: "10.0 kn",
    draught: "6.2 m",
    destination: "LONG BEACH ANCHORAGE",
    eta: "02 Sep 13:00",
    corridorSummary: "16.80 km from origin. Harbor bunker tanker operating inside port breakwater.",
    whyRanked: [
      "Operating inside breakwater 16.80 km from offshore slick origin.",
      "Low spatial proximity despite liquid fuel cargo type."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 12, max: 30, detail: "16.80 km from origin" },
      temporalCorrelation: { score: 10, max: 20, detail: "Harbor operation" },
      trajectoryAlignment: { score: 8, max: 20, detail: "Sheltered water path" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Routine harbor maneuvering" },
      vesselRiskProfile: { score: 3, max: 10, detail: "Small bunker barge" },
      telemetryContinuity: { score: 1, max: 5, detail: "Harbor AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "09:00 AM", speed: 8.5 },
      { time: "11:00 AM", speed: 8.2 }
    ],
    historicalTrack: [
      [33.74, -118.26],
      [33.730, -118.200],
      [33.72, -118.15]
    ]
  },
  {
    rank: 9,
    name: "OCEAN PRIDE",
    mmsi: "372991000",
    imo: "IMO9634512",
    callSign: "3FOP9",
    flag: "Panama",
    cargo: "General Cargo / Steel Products",
    vesselClass: "General Cargo",
    distance: "22.50 km",
    distanceVal: 22.50,
    closestTime: "02 Sep 2026 03:00",
    alignment: "30%",
    alignmentVal: 30,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 24,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 33.420,
    lon: -118.420,
    heading: 325,
    avgSpeed: "12.0 kn",
    maxSpeed: "13.5 kn",
    draught: "8.5 m",
    destination: "PORT HUENEME CA",
    eta: "02 Sep 16:00",
    corridorSummary: "22.50 km from origin. Western channel general cargo passage.",
    whyRanked: [
      "Distant transit (22.50 km) along western channel boundary.",
      "Dry general cargo with zero liquid oil spill likelihood."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 8, max: 30, detail: "22.50 km distance" },
      temporalCorrelation: { score: 7, max: 20, detail: "Early transit" },
      trajectoryAlignment: { score: 5, max: 20, detail: "Outer channel alignment" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Normal navigation" },
      vesselRiskProfile: { score: 1, max: 10, detail: "General dry cargo" },
      telemetryContinuity: { score: 1, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "02:00 AM", speed: 12.0 },
      { time: "04:00 AM", speed: 12.2 }
    ],
    historicalTrack: [
      [33.15, -118.70],
      [33.420, -118.420],
      [33.70, -118.65]
    ]
  },
  {
    rank: 10,
    name: "ISLAND TRADER",
    mmsi: "354112000",
    imo: "IMO9348123",
    callSign: "3FIT1",
    flag: "Panama",
    cargo: "Feeder Containers",
    vesselClass: "Feeder Container",
    distance: "28.60 km",
    distanceVal: 28.60,
    closestTime: "02 Sep 2026 12:45",
    alignment: "20%",
    alignmentVal: 20,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 18,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 33.350,
    lon: -118.500,
    heading: 140,
    avgSpeed: "15.0 kn",
    maxSpeed: "16.5 kn",
    draught: "7.8 m",
    destination: "ENSENADA MEXICO",
    eta: "03 Sep 02:00",
    corridorSummary: "28.60 km from origin. Southbound feeder transit far outside spill influence zone.",
    whyRanked: [
      "Over 28 km distant from suspected slick origin.",
      "Classified as low correlation baseline vessel."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 6, max: 30, detail: "28.60 km from origin" },
      temporalCorrelation: { score: 5, max: 20, detail: "Out of temporal sync" },
      trajectoryAlignment: { score: 4, max: 20, detail: "Opposite course vector" },
      kinematicAnomaly: { score: 1, max: 15, detail: "Normal navigation" },
      vesselRiskProfile: { score: 1, max: 10, detail: "Small feeder vessel" },
      telemetryContinuity: { score: 1, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "11:00 AM", speed: 15.2 },
      { time: "01:00 PM", speed: 14.9 }
    ],
    historicalTrack: [
      [33.60, -118.30],
      [33.350, -118.500],
      [33.10, -118.20]
    ]
  }
];

// --- SCENARIO 3: CHESAPEAKE BAY APPROACHES / VIRGINIA CAPES (AT-CPB-2026-015) ---
export const chesapeakeBayVessels = [
  {
    rank: 1,
    name: "MT CHESAPEAKE TRADER",
    mmsi: "367549210",
    imo: "IMO9518420",
    callSign: "WDC7549",
    flag: "USA",
    cargo: "Crude Oil (Heavy Sour / Eagle Ford Crude)",
    vesselClass: "Suezmax Crude Tanker",
    distance: "1.48 km",
    distanceVal: 1.48,
    closestTime: "18 Aug 2026 04:15",
    alignment: "100%",
    alignmentVal: 100,
    anomalies: "4 Flagged",
    anomalyCount: 4,
    score: 95,
    riskLevel: "CRITICAL",
    riskClass: "critical",
    lat: 36.858,
    lon: -75.668,
    heading: 295,
    avgSpeed: "11.2 kn",
    maxSpeed: "15.1 kn",
    draught: "15.2 m",
    destination: "HAMPTON ROADS ANCHORAGE",
    eta: "18 Aug 12:00",
    corridorSummary: "1.48 km from suspected origin (threshold ≤5 km). Speed reduction to 3.5 kn with unnotified heading alteration near lightering zone.",
    whyRanked: [
      "Closest Point of Approach (CPA) was 1.48 km from estimated discharge point in Virginia Capes approach fairway.",
      "Transited origin zone at 04:15 UTC, directly matching backward Lagrangian leeway drift timeline.",
      "100% path overlap with Mid-Atlantic coastal current retrograde drift corridor.",
      "Detected 4 anomalies including an unexplained speed drop from 15.1 kn to 3.5 kn lasting 4.0 hours without declaring emergency.",
      "158,000 DWT Suezmax Crude Tanker laden with heavy crude oil.",
      "Verified Class-A AIS transmission confirmed physical position across 32 telemetry pings."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 30, max: 30, detail: "1.48 km from suspected origin (threshold ≤5 km)" },
      temporalCorrelation: { score: 18, max: 20, detail: "Closest approach within 1.5 hrs of estimated event" },
      trajectoryAlignment: { score: 20, max: 20, detail: "100% overlap with backward drift trajectory" },
      kinematicAnomaly: { score: 14, max: 15, detail: "4 flagged events (PROXIMITY ENTRY, SPEED DROP, COURSE VARIATION, AIS GAP)" },
      vesselRiskProfile: { score: 9, max: 10, detail: "High-risk crude oil tanker (158,000 DWT, fully laden)" },
      telemetryContinuity: { score: 4, max: 5, detail: "High reporting frequency with verified coastal radar lock" }
    },
    flaggedEvents: [
      { time: "18 Aug 01:00 UTC", type: "CRUISING", desc: "Maintained steady 15.0 kn heading 355° along Atlantic shipping corridor" },
      { time: "18 Aug 03:30 UTC", type: "CORRIDOR_ENTRY", desc: "Entered 5 km origin search boundary zone" },
      { time: "18 Aug 04:15 UTC", type: "CPA_ORIGIN", desc: "Closest Point of Approach: 1.48 km from slick origin" },
      { time: "18 Aug 04:45 - 08:45 UTC", type: "ANOMALOUS_SPEED_DROP", desc: "Speed dropped sharply to 3.5 kn with zig-zag maneuvering (drifting without USCG notification)" },
      { time: "18 Aug 09:30 UTC", type: "RESUMED_TRANSIT", desc: "Re-accelerated to 12.4 kn entering Thimble Shoal Channel toward Norfolk" }
    ],
    speedProfile: [
      { time: "01:00 AM", speed: 15.1 },
      { time: "03:00 AM", speed: 14.8 },
      { time: "05:00 AM", speed: 4.2 },
      { time: "07:00 AM", speed: 3.5 },
      { time: "09:00 AM", speed: 9.8 },
      { time: "11:00 AM", speed: 12.4 }
    ],
    historicalTrack: [
      [35.40, -74.90],
      [35.85, -75.15],
      [36.30, -75.38],
      [36.65, -75.55],
      [36.858, -75.668],
      [36.95, -75.95],
      [36.98, -76.25]
    ]
  },
  {
    rank: 2,
    name: "NORFOLK EXPRESS",
    mmsi: "211452000",
    imo: "IMO9682144",
    callSign: "DINF",
    flag: "Germany",
    cargo: "Container Cargo (9,200 TEU)",
    vesselClass: "Container Ship",
    distance: "2.85 km",
    distanceVal: 2.85,
    closestTime: "18 Aug 2026 06:20",
    alignment: "95%",
    alignmentVal: 95,
    anomalies: "1 Flagged",
    anomalyCount: 1,
    score: 84,
    riskLevel: "CRITICAL",
    riskClass: "critical",
    lat: 36.872,
    lon: -75.650,
    heading: 290,
    avgSpeed: "18.8 kn",
    maxSpeed: "20.4 kn",
    draught: "13.4 m",
    destination: "NORFOLK INTERNATIONAL TERMINAL",
    eta: "18 Aug 10:00",
    corridorSummary: "2.85 km from origin. High-speed container transit entering Cape Henry traffic separation scheme.",
    whyRanked: [
      "Passed within 2.85 km of estimated discharge point during the active window.",
      "High speed container transit (18.8 kn) intersecting the drift corridor.",
      "Logged minor course alteration entering Thimble Shoal fairway."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 28, max: 30, detail: "2.85 km from estimated origin" },
      temporalCorrelation: { score: 17, max: 20, detail: "Within 2.0 hrs of estimated discharge" },
      trajectoryAlignment: { score: 18, max: 20, detail: "95% trajectory convergence" },
      kinematicAnomaly: { score: 8, max: 15, detail: "1 course deviation flagged" },
      vesselRiskProfile: { score: 8, max: 10, detail: "Large container ship with heavy bunker capacity" },
      telemetryContinuity: { score: 5, max: 5, detail: "Full Class-A telemetry" }
    },
    flaggedEvents: [
      { time: "18 Aug 06:20 UTC", type: "CORRIDOR_TRANSIT", desc: "Transited 2.85 km from origin at 18.8 kn" }
    ],
    speedProfile: [
      { time: "02:00 AM", speed: 20.2 },
      { time: "06:00 AM", speed: 18.8 },
      { time: "10:00 AM", speed: 14.5 }
    ],
    historicalTrack: [
      [35.60, -74.70],
      [36.10, -75.10],
      [36.55, -75.45],
      [36.872, -75.650],
      [37.00, -76.10]
    ]
  },
  {
    rank: 3,
    name: "ATLANTIC ENDEAVOUR",
    mmsi: "538006120",
    imo: "IMO9599201",
    callSign: "V7AE3",
    flag: "Marshall Islands",
    cargo: "Chemicals & Clean Products",
    vesselClass: "Chemical Tanker",
    distance: "3.75 km",
    distanceVal: 3.75,
    closestTime: "18 Aug 2026 03:10",
    alignment: "80%",
    alignmentVal: 80,
    anomalies: "1 Flagged",
    anomalyCount: 1,
    score: 78,
    riskLevel: "HIGH",
    riskClass: "high",
    lat: 36.830,
    lon: -75.710,
    heading: 305,
    avgSpeed: "13.2 kn",
    maxSpeed: "14.5 kn",
    draught: "11.0 m",
    destination: "BALTIMORE MD",
    eta: "19 Aug 02:00",
    corridorSummary: "3.75 km from origin. Chemical tanker inbound to upper Chesapeake Bay.",
    whyRanked: [
      "Passed within 3.75 km of suspected origin during early discharge window.",
      "Chemical carrier with liquid cargo certification."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 26, max: 30, detail: "3.75 km from origin" },
      temporalCorrelation: { score: 16, max: 20, detail: "Within 1.2 hrs of estimated discharge" },
      trajectoryAlignment: { score: 16, max: 20, detail: "80% alignment with drift corridor" },
      kinematicAnomaly: { score: 7, max: 15, detail: "1 minor speed fluctuation" },
      vesselRiskProfile: { score: 8, max: 10, detail: "Chemical/liquid cargo classification" },
      telemetryContinuity: { score: 5, max: 5, detail: "Robust AIS continuity" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "01:00 AM", speed: 14.1 },
      { time: "04:00 AM", speed: 13.0 },
      { time: "07:00 AM", speed: 13.4 }
    ],
    historicalTrack: [
      [35.80, -75.20],
      [36.30, -75.48],
      [36.830, -75.710],
      [37.20, -76.05]
    ]
  },
  {
    rank: 4,
    name: "CAPE HENRY VOYAGER",
    mmsi: "368412000",
    imo: "IMO9456201",
    callSign: "WCH4120",
    flag: "USA",
    cargo: "Coal / Metallurgical Coke",
    vesselClass: "Capesize Bulk Carrier",
    distance: "4.65 km",
    distanceVal: 4.65,
    closestTime: "18 Aug 2026 07:45",
    alignment: "75%",
    alignmentVal: 75,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 66,
    riskLevel: "HIGH",
    riskClass: "high",
    lat: 36.885,
    lon: -75.640,
    heading: 110,
    avgSpeed: "12.6 kn",
    maxSpeed: "13.8 kn",
    draught: "14.8 m",
    destination: "ROTTERDAM NETHERLANDS",
    eta: "28 Aug 18:00",
    corridorSummary: "4.65 km from origin. Outbound laden coal carrier heading across North Atlantic.",
    whyRanked: [
      "Outbound bulk carrier transiting 4.65 km from suspected origin.",
      "Heavy draft vessel operating in deepwater channel."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 24, max: 30, detail: "4.65 km from origin" },
      temporalCorrelation: { score: 14, max: 20, detail: "Within 3.5 hrs of estimated discharge" },
      trajectoryAlignment: { score: 14, max: 20, detail: "75% trajectory convergence" },
      kinematicAnomaly: { score: 3, max: 15, detail: "Normal navigation" },
      vesselRiskProfile: { score: 6, max: 10, detail: "Capesize bulk carrier / bunker fuel only" },
      telemetryContinuity: { score: 5, max: 5, detail: "Full telemetry" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "05:00 AM", speed: 12.2 },
      { time: "09:00 AM", speed: 13.0 }
    ],
    historicalTrack: [
      [36.98, -76.20],
      [36.92, -75.85],
      [36.885, -75.640],
      [36.75, -75.10]
    ]
  },
  {
    rank: 5,
    name: "HAMPTON ROADS STAR",
    mmsi: "636017840",
    imo: "IMO9388102",
    callSign: "A8HR4",
    flag: "Liberia",
    cargo: "Container Cargo (5,000 TEU)",
    vesselClass: "Container Ship",
    distance: "5.50 km",
    distanceVal: 5.50,
    closestTime: "18 Aug 2026 02:40",
    alignment: "65%",
    alignmentVal: 65,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 58,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 36.810,
    lon: -75.720,
    heading: 330,
    avgSpeed: "16.5 kn",
    maxSpeed: "18.0 kn",
    draught: "11.5 m",
    destination: "PHILADELPHIA PA",
    eta: "19 Aug 08:00",
    corridorSummary: "5.50 km from origin. Northbound coastal container passage.",
    whyRanked: [
      "Moderate distance (5.50 km) from estimated origin corridor.",
      "Steady northward container passage."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 20, max: 30, detail: "5.50 km from origin" },
      temporalCorrelation: { score: 14, max: 20, detail: "Within 2.0 hrs of peak window" },
      trajectoryAlignment: { score: 13, max: 20, detail: "65% trajectory alignment" },
      kinematicAnomaly: { score: 3, max: 15, detail: "No anomalies flagged" },
      vesselRiskProfile: { score: 5, max: 10, detail: "General container carrier" },
      telemetryContinuity: { score: 3, max: 5, detail: "Standard Class-A telemetry" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "01:00 AM", speed: 16.8 },
      { time: "05:00 AM", speed: 16.2 }
    ],
    historicalTrack: [
      [36.10, -75.35],
      [36.45, -75.55],
      [36.810, -75.720],
      [37.20, -75.60]
    ]
  },
  {
    rank: 6,
    name: "VIRGINIA CLIPPER",
    mmsi: "352002810",
    imo: "IMO9401820",
    callSign: "3FVC2",
    flag: "Panama",
    cargo: "LNG (Liquefied Natural Gas)",
    vesselClass: "LNG Carrier",
    distance: "6.80 km",
    distanceVal: 6.80,
    closestTime: "18 Aug 2026 08:50",
    alignment: "55%",
    alignmentVal: 55,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 46,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 36.905,
    lon: -75.610,
    heading: 105,
    avgSpeed: "15.5 kn",
    maxSpeed: "17.0 kn",
    draught: "11.8 m",
    destination: "COVE POINT LNG TERMINAL",
    eta: "18 Aug 18:00",
    corridorSummary: "6.80 km from origin. Outbound cryogenic gas carrier.",
    whyRanked: [
      "Beyond 5 km core search radius (6.80 km).",
      "LNG carrier carrying non-persistent cryogenic gas."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 18, max: 30, detail: "6.80 km distance from origin" },
      temporalCorrelation: { score: 11, max: 20, detail: "Late arrival relative to discharge window" },
      trajectoryAlignment: { score: 10, max: 20, detail: "55% trajectory correlation" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Standard steady navigation" },
      vesselRiskProfile: { score: 3, max: 10, detail: "LNG cryogenic gas cargo" },
      telemetryContinuity: { score: 2, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "07:00 AM", speed: 15.8 },
      { time: "11:00 AM", speed: 15.3 }
    ],
    historicalTrack: [
      [37.10, -76.00],
      [36.98, -75.80],
      [36.905, -75.610],
      [36.80, -75.10]
    ]
  },
  {
    rank: 7,
    name: "ATLANTIC PILOT",
    mmsi: "367891230",
    imo: "IMO9745120",
    callSign: "WDP7891",
    flag: "USA",
    cargo: "Harbor & Coastal Escort",
    vesselClass: "Escort Tug",
    distance: "11.20 km",
    distanceVal: 11.20,
    closestTime: "18 Aug 2026 05:30",
    alignment: "50%",
    alignmentVal: 50,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 40,
    riskLevel: "MEDIUM",
    riskClass: "medium",
    lat: 36.940,
    lon: -75.780,
    heading: 260,
    avgSpeed: "9.8 kn",
    maxSpeed: "11.5 kn",
    draught: "5.2 m",
    destination: "CAPE HENRY PILOT STATION",
    eta: "18 Aug 07:00",
    corridorSummary: "11.20 km from origin. Pilot escort vessel operating near Cape Henry station.",
    whyRanked: [
      "Operating 11.2 km northwest near pilot boarding area.",
      "Small harbor escort craft with minimal fuel."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 14, max: 30, detail: "11.20 km from origin" },
      temporalCorrelation: { score: 11, max: 20, detail: "Within operational day window" },
      trajectoryAlignment: { score: 10, max: 20, detail: "Pilot station transit" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Normal transit speed" },
      vesselRiskProfile: { score: 2, max: 10, detail: "Pilot/escort craft" },
      telemetryContinuity: { score: 1, max: 5, detail: "Class-A AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "04:00 AM", speed: 10.0 },
      { time: "07:00 AM", speed: 9.5 }
    ],
    historicalTrack: [
      [36.96, -75.92],
      [36.940, -75.780],
      [36.92, -75.70]
    ]
  },
  {
    rank: 8,
    name: "DELAWARE TRADER",
    mmsi: "311000920",
    imo: "IMO9534120",
    callSign: "C6DT9",
    flag: "Bahamas",
    cargo: "Clean Petroleum Distillates",
    vesselClass: "Product Tanker",
    distance: "15.40 km",
    distanceVal: 15.40,
    closestTime: "18 Aug 2026 10:15",
    alignment: "40%",
    alignmentVal: 40,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 34,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 36.750,
    lon: -75.520,
    heading: 180,
    avgSpeed: "12.0 kn",
    maxSpeed: "13.5 kn",
    draught: "9.8 m",
    destination: "CHARLESTON SC",
    eta: "19 Aug 16:00",
    corridorSummary: "15.40 km from origin. Southbound coastal product tanker transit.",
    whyRanked: [
      "Transited 15.40 km offshore on southward passage.",
      "Low spatial correlation to discharge epicenter."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 11, max: 30, detail: "15.40 km from origin" },
      temporalCorrelation: { score: 9, max: 20, detail: "Late arrival" },
      trajectoryAlignment: { score: 8, max: 20, detail: "Southbound fairway alignment" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Standard navigation" },
      vesselRiskProfile: { score: 3, max: 10, detail: "Product tanker" },
      telemetryContinuity: { score: 1, max: 5, detail: "Class-A AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "08:00 AM", speed: 12.5 },
      { time: "11:00 AM", speed: 12.0 }
    ],
    historicalTrack: [
      [37.10, -75.35],
      [36.750, -75.520],
      [36.30, -75.40]
    ]
  },
  {
    rank: 9,
    name: "COASTAL SENTINEL",
    mmsi: "372881000",
    imo: "IMO9628410",
    callSign: "3FCS8",
    flag: "Panama",
    cargo: "Steel & Machinery",
    vesselClass: "General Cargo",
    distance: "21.80 km",
    distanceVal: 21.80,
    closestTime: "18 Aug 2026 01:30",
    alignment: "30%",
    alignmentVal: 30,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 22,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 36.700,
    lon: -75.800,
    heading: 350,
    avgSpeed: "11.5 kn",
    maxSpeed: "12.8 kn",
    draught: "7.9 m",
    destination: "BALTIMORE MD",
    eta: "18 Aug 20:00",
    corridorSummary: "21.80 km from origin. Nearshore general cargo route.",
    whyRanked: [
      "Distant nearshore passage (21.80 km).",
      "Dry general cargo classification."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 7, max: 30, detail: "21.80 km distance" },
      temporalCorrelation: { score: 6, max: 20, detail: "Early transit" },
      trajectoryAlignment: { score: 5, max: 20, detail: "Nearshore track" },
      kinematicAnomaly: { score: 2, max: 15, detail: "Normal navigation" },
      vesselRiskProfile: { score: 1, max: 10, detail: "General dry cargo" },
      telemetryContinuity: { score: 1, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "00:00 AM", speed: 11.5 },
      { time: "03:00 AM", speed: 11.8 }
    ],
    historicalTrack: [
      [36.30, -75.75],
      [36.700, -75.800],
      [37.05, -75.85]
    ]
  },
  {
    rank: 10,
    name: "BAY PIONEER",
    mmsi: "354221000",
    imo: "IMO9329100",
    callSign: "3FBP2",
    flag: "Panama",
    cargo: "Feeder Containers",
    vesselClass: "Feeder Container",
    distance: "27.50 km",
    distanceVal: 27.50,
    closestTime: "18 Aug 2026 12:00",
    alignment: "20%",
    alignmentVal: 20,
    anomalies: "Normal",
    anomalyCount: 0,
    score: 16,
    riskLevel: "LOW",
    riskClass: "low",
    lat: 36.650,
    lon: -75.400,
    heading: 190,
    avgSpeed: "14.5 kn",
    maxSpeed: "16.0 kn",
    draught: "8.1 m",
    destination: "SAVANNAH GA",
    eta: "19 Aug 14:00",
    corridorSummary: "27.50 km from origin. Offshore Atlantic lane passage outside spill area.",
    whyRanked: [
      "Over 27 km distant from suspected origin.",
      "Classified as low baseline correlation vessel."
    ],
    algorithmicBreakdown: {
      spatialProximity: { score: 5, max: 30, detail: "27.50 km from origin" },
      temporalCorrelation: { score: 5, max: 20, detail: "Out of temporal sync" },
      trajectoryAlignment: { score: 4, max: 20, detail: "Offshore lane" },
      kinematicAnomaly: { score: 1, max: 15, detail: "Normal navigation" },
      vesselRiskProfile: { score: 1, max: 10, detail: "Small feeder vessel" },
      telemetryContinuity: { score: 0, max: 5, detail: "Standard AIS" }
    },
    flaggedEvents: [],
    speedProfile: [
      { time: "10:00 AM", speed: 14.8 },
      { time: "01:00 PM", speed: 14.4 }
    ],
    historicalTrack: [
      [37.00, -75.25],
      [36.650, -75.400],
      [36.20, -75.30]
    ]
  }
];

// Backward compatibility aliases for existing imports
export const mumbaiOffshoreVessels = santaBarbaraVessels;
export const bayOfBengalVessels = chesapeakeBayVessels;
'''

with open('src/data/vessels.js', 'w') as f:
    f.write(gom_part)
    f.write(socal_code)

print("Updated src/data/vessels.js successfully!")
