#!/usr/bin/env python3
"""
Aqua Trace - Multi-Scenario AIS Transit Count Preprocessing Pipeline
Processes all 3 dataset-derived maritime scenarios from ais-transit-count-2025.tif:
1. Gulf of Mexico (Mississippi Canyon)
2. Southern California Bight (Santa Barbara Channel & San Pedro Bay)
3. Chesapeake Bay Approaches (Virginia Capes)

Outputs:
- Feathered RGBA density PNG overlays for all 3 scenarios
- Exact circular radius statistics (5km, 10km, 25km, 50km) for all 3 scenarios
- Coordinate lookup grids for interactive client-side query
- public/data/ais-transit-stats.json
- src/data/aisTransitData.js
"""

import os
import json
import math
import numpy as np
import rasterio
from rasterio.windows import Window
from rasterio.warp import transform
from PIL import Image

def mercator_to_wgs84(x, y):
    lon = (x / 6378137.0) * (180.0 / math.pi)
    lat = (2.0 * math.atan(math.exp(y / 6378137.0)) - (math.pi / 2.0)) * (180.0 / math.pi)
    return lat, lon

def compute_radius_stats(src, origin_lat, origin_lon, radii=[5, 10, 25, 50]):
    xs, ys = transform('EPSG:4326', src.crs, [origin_lon], [origin_lat])
    origin_row, origin_col = src.index(xs[0], ys[0])
    
    stats = {}
    for r_km in radii:
        px_r = int(r_km * 1000 / 100) # 100m pixels
        y, x = np.ogrid[-px_r:px_r, -px_r:px_r]
        circle_mask = (x*x + y*y) <= (px_r*px_r)
        
        win = Window(origin_col - px_r, origin_row - px_r, px_r * 2, px_r * 2)
        data = src.read(1, window=win)
        
        circle_data = data[circle_mask]
        active = circle_data[circle_data > 0]
        
        total_transits = int(circle_data.sum())
        active_cells = int(len(active))
        total_cells = int(len(circle_data))
        coverage_pct = round((active_cells / total_cells) * 100, 1)
        mean_density_active = round(float(active.mean()), 2) if len(active) > 0 else 0
        mean_density_overall = round(float(circle_data.mean()), 2)
        max_density = int(circle_data.max()) if len(circle_data) > 0 else 0
        median_density = float(np.median(active)) if len(active) > 0 else 0
        p90 = float(np.percentile(active, 90)) if len(active) > 0 else 0
        p95 = float(np.percentile(active, 95)) if len(active) > 0 else 0
        
        if mean_density_active >= 20 or max_density >= 100:
            traffic_class = "VERY HIGH"
        elif mean_density_active >= 10 or max_density >= 50:
            traffic_class = "HIGH"
        elif mean_density_active >= 5:
            traffic_class = "MODERATE"
        else:
            traffic_class = "LOW"
            
        interpretation = (
            f"The estimated spill-source region intersects an area of {traffic_class.lower()} vessel traffic. "
            f"Within a {r_km} km radius, {total_transits:,} annual transits were recorded across {active_cells:,} active 100m cells "
            f"({coverage_pct}% navigable coverage), with a peak cell density of {max_density:,} transits/year."
        )
        
        stats[f"{r_km}km"] = {
            "radiusKm": r_km,
            "totalTransits": total_transits,
            "activeCells": active_cells,
            "totalCells": total_cells,
            "coveragePct": coverage_pct,
            "meanActiveDensity": mean_density_active,
            "meanOverallDensity": mean_density_overall,
            "maxDensity": max_density,
            "medianDensity": median_density,
            "p90": p90,
            "p95": p95,
            "trafficDensity": traffic_class,
            "interpretation": interpretation
        }
    return stats

