import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Modal, Dimensions, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { radius, space } from '../theme/colors';

const SCREEN_W = Dimensions.get('window').width;

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { colors } = useTheme();
  const { profile } = useAuth();
  const { addItem } = useCart();
  const isDealer = profile?.role === 'Dealer';
  const step = isDealer ? 5 : 1; // dealers order in bulk
  const [qty, setQty] = useState(isDealer ? 10 : 1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const price = isDealer ? product.wholesalePrice : product.retailPrice;

  return (
    <ScrollView style={{ backgroundColor: colors.background }}>
      <TouchableOpacity onPress={() => setZoomOpen(true)}>
        <Image source={{ uri: product.image }} style={[styles.image, { backgroundColor: colors.card }]} />
        <Text style={{ color: colors.inkSoft, textAlign: 'center', marginTop: 4 }}>Tap image to zoom</Text>
      </TouchableOpacity>

      <View style={{ padding: space.md }}>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>{product.category}</Text>
        <Text style={{ color: colors.ink, fontSize: 22, fontWeight: '800', marginTop: 4 }}>{product.name}</Text>
        <Text style={{ color: colors.inkSoft, marginTop: 4 }}>{product.detail}</Text>
        <Text style={{ color: isDealer ? colors.copper : colors.ink, fontSize: 26, fontWeight: '800', marginTop: space.md }}>
          ₹{price.toLocaleString('en-IN')}
        </Text>
        {isDealer && <Text style={{ color: colors.inkSoft }}>Retail price ₹{product.retailPrice.toLocaleString('en-IN')}</Text>}

        <View style={styles.qtyRow}>
          <TouchableOpacity style={[styles.qtyBtn, { borderColor: colors.border }]} onPress={() => setQty(Math.max(step, qty - step))}>
            <Text style={{ color: colors.ink, fontSize: 20 }}>−</Text>
          </TouchableOpacity>
          <Text style={{ color: colors.ink, fontSize: 18, fontWeight: '700', marginHorizontal: space.md }}>{qty}</Text>
          <TouchableOpacity style={[styles.qtyBtn, { borderColor: colors.border }]} onPress={() => setQty(qty + step)}>
            <Text style={{ color: colors.ink, fontSize: 20 }}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.add, { backgroundColor: colors.cta }]}
          onPress={() => { addItem(product, qty); navigation.goBack(); }}>
          <Text style={{ color: colors.ctaText, fontWeight: '800' }}>Add {qty} to cart</Text>
        </TouchableOpacity>
      </View>

      {/* Zoom: tap once to open, tap the picture to switch between 1x and 2x, drag to move around. */}
      <Modal visible={zoomOpen} animationType="fade" onRequestClose={() => setZoomOpen(false)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <ScrollView horizontal contentContainerStyle={{ alignItems: 'center' }}>
            <ScrollView contentContainerStyle={{ justifyContent: 'center', flexGrow: 1 }}>
              <TouchableOpacity activeOpacity={1} onPress={() => setZoomed(!zoomed)}>
                <Image source={{ uri: product.image }}
                  style={{ width: zoomed ? SCREEN_W * 2 : SCREEN_W, height: zoomed ? SCREEN_W * 2 : SCREEN_W, resizeMode: 'contain' }} />
              </TouchableOpacity>
            </ScrollView>
          </ScrollView>
          <TouchableOpacity onPress={() => { setZoomOpen(false); setZoomed(false); }} style={styles.close}>
            <Text style={{ color: '#FFF', fontWeight: '800' }}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 300, resizeMode: 'contain' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginVertical: space.md },
  qtyBtn: { width: 40, height: 40, borderWidth: 1, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
  add: { padding: 15, borderRadius: radius.button, alignItems: 'center' },
  close: { position: 'absolute', top: 50, right: 20, padding: 10, backgroundColor: '#00000099', borderRadius: 20 },
});
