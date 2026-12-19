import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../theme/ThemeContext';
import { radius, space } from '../theme/colors';

const START = { lat: 13.0827, lng: 80.2707 }; // Chennai. The map opens here until the user searches or taps.
const HEADERS = { 'User-Agent': 'PureFlowStudentProject/1.0', 'Accept-Language': 'en' }; // Nominatim asks apps to identify themselves
const HINT = 'Tap the map to drop a pin';

// The map is a small web page (Leaflet + free OpenStreetMap tiles) shown inside a WebView.
// No API key and no credit card are needed.
const HTML = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css"/>
<style>html,body,#map{height:100%;margin:0}</style>

</head><body><div id="map"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"></script>
<script>
  var map = L.map('map').setView([${START.lat}, ${START.lng}], 14);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
  var marker = L.marker([${START.lat}, ${START.lng}], { draggable: true }).addTo(map);
  function send() {
    var p = marker.getLatLng();
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'pin', lat: p.lat, lng: p.lng }));
  }
  map.on('click', function (e) { marker.setLatLng(e.latlng); send(); });
  marker.on('dragend', send);
  function setPin(lat, lng) { marker.setLatLng([lat, lng]); map.setView([lat, lng], 17); send(); }
</script></body></html>`;

// Props: visible, onClose(), onPick({ address, lat, lng })

export default function MapPickerModal({ visible, onClose, onPick }) {
  const { colors } = useTheme();
  const webRef = useRef(null);
  const timer = useRef(null);
  const [query, setQuery] = useState('');
  const [pin, setPin] = useState(null);
  const [address, setAddress] = useState(HINT);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) { setPin(null); setAddress(HINT); setQuery(''); }
  }, [visible]);

  // Turns the pin position into a readable address (reverse geocoding), at most once per pin move.
  const lookupAddress = (lat, lng) => {
    clearTimeout(timer.current);

    timer.current = setTimeout(async () => {
      setBusy(true);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`, { headers: HEADERS });
        const data = await res.json();
        setAddress(data.display_name || `Pin at ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } catch (e) {
        setAddress(`Pin at ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
      setBusy(false);
    }, 800);
  };

  const onMessage = (event) => {
    const msg = JSON.parse(event.nativeEvent.data);
    if (msg.type === 'pin') {

      setPin({ lat: msg.lat, lng: msg.lng });
      lookupAddress(msg.lat, msg.lng);
    }
  };

  // Finds a place by name (geocoding) and moves the pin there.
  const search = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(query)}`, { headers: HEADERS });
      const results = await res.json();
      if (results.length === 0) {
        setAddress('No place found. Try a landmark or an area name.');
      } else {
        webRef.current.injectJavaScript(`setPin(${results[0].lat}, ${results[0].lon}); true;`);

      }
    } catch (e) {
      setAddress('Search failed. Check the internet.');
    }
    setBusy(false);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={styles.top}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            placeholder="Search area, street or landmark"

            placeholderTextColor={colors.inkSoft}
            returnKeyType="search"
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
          />
          <TouchableOpacity onPress={search} style={[styles.searchBtn, { backgroundColor: colors.primary }]}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Search</Text>
          </TouchableOpacity>
        </View>

        <WebView
          ref={webRef}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          onMessage={onMessage}
          source={{ html: HTML }}

          style={{ flex: 1 }}
        />

        <View style={[styles.bottom, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={{ color: colors.ink }} numberOfLines={3}>{busy ? 'Looking up address...' : address}</Text>
          <TouchableOpacity
            disabled={!pin}
            onPress={() => onPick({ address, lat: pin.lat, lng: pin.lng })}
            style={[styles.useBtn, { backgroundColor: colors.cta, opacity: pin ? 1 : 0.5 }]}>
            <Text style={{ color: colors.ctaText, fontWeight: '800' }}>Use this address</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={{ marginTop: space.sm, alignItems: 'center' }}>
            <Text style={{ color: colors.inkSoft, fontWeight: '700' }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

    </Modal>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', paddingTop: 50, paddingHorizontal: space.md, paddingBottom: space.sm },
  input: { flex: 1, padding: 10, borderRadius: radius.button, borderWidth: 1 },
  searchBtn: { marginLeft: space.sm, paddingHorizontal: 16, borderRadius: radius.button, justifyContent: 'center' },
  bottom: { padding: space.md, borderTopWidth: 1 },
  useBtn: { marginTop: space.sm, padding: 14, borderRadius: radius.button, alignItems: 'center' },
});