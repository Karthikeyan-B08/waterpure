import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { radius, space } from '../theme/colors';
import products, { categories } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function HomeScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = useTheme();
  const { profile } = useAuth();
  const { addItem } = useCart();
  const isDealer = profile?.role === 'Dealer'; // price depends on the logged-in role

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const visible = products.filter((p) => {
    const okCategory = category === 'All' || p.category === category;
    return okCategory && p.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.ink }]}>PureFlow</Text>
          <Text style={{ color: isDealer ? colors.copper : colors.inkSoft, fontWeight: isDealer ? '700' : '400' }}>
            {isDealer ? 'Dealer wholesale prices' : 'Clean water, delivered and serviced'}
          </Text>
        </View>
        <TouchableOpacity onPress={toggleTheme}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>{isDark ? 'Light' : 'Dark'}</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Search purifiers, filters, pumps"
        placeholderTextColor={colors.inkSoft}
        value={search}
        onChangeText={setSearch}
        style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {categories.map((c) => (
          <TouchableOpacity key={c} onPress={() => setCategory(c)}
            style={[styles.chip, { backgroundColor: category === c ? colors.primary : colors.card, borderColor: colors.border }]}>
            <Text style={{ color: category === c ? '#FFFFFF' : colors.ink, fontWeight: '600' }}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isDealer={isDealer}
            onOpen={() => navigation.navigate('ProductDetail', { product: item })}
            onAdd={() => addItem(item, isDealer ? 10 : 1)}
          />
        )}
        ListEmptyComponent={<Text style={{ color: colors.inkSoft, textAlign: 'center', marginTop: 40 }}>No product matches. Try a shorter word.</Text>}
        contentContainerStyle={{ paddingHorizontal: space.sm, paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.md },
  title: { fontSize: 26, fontWeight: '800' },
  search: { margin: space.md, marginBottom: space.sm, padding: 12, borderRadius: radius.button, borderWidth: 1 },
  chips: { paddingHorizontal: space.md, flexGrow: 0, marginBottom: space.sm },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.chip, borderWidth: 1, marginRight: space.sm },
});
