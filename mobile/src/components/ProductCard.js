import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, space } from '../theme/colors';

export default function ProductCard({ product, isDealer, onOpen, onAdd }) {
  const { colors } = useTheme();
  const price = isDealer ? product.wholesalePrice : product.retailPrice;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TouchableOpacity onPress={onOpen}>
        <Image source={{ uri: product.image }} style={[styles.image, { backgroundColor: colors.background }]} />
        <View style={styles.body}>
          <Text style={[styles.name, { color: colors.ink }]} numberOfLines={2}>{product.name}</Text>
          <Text style={[styles.detail, { color: colors.inkSoft }]} numberOfLines={1}>{product.detail}</Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: isDealer ? colors.copper : colors.ink }]}>₹{price.toLocaleString('en-IN')}</Text>
            {isDealer && <Text style={[styles.strike, { color: colors.inkSoft }]}>₹{product.retailPrice.toLocaleString('en-IN')}</Text>}
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.cta }]} onPress={onAdd}>
        <Text style={[styles.buttonText, { color: colors.ctaText }]}>{isDealer ? 'Add 10 units' : 'Add to cart'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, margin: space.sm, borderRadius: radius.card, borderWidth: 1, overflow: 'hidden', paddingBottom: space.sm + 4 },
  image: { width: '100%', height: 140, resizeMode: 'contain' },
  body: { padding: space.sm + 4, paddingBottom: 0 },
  name: { fontSize: 14, fontWeight: '700', minHeight: 36 },
  detail: { fontSize: 12, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: space.sm },
  price: { fontSize: 17, fontWeight: '800' },
  strike: { fontSize: 12, marginLeft: 6, textDecorationLine: 'line-through' },
  button: { marginHorizontal: space.sm + 4, marginTop: space.sm, paddingVertical: 9, borderRadius: radius.button, alignItems: 'center' },
  buttonText: { fontWeight: '700', fontSize: 13 },
});
