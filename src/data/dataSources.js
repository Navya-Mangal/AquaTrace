// Data Sources, Provenance & Scientific Integrity metadata
export const dataSourcesData = {
  header: {
    title: "Data Sources, Provenance & Scientific Integrity",
    badge: "AUTHENTIC MARITIME REPOSITORIES",
    description: "Complete architectural transparency regarding live sensor feeds, benchmark synthetic scenarios, and governing physical models."
  },
  currentWorkspace: {
    label: "CURRENT WORKSPACE DATA TYPE:",
    title: "Benchmark Synthetic Demonstration Scenario (Gulf of Mexico)",
    badge: "DEMO_SYNTHETIC"
  },
  loadedProjectDataset: {
    id: "ais-transit-2025-geotiff",
    badge: "LOADED PROJECT DATASET • AUTHENTIC",
    title: "NOAA MarineCadastre AIS Transit Count 2025",
    fileName: "ais-transit-count-2025.tif",
    source: "NOAA Office for Coastal Management / BOEM MarineCadastre",
    format: "GeoTIFF (Tiled 512×512, LZW Compression)",
    crs: "EPSG:3857 (WGS 84 / Pseudo-Mercator)",
    resolution: "100.0 meters per pixel",
    dimensions: "360,676 × 56,286 px (~20.3 Billion pixels)",
    geographicCoverage: "United States Exclusive Economic Zone (EEZ) & Contiguous Continental Shelf (Lat 9.99°N–51.71°N, Lon -174.00°W–150.00°E)",
    temporalPeriod: "Calendar Year 2025 (Annual Aggregate Transit Count)",
    fileSize: "560.4 MB (534.46 MiB on disk)",
    status: "LOADED & ACTIVE",
    role: "Primary AIS Transit Count dataset for vessel traffic density analysis & fairway correlation",
    processingPipeline: "Preserved GeoTIFF metadata via Python Rasterio/GDAL. Extracted native window [27.45°N–28.85°N, -89.95°W–-88.35°W] into sub-pixel aligned RGBA overlay (592 KB) and high-density lookup grid for instantaneous browser spatial querying.",
    methodologyNote: "Aggregate raster pixel values represent annual vessel transit lines crossing each 100m cell. Used strictly for traffic density context and fairway mapping. Does NOT invent vessel names, MMSIs, or timestamps.",
    url: "https://marinecadastre.gov/ais"
  },
  repositories: [
    {
      id: "noaa-ais",
      badge: "AIS TELEMETRY",
      title: "NOAA MarineCadastre AccessAIS",
      description: "United States Coast Guard (USCG) nationwide Automatic Identification System (NAIS) records providing real-time and archived vessel positions, SOG, COG, and MMSI identifiers.",
      linkText: "marinecadastre.gov/ais",
      url: "https://marinecadastre.gov/ais",
      icon: "radio"
    },
    {
      id: "copernicus-sar",
      badge: "RADAR SENSORS",
      title: "Copernicus Sentinel-1 SAR",
      description: "European Space Agency (ESA) C-Band Synthetic Aperture Radar (SAR) operating in Interferometric Wide (IW) swath mode (5m × 20m spatial resolution), unaffected by cloud cover or nightfall.",
      linkText: "sentinels.copernicus.eu",
      url: "https://sentinels.copernicus.eu",
      icon: "radar"
    },
    {
      id: "noaa-gnome",
      badge: "DRIFT PHYSICS",
      title: "NOAA GNOME / Leeway Dynamics",
      description: "Deterministic Lagrangian trajectory equations formulated by NOAA Office of Response and Restoration (OR&R), combining wind leeway drift vectors (3.1%) with hydrodynamic ocean current vectors.",
      linkText: "response.restoration.noaa.gov",
      url: "https://response.restoration.noaa.gov",
      icon: "compass"
    },
    {
      id: "carto-basemap",
      badge: "BASEMAP CARTOGRAPHY",
      title: "CARTO Dark Matter (Authenticated)",
      description: "Ultra-clean high-contrast maritime cyber-forensics basemap tiles powered by CARTO raster tile API with authenticated API key, providing low-noise background for slick segmentation, leeway backtrack vectors, and AIS fairway density visualization.",
      linkText: "carto.com/basemaps",
      url: "https://carto.com/basemaps",
      icon: "map"
    }
  ],
  scientificLiterature: [
    {
      title: "IMO MARPOL 73/78 Annex I",
      citation: "International Convention for the Prevention of Pollution from Ships — Regulations for the Prevention of Pollution by Oil (Discharge standards 15 ppm limit outside special areas)."
    },
    {
      title: "Brekke & Solberg (2005)",
      citation: "Oil spill detection by satellite remote sensing. Remote Sensing of Environment, 95(1), 1-13. (Capillary wave damping radar backscatter principles)."
    },
    {
      title: "Allen & Plourde (1999)",
      citation: "Review of Leeway: Field Experiments and Values. US Coast Guard Research and Development Center Report CG-D-08-99."
    },
    {
      title: "NOAA Technical Memorandum NOS OR&R 40",
      citation: "General NOAA Operational Modeling Environment (GNOME) Technical Documentation."
    }
  ]
};
