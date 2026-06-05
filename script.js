// Get geojson stream
const GEOJSON_URL =
  "https://script.google.com/macros/s/AKfycbwaKTk--r3ZhxQBQSvNwGzz3HZRIy2N2HYBb3DN8zhLpX6LTlCdUqfwEtnfSJBy2lt8/exec";

// Initialize the map with a default view (Boston)
const map = L.map("map").setView([42.3601, -71.0589], 13);

// Create a key map that renames columns to make them more manageable
const keyMap = {
  "Give the fountain a short identifying name (e.g. Perkins St & Jamaicaway, or Cassidy Playground)":
    "name",
  "Was the fountain in working order?": "status",
  "Any other description of the location or fountain that you'd like to include?":
    "desc",
  "Attach a photo (optional)": "photo",
  "Add your name if you'd like credit (optional)": "submitterName",
};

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
    console.log("GeoJSON data loaded:", data);

    // Create marker
    var waterIcon = new L.Icon({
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
        if (
          feature.properties[
            "Give the fountain a short identifying name (e.g. Perkins St & Jamaicaway, or Cassidy Playground)"
          ]
        ) {
          popup +=
            "<b>" +
            feature.properties[
              "Give the fountain a short identifying name (e.g. Perkins St & Jamaicaway, or Cassidy Playground)"
            ] +
            "</b><br>";
        }
        if (
          feature.properties[
            "Any other description of the location or fountain that you'd like to include?"
          ]
        ) {
          popup +=
            feature.properties[
              "Any other description of the location or fountain that you'd like to include?"
            ] + "<br>";
        }
        // if (feature.properties["Attach a photo (optional)"]) {
        //   popup += "<img src='" + feature.properties["Attach a photo (optional)"] + "' alt='fountain photo' width='200'><br>";
        //   }
        if (
          feature.properties["Add your name if you'd like credit (optional)"]
        ) {
          popup +=
            "<br><b>Submitted by: </b> " +
            feature.properties[
              "Add your name if you'd like credit (optional)"
            ] +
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
