import React, { useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  markerTitle?: string;
  markerDescription?: string;
  markerColor?: string;
  fitToMarkers?: boolean;
  markers?: Array<{
    latitude: number;
    longitude: number;
    title?: string;
    description?: string;
    color?: string;
  }>;
}

const LeafletMap: React.FC<LeafletMapProps> = ({
  latitude,
  longitude,
  zoom = 8,
  markerTitle,
  markerDescription,
  markerColor = '#FF0000',
  fitToMarkers = true,
  markers,
}) => {
  const webViewRef = useRef<WebView>(null);

  // HTML content with Leaflet.js
  const markerPayload =
    Array.isArray(markers) && markers.length > 0
      ? markers
      : [
          {
            latitude,
            longitude,
            title: markerTitle,
            description: markerDescription,
            color: markerColor,
          },
        ];

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body, html {
          margin: 0;
          padding: 0;
          height: 100%;
          width: 100%;
          overflow: hidden;
        }
        #map {
          height: 100%;
          width: 100%;
        }
        .custom-marker {
          background: ${markerColor};
          border: 2px solid white;
          border-radius: 50%;
          color: white;
          padding: 8px 12px;
          font-weight: bold;
          font-size: 14px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.3);
          white-space: nowrap;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        // Initialize map
        const map = L.map('map', {
          center: [${latitude}, ${longitude}],
          zoom: ${zoom},
          zoomControl: true,
        });

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        const markers = ${JSON.stringify(markerPayload)};
        const bounds = [];

        markers.forEach((item, index) => {
          if (typeof item.latitude !== 'number' || typeof item.longitude !== 'number') {
            return;
          }

          const circleMarker = L.circleMarker([item.latitude, item.longitude], {
            radius: 7,
            color: item.color || '${markerColor}',
            fillColor: item.color || '${markerColor}',
            fillOpacity: 0.85,
            weight: 1,
          }).addTo(map);

          const popupLines = [];
          if (item.title) popupLines.push('<b>' + item.title + '</b>');
          if (item.description) popupLines.push(item.description);
          if (popupLines.length > 0) {
            circleMarker.bindPopup(popupLines.join('<br>'));
            if (index === 0) {
              circleMarker.openPopup();
            }
          }

          bounds.push([item.latitude, item.longitude]);
        });

        const fitToMarkers = ${fitToMarkers ? 'true' : 'false'};

        if (fitToMarkers && bounds.length > 1) {
          map.fitBounds(bounds, { padding: [36, 36] });
        } else if (fitToMarkers && bounds.length === 1) {
          map.setView(bounds[0], ${zoom});
        }
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: html }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  webview: {
    flex: 1,
  },
});

export default LeafletMap;
