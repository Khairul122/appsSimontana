import React, { useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  markerTitle?: string;
  markerDescription?: string;
  markerColor?: string;
}

const LeafletMap: React.FC<LeafletMapProps> = ({
  latitude,
  longitude,
  markerTitle,
  markerDescription,
  markerColor = '#FF0000',
}) => {
  const webViewRef = useRef<WebView>(null);

  // HTML content with Leaflet.js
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
          zoom: 8,
          zoomControl: true,
        });

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        // Add marker
        const marker = L.marker([${latitude}, ${longitude}]).addTo(map);

        ${markerTitle ? `marker.bindPopup('<b>${markerTitle}</b>${markerDescription ? '<br>' + markerDescription : ''}').openPopup();` : ''}

        // Fit map to marker
        map.fitBounds([
          [${latitude - 0.5}, ${longitude - 0.5}],
          [${latitude + 0.5}, ${longitude + 0.5}]
        ], { padding: [50, 50] });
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
