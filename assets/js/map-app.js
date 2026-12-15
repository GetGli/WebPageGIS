import {
  createMap,
  addGeoJSON,
  clearMap,
  fitMap,
  getGeoJSON
} from "https://cdn.jsdelivr.net/gh/crootjs/lib@0.0.16/map.js";

const MAP_ID = "map";
const GEOJSON_URL = "./data/rute-cimahi-bandung.geojson";
const ROUTE_COLORS = [
  "#e11d48", "#2563eb", "#059669", "#d97706", "#7c3aed",
  "#db2777", "#0284c7", "#16a34a", "#ea580c", "#4f46e5"
];

const routeSelect = document.getElementById("route-choice");
const btnRandom = document.getElementById("btn-random");
const btnCenter = document.getElementById("btn-center");
const btnAll = document.getElementById("btn-all");
const infoName = document.getElementById("info-name");
const infoDistance = document.getElementById("info-distance");
const infoDuration = document.getElementById("info-duration");
const infoVertices = document.getElementById("info-vertices");
const infoFare = document.getElementById("info-fare");
const dataStatus = document.getElementById("data-status");

let routeCollection = null;
let showAllMode = false;

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

function calculateSimulatedFare(distanceMeters) {
  const distanceKm = distanceMeters / 1000;
  return Math.max(10000, Math.ceil((distanceKm * 2000) / 1000) * 1000);
}

function formatDuration(seconds) {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  if (totalMinutes < 60) return `${totalMinutes} menit`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours} jam ${minutes} menit`;
}

function getSelectedFeature() {
  if (!routeCollection?.features) return null;
  return routeCollection.features.find(
    (feature) => feature.properties.id === routeSelect.value
  ) || routeCollection.features[0];
}

function updateMetricsPanel(feature) {
  if (!feature) return;
  const { name, distance_m, duration_s } = feature.properties;
  const coordinates = feature.geometry?.coordinates || [];
  const distanceKm = (distance_m / 1000).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  infoName.textContent = name;
  infoDistance.textContent = `${distanceKm} km`;
  infoDuration.textContent = formatDuration(duration_s);
  infoVertices.textContent = `${coordinates.length.toLocaleString("id-ID")} titik`;
  infoFare.textContent = rupiahFormatter.format(calculateSimulatedFare(distance_m));
}

function renderSingleRoute(feature) {
  if (!feature) return;
  const collection = { type: "FeatureCollection", features: [feature] };

  clearMap(MAP_ID);
  addGeoJSON(MAP_ID, collection, {
    style: { stroke: "#ea580c", strokeWidth: 6 }
  });
  fitMap(MAP_ID, collection, 48);
  updateMetricsPanel(feature);
}

function renderAllRoutes() {
  if (!routeCollection) return;
  clearMap(MAP_ID);

  routeCollection.features.forEach((feature, index) => {
    addGeoJSON(MAP_ID, {
      type: "FeatureCollection",
      features: [feature]
    }, {
      style: {
        stroke: ROUTE_COLORS[index % ROUTE_COLORS.length],
        strokeWidth: 4
      }
    });
  });

  fitMap(MAP_ID, routeCollection, 48);
}

function populateDropdown(features) {
  routeSelect.innerHTML = "";
  features.forEach((feature) => {
    const option = document.createElement("option");
    option.value = feature.properties.id;
    option.textContent = feature.properties.name;
    routeSelect.appendChild(option);
  });
}

function initApp() {
  createMap(MAP_ID, {
    center: [107.565, -6.885],
    zoom: 12
  });

  getGeoJSON(GEOJSON_URL, (response) => {
    if (!response?.data?.features || !Array.isArray(response.data.features)) {
      dataStatus.textContent = "Gagal memuat data GeoJSON. Jalankan aplikasi melalui server HTTP.";
      return;
    }

    routeCollection = response.data;
    dataStatus.textContent = `Berhasil memuat ${routeCollection.features.length} rute perjalanan dari GeoJSON.`;
    populateDropdown(routeCollection.features);
    renderSingleRoute(getSelectedFeature());
  });

  routeSelect.addEventListener("change", () => {
    showAllMode = false;
    btnAll.textContent = "Lihat Semua 10 Rute";
    renderSingleRoute(getSelectedFeature());
  });

  btnRandom.addEventListener("click", () => {
    if (!routeCollection || routeCollection.features.length < 2) return;

    let nextFeature;
    do {
      const index = Math.floor(Math.random() * routeCollection.features.length);
      nextFeature = routeCollection.features[index];
    } while (nextFeature.properties.id === routeSelect.value);

    routeSelect.value = nextFeature.properties.id;
    showAllMode = false;
    btnAll.textContent = "Lihat Semua 10 Rute";
    renderSingleRoute(nextFeature);
  });

  btnCenter.addEventListener("click", () => {
    if (showAllMode && routeCollection) {
      fitMap(MAP_ID, routeCollection, 48);
      return;
    }

    const active = getSelectedFeature();
    if (active) {
      fitMap(MAP_ID, { type: "FeatureCollection", features: [active] }, 48);
    }
  });

  btnAll.addEventListener("click", () => {
    showAllMode = !showAllMode;
    if (showAllMode) {
      btnAll.textContent = "Kembali ke 1 Rute";
      renderAllRoutes();
    } else {
      btnAll.textContent = "Lihat Semua 10 Rute";
      renderSingleRoute(getSelectedFeature());
    }
  });
}

initApp();
