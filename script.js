// Inisialisasi peta Leaflet
const map = L.map("map").setView([-6.200000, 106.816666], 12);

// Tambahkan peta dari OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors',
}).addTo(map);

// Tambahkan marker awal (Jakarta)
let marker = L.marker([-6.200000, 106.816666]).addTo(map)
  .bindPopup("Jakarta")
  .openPopup();

// --- Klik di peta untuk lihat koordinat ---
map.on("click", (e) => {
  const { lat, lng } = e.latlng;
  L.popup()
    .setLatLng(e.latlng)
    .setContent(`<b>Koordinat:</b> ${lat.toFixed(5)}, ${lng.toFixed(5)}`)
    .openOn(map);
});

// --- Fungsi Cari Lokasi ---
document.getElementById("searchBtn").addEventListener("click", () => {
  const location = document.getElementById("searchInput").value;
  if (!location) return alert("Masukkan nama lokasi!");

  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${location}`)
    .then(res => res.json())
    .then(data => {
      if (data.length === 0) {
        alert("Lokasi tidak ditemukan!");
        return;
      }
      const lat = data[0].lat;
      const lon = data[0].lon;

      map.setView([lat, lon], 14);
      if (marker) map.removeLayer(marker);
      marker = L.marker([lat, lon]).addTo(map)
        .bindPopup(`<b>${data[0].display_name}</b>`)
        .openPopup();
    });
});

// --- Fungsi Buat Rute ---
let routingControl;
document.getElementById("routeBtn").addEventListener("click", () => {
  const start = document.getElementById("startInput").value;
  const end = document.getElementById("endInput").value;

  if (!start || !end) {
    alert("Masukkan titik awal dan tujuan!");
    return;
  }

  Promise.all([
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${start}`).then(res => res.json()),
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${end}`).then(res => res.json())
  ]).then(([startData, endData]) => {
    if (!startData.length || !endData.length) {
      alert("Lokasi tidak ditemukan!");
      return;
    }

    const startCoords = [startData[0].lat, startData[0].lon];
    const endCoords = [endData[0].lat, endData[0].lon];

    if (routingControl) map.removeControl(routingControl);
    routingControl = L.Routing.control({
      waypoints: [
        L.latLng(startCoords[0], startCoords[1]),
        L.latLng(endCoords[0], endCoords[1])
      ],
      routeWhileDragging: true
    }).addTo(map);
  });
});