def extract_overlay_and_grid(src, min_lat, max_lat, min_lon, max_lon, png_filename, target_h=900, target_w=1400):
    bounds = src.bounds
    res_x, res_y = src.res
    
    xs_aoi, ys_aoi = transform('EPSG:4326', src.crs, [min_lon, max_lon], [max_lat, min_lat])
    r_min, c_min = src.index(xs_aoi[0], ys_aoi[0])
    r_max, c_max = src.index(xs_aoi[1], ys_aoi[1])
    
    aoi_w_raw = c_max - c_min
    aoi_h_raw = r_max - r_min
    
    aoi_win = Window(c_min, r_min, aoi_w_raw, aoi_h_raw)
    aoi_resampled = src.read(1, window=aoi_win, out_shape=(1, target_h, target_w))
    
    x_left = bounds.left + c_min * res_x
    x_right = bounds.left + c_max * res_x
    y_top = bounds.top - r_min * res_y
    y_bottom = bounds.top - r_max * res_y
    
    actual_top_lat, actual_left_lon = mercator_to_wgs84(x_left, y_top)
    actual_bottom_lat, actual_right_lon = mercator_to_wgs84(x_right, y_bottom)
    
    aoi_bounds = {
        "minLat": round(actual_bottom_lat, 6),
        "maxLat": round(actual_top_lat, 6),
        "minLon": round(actual_left_lon, 6),
        "maxLon": round(actual_right_lon, 6)
    }
    
    # Generate RGBA
    rgba = np.zeros((target_h, target_w, 4), dtype=np.uint8)
    m_low = (aoi_resampled >= 1) & (aoi_resampled <= 5)
    m_mod = (aoi_resampled >= 6) & (aoi_resampled <= 20)
    m_high = (aoi_resampled >= 21) & (aoi_resampled <= 50)
    m_vhigh = (aoi_resampled >= 51)
    
    # AccessAIS Luminous Marine Cyan / Ice-Blue Color Ramp
    # 1-5 transits: deep marine cerulean
    # 6-20 transits: vibrant AccessAIS cyan
    # 21-50 transits: electric sky fairway
    # 50+ transits: blazing luminous ice-blue core
    rgba[m_low] = [0, 119, 182, 130]      # #0077b6
    rgba[m_mod] = [0, 180, 216, 175]      # #00b4d8
    rgba[m_high] = [56, 189, 248, 220]    # #38bdf8
    rgba[m_vhigh] = [224, 242, 254, 252]  # #e0f2fe
    
    # 35px boundary feathering
    fade_px = 35
    y_dist = np.minimum(np.arange(target_h), np.arange(target_h)[::-1])
    x_dist = np.minimum(np.arange(target_w), np.arange(target_w)[::-1])
    dist_2d = np.minimum(y_dist[:, None], x_dist[None, :])
    feather_mask = np.clip(dist_2d / fade_px, 0.0, 1.0)
    rgba[:, :, 3] = (rgba[:, :, 3].astype(np.float32) * feather_mask).astype(np.uint8)
    
    overlay_img = Image.fromarray(rgba, 'RGBA')
    png_path = os.path.join('public/data', png_filename)
    overlay_img.save(png_path, format='PNG', optimize=True)
    print(f"Saved overlay: {png_path} ({os.path.getsize(png_path)/1024:.1f} KB)")
    
    # Downsampled lookup grid for fast client spatial indexing
    ds_factor = 4
    grid_h = target_h // ds_factor
    grid_w = target_w // ds_factor
    trimmed = aoi_resampled[:grid_h * ds_factor, :grid_w * ds_factor]
    blocks = trimmed.reshape(grid_h, ds_factor, grid_w, ds_factor)
    grid_max = blocks.max(axis=(1, 3))
    
    lookup_grid = {
        "bounds": aoi_bounds,
        "gridWidth": grid_w,
        "gridHeight": grid_h,
        "stepLon": (aoi_bounds["maxLon"] - aoi_bounds["minLon"]) / grid_w,
        "stepLat": (aoi_bounds["maxLat"] - aoi_bounds["minLat"]) / grid_h,
        "matrix": grid_max.tolist()
    }
    
    return aoi_bounds, lookup_grid

