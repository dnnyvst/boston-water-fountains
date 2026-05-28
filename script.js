// Get geojson stream
const GEOJSON_URL =
  "https://script.google.com/macros/s/AKfycbwaKTk--r3ZhxQBQSvNwGzz3HZRIy2N2HYBb3DN8zhLpX6LTlCdUqfwEtnfSJBy2lt8/exec";

// Create a key map that renames columns to make them more manageable
const KEY_MAP = {
  name: "Give the fountain a short identifying name (e.g. Perkins St & Jamaicaway, or Cassidy Playground)",
  status: "Was the fountain in working order?",
  // description:
  //   "Any other description of the location or fountain that you'd like to include?",
  photo: "Attach a photo (optional)",
  submitterName: "Add your name if you'd like credit (optional)",
};

/**
 * Converts a Google Drive share URL into a direct thumbnail image URL.
 * Extracts the file ID from Drive link and formats and returns a
 * usable image URL for embedding.
 *
 * Example input:
 *   https://drive.google.com/open?id=FILE_ID
 *
 * Example output:
 *   https://drive.google.com/thumbnail?id=FILE_ID&sz=w1000
 *
 * sz=w1000 → return a thumbnail scaled to ~1000px wide
 * slightly bigger image download, much better quality
 *
 * @param {string} url - Google Drive share link
 * @returns {string|null} Direct thumbnail image URL or null if invalid
 */
const convertGoogleDriveImageUrl = (url) => {
  if (!url) return null;

  const match = url.match(/[-\w]{25,}/);
  if (!match) return null;

  const fileId = match[0];
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
};

// Initialize the map with a default view (Boston)
const map = L.map("map").setView([42.3601, -71.0589], 13);

// Add ArcGIS world topo map tiles
L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
  {
    attribution:
      "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community",
  }
).addTo(map);

// Fetch GeoJSON data
fetch(GEOJSON_URL)
  .then((response) => response.json()) // Convert response to json
  .then((data) => {
    // Create marker
    const waterIcon = new L.Icon({
      iconUrl: "water_circle.png", // relative path to your PNG
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png", // optional shadow
      iconSize: [41, 41], // width, height of your icon
      iconAnchor: [12, 41], // point of the icon that corresponds to the marker's location
      popupAnchor: [1, -34], // point from which the popup opens relative to iconAnchor
      shadowSize: [41, 41], // size of the shadow
    });

    // Add GeoJSON layer to map
    const geoJsonLayer = L.geoJSON(data, {
      pointToLayer: (feature, latlng) => {
        // Pop-ups
        let popup = "";
        if (feature.properties[KEY_MAP.name]) {
          popup += "<b>" + feature.properties[KEY_MAP.name] + "</b><br>";
        }
        if (feature.properties[KEY_MAP.description]) {
          popup += feature.properties[KEY_MAP.description] + "<br>";
        }
        if (feature.properties[KEY_MAP.photo]) {
          const imgUrl = convertGoogleDriveImageUrl(
            feature.properties[KEY_MAP.photo]
          );

          if (imgUrl) {
            popup += `
              <a href="${imgUrl}" target="_blank">
                <img src="${imgUrl}" width="200" />
              </a><br>
            `;
          }
        }
        if (feature.properties[KEY_MAP.submitterName]) {
          popup +=
            "<br><b>Submitted by: </b> " +
            feature.properties[KEY_MAP.submitterName] +
            "<br>";
        }
        // Markers
        return L.marker(latlng, { icon: waterIcon }).bindPopup(popup);

        //L.marker(latlng, { icon: waterIcon })
        //  .bindPopup("<b>" + (feature.properties.name) + "</b>") // Display feature name in popup
      },
    }).addTo(map);

    // Fit map to bounds of all points
    if (geoJsonLayer.getBounds().isValid()) {
      map.fitBounds(geoJsonLayer.getBounds(), { padding: [50, 50] });
    }
  })
  .catch((err) => console.error("Error loading GeoJSON:", err)); // Handle errors