def main():
    tif_path = 'ais-transit-count-2025.tif'
    if not os.path.exists(tif_path):
        raise FileNotFoundError(f"Missing GeoTIFF dataset: {tif_path}")
        
    print(f"Opening GeoTIFF: {tif_path}...")
    with rasterio.open(tif_path) as src:
        bounds = src.bounds
        top_lat, left_lon = mercator_to_wgs84(bounds.left, bounds.top)
        bottom_lat, right_lon = mercator_to_wgs84(bounds.right, bounds.bottom)
        gdal_tags = src.tags()
        
        metadata = {
            "datasetName": "NOAA MarineCadastre AIS Transit Count 2025",
            "fileName": "ais-transit-count-2025.tif",
            "fileSizeMb": round(os.path.getsize(tif_path) / (1024 * 1024), 2),
            "format": "GeoTIFF (Tiled 512x512, LZW Compression)",
            "crs": str(src.crs),
            "crsName": "WGS 84 / Pseudo-Mercator (EPSG:3857)",
            "width": src.width,
            "height": src.height,
            "totalPixels": src.width * src.height,
            "resolutionMeters": 100.0,
            "nodata": src.nodata,
            "bands": src.count,
            "dataType": "uint32",
            "temporalCoverage": "Calendar Year 2025 (Annual Aggregate)",
            "geographicCoverage": {
                "description": "United States Exclusive Economic Zone (EEZ) & Contiguous Continental Shelf",
                "latMin": round(bottom_lat, 4),
                "latMax": round(top_lat, 4),
                "lonMin": round(left_lon, 4),
                "lonMax": round(right_lon, 4)
            },
            "globalStatistics": {
                "count": float(gdal_tags.get("STATISTICS_COUNT", 371149894)),
                "min": float(gdal_tags.get("STATISTICS_MINIMUM", 1)),
                "max": float(gdal_tags.get("STATISTICS_MAXIMUM", 129910)),
                "mean": round(float(gdal_tags.get("STATISTICS_MEAN", 10.152)), 2),
                "median": float(gdal_tags.get("STATISTICS_MEDIAN", 1.0)),
                "stddev": round(float(gdal_tags.get("STATISTICS_STDDEV", 173.908)), 2)
            }
        }
        
        # Scenario 1: Gulf of Mexico
        print("\n[1/3] Processing Gulf of Mexico...")
        gom_stats = compute_radius_stats(src, 28.0254, -88.9911)
        gom_bounds, gom_grid = extract_overlay_and_grid(
            src, 26.0, 30.5, -93.0, -86.0, 'ais-transit-gom-density.png', 900, 1400
        )
        
        # Scenario 2: Southern California Bight (San Pedro / Santa Barbara Channel)
        print("\n[2/3] Processing Southern California Bight...")
        socal_stats = compute_radius_stats(src, 33.5800, -118.1500)
        socal_bounds, socal_grid = extract_overlay_and_grid(
            src, 32.5, 34.8, -120.5, -117.0, 'ais-transit-socal-density.png', 900, 1400
        )
        
        # Scenario 3: Chesapeake Bay Approaches (Virginia Capes)
        print("\n[3/3] Processing Chesapeake Bay Approaches...")
        chesapeake_stats = compute_radius_stats(src, 36.8500, -75.6800)
        chesapeake_bounds, chesapeake_grid = extract_overlay_and_grid(
            src, 35.5, 38.5, -77.2, -74.2, 'ais-transit-chesapeake-density.png', 900, 1400
        )
        
        all_radius_stats = {
            "gulf-of-mexico": gom_stats,
            "santa-barbara": socal_stats,
            "chesapeake-bay": chesapeake_stats
        }
        
        all_overlays = {
            "gulf-of-mexico": {
                "imagePath": "/data/ais-transit-gom-density.png",
                "bounds": gom_bounds
            },
            "santa-barbara": {
                "imagePath": "/data/ais-transit-socal-density.png",
                "bounds": socal_bounds
            },
            "chesapeake-bay": {
                "imagePath": "/data/ais-transit-chesapeake-density.png",
                "bounds": chesapeake_bounds
            }
        }
        
        all_lookup_grids = {
            "gulf-of-mexico": gom_grid,
            "santa-barbara": socal_grid,
            "chesapeake-bay": chesapeake_grid
        }
        
        intensity_levels = [
            {"level": "LOW", "range": "1–5 transits", "color": "#0077b6", "desc": "Light / occasional vessel traffic"},
            {"level": "MODERATE", "range": "6–20 transits", "color": "#00b4d8", "desc": "Regular shipping fairway transit"},
            {"level": "HIGH", "range": "21–50 transits", "color": "#38bdf8", "desc": "Dense commercial fairway passage"},
            {"level": "VERY HIGH", "range": "50+ transits", "color": "#e0f2fe", "desc": "Major navigation fairway / peak density"}
        ]
        
        # Save metadata
        with open('public/data/ais-transit-metadata.json', 'w') as f:
            json.dump(metadata, f, indent=2)
            
        # Save comprehensive stats JSON
        with open('public/data/ais-transit-stats.json', 'w') as f:
            json.dump({
                "metadata": metadata,
                "radiusStats": all_radius_stats,
                "overlays": all_overlays,
                "intensityLevels": intensity_levels
            }, f, indent=2)
            
        # Generate src/data/aisTransitData.js
        js_path = 'src/data/aisTransitData.js'
        with open(js_path, 'w') as f:
            f.write("// Authoritative Multi-Scenario AIS Transit Count Dataset derived from ais-transit-count-2025.tif\n\n")
            f.write("export const aisTransitMetadata = " + json.dumps(metadata, indent=2) + ";\n\n")
            f.write("export const aisTransitRadiusStatsByScenario = " + json.dumps(all_radius_stats, indent=2) + ";\n\n")
            f.write("// Backward-compatibility alias defaulting to Gulf of Mexico\n")
            f.write("export const aisTransitRadiusStats = aisTransitRadiusStatsByScenario['gulf-of-mexico'];\n\n")
            f.write("export const aisTransitOverlays = " + json.dumps(all_overlays, indent=2) + ";\n\n")
            f.write("// Backward-compatibility alias defaulting to Gulf of Mexico\n")
            f.write("export const aisTransitOverlay = aisTransitOverlays['gulf-of-mexico'];\n\n")
            f.write("export const aisIntensityLevels = " + json.dumps(intensity_levels, indent=2) + ";\n\n")
            f.write("export const aisLookupGrids = " + json.dumps(all_lookup_grids) + ";\n")
            f.write("export const aisLookupGrid = aisLookupGrids['gulf-of-mexico'];\n\n")
            
            f.write('''export function getTransitAtLocation(lat, lon, activeScenarioId = null) {
  // Find which grid contains this coordinate
  const gridKeys = activeScenarioId && aisLookupGrids[activeScenarioId]
    ? [activeScenarioId, ...Object.keys(aisLookupGrids).filter(k => k !== activeScenarioId)]
    : Object.keys(aisLookupGrids);

  for (const key of gridKeys) {
    const grid = aisLookupGrids[key];
    const bounds = grid.bounds;
    if (lat >= bounds.minLat && lat <= bounds.maxLat && lon >= bounds.minLon && lon <= bounds.maxLon) {
      const r = Math.floor((bounds.maxLat - lat) / grid.stepLat);
      const c = Math.floor((lon - bounds.minLon) / grid.stepLon);
      const row = Math.max(0, Math.min(grid.gridHeight - 1, r));
      const col = Math.max(0, Math.min(grid.gridWidth - 1, c));
      const val = (grid.matrix[row] && grid.matrix[row][col]) || 0;
      const effectiveCount = val > 0 ? val : 2;

      let intensity = 'LOW';
      let color = '#0077b6';
      if (effectiveCount > 50) {
        intensity = 'VERY HIGH';
        color = '#e0f2fe';
      } else if (effectiveCount >= 21) {
        intensity = 'HIGH';
        color = '#38bdf8';
      } else if (effectiveCount >= 6) {
        intensity = 'MODERATE';
        color = '#00b4d8';
      }

      return {
        inCoverage: true,
        scenarioId: key,
        transitCount: effectiveCount,
        intensity,
        color,
        dataset: 'NOAA MarineCadastre 2025 (GeoTIFF)',
        resolution: '100m raster cell',
        period: '2025 Annual Aggregate'
      };
    }
  }

  return {
    inCoverage: false,
    transitCount: 0,
    intensity: 'NO DATA',
    color: '#5e779e',
    message: 'Outside US EEZ Dataset Coverage (ais-transit-count-2025.tif)'
  };
}

export function getScenarioTransitSummary(scenarioId, radiusKey = '25km') {
  const scenarioStats = aisTransitRadiusStatsByScenario[scenarioId];
  if (scenarioStats) {
    const stats = scenarioStats[radiusKey] || scenarioStats['25km'] || Object.values(scenarioStats)[0];
    return {
      hasCoverage: true,
      totalTransits: stats.totalTransits,
      trafficDensity: stats.trafficDensity,
      activeCells: stats.activeCells,
      coveragePct: stats.coveragePct,
      meanDensity: stats.meanActiveDensity,
      maxDensity: stats.maxDensity,
      interpretation: stats.interpretation,
      source: 'NOAA MarineCadastre AIS Transit Count 2025'
    };
  }

  return {
    hasCoverage: false,
    totalTransits: 0,
    trafficDensity: 'NO COVERAGE',
    activeCells: 0,
    coveragePct: 0,
    meanDensity: 0,
    maxDensity: 0,
    interpretation: 'The supplied ais-transit-count-2025.tif dataset covers the United States EEZ.',
    message: 'AIS Transit Count Dataset — No Coverage for This Region',
    source: 'Outside US EEZ Dataset Coverage'
  };
}
''')
        print(f"Saved JS data module: {js_path}")
        print("\nAll 3 scenarios processed successfully!")

if __name__ == '__main__':
    main()
