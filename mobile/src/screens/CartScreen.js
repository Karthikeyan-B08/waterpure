import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { radius, space } from '../theme/colors';
import PaymentModal from '../components/PaymentModal';
import MapPickerModal from '../components/MapPickerModal';

export default function CartScreen({ navigation }) {
  const { colors } = useTheme();
  const { user, profile } = useAuth();
  const { items, changeQty, removeItem, clearCart } = useCart();
  const isDealer = profile?.role === 'Dealer';
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [payingOrder, setPayingOrder] = useState(null);
    const [mapOpen, setMapOpen] = useState(false);  // the order being paid right now
  const [location, setLocation] = useState(null); // { lat, lng } chosen on the map 
  const [paidOrder, setPaidOrder] = useState(null);     // set after a verified payment

  const unitPrice = (p) => (isDealer ? p.wholesalePrice : p.retailPrice);
  const total = items.reduce((sum, i) => sum + unitPrice(i.product) * i.qty, 0);

  const placeOrder = async () => {
    if (items.length === 0) return;
    if (!address.trim()) { Alert.alert('Add delivery address', 'Type the address where we should deliver.'); return; }
    setPlacing(true);
    try {
      // 1. Save the order first (paymentStatus Pending). The admin panel shows it live.
      const ref = await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        userName: profile.name,
        userPhone: profile.phone || '',
        role: profile.role,
        items: items.map((i) => ({ id: i.product.id, name: i.product.name, qty: i.qty, price: unitPrice(i.product) })),
        total,
        address,
        location,
        status: 'Placed',
        paymentStatus: 'Pending',
        createdAt: serverTimestamp(),
      });
      const order = { id: ref.id, total };
      clearCart();
      setAddress('');
            setLocation(null);
      // 2. Open Razorpay. The server marks the order Paid only after it checks the signature.
      setPayingOrder(order);
    } catch (e) {
      Alert.alert('Order failed', e.message);
    }
    setPlacing(false);
  };

  const closePayment = () => {
    if (payingOrder) {
      Alert.alert('Payment not completed', 'Your order is saved. You can pay later from the Orders tab.');
    }
    setPayingOrder(null);
  };

  // Success screen after a verified payment.
  if (paidOrder) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <View style={[styles.tick, { backgroundColor: colors.success }]}>
          <Text style={{ color: '#FFF', fontSize: 44, fontWeight: '800' }}>✓</Text>
        </View>
        <Text style={{ color: colors.ink, fontSize: 24, fontWeight: '800', marginTop: space.md }}>Payment successful</Text>
        <Text style={{ color: colors.inkSoft, marginTop: 6 }}>
          Order #{paidOrder.id.slice(0, 8)} · ₹{paidOrder.total.toLocaleString('en-IN')}
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.cta, marginTop: space.lg, paddingHorizontal: 32 }]}
          onPress={() => { setPaidOrder(null); navigation.navigate('Orders'); }}>
          <Text style={{ color: colors.ctaText, fontWeight: '800' }}>View my orders</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
           <Text style={[styles.title, { color: colors.ink }]}>Your cart</Text>
      <FlatList
        data={items}
        keyExtractor={(i) => i.product.id}
        ListEmptyComponent={<Text style={{ color: colors.inkSoft, marginTop: 30 }}>Your cart is empty. Add a product from Shop.</Text>}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.ink, fontWeight: '700' }}>{item.product.name}</Text>
              <Text style={{ color: colors.inkSoft }}>₹{unitPrice(item.product).toLocaleString('en-IN')} each</Text>
              <TouchableOpacity onPress={() => removeItem(item.product.id)}>
                <Text style={{ color: colors.danger, marginTop: 4 }}>Remove</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => changeQty(item.product.id, isDealer ? -5 : -1)} style={styles.qtyBtn}>
              <Text style={{ color: colors.ink, fontSize: 18 }}>−</Text>
            </TouchableOpacity>
            <Text style={{ color: colors.ink, fontWeight: '700', width: 30, textAlign: 'center' }}>{item.qty}</Text>
            <TouchableOpacity onPress={() => changeQty(item.product.id, isDealer ? 5 : 1)} style={styles.qtyBtn}>
              <Text style={{ color: colors.ink, fontSize: 18 }}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      />

            <TouchableOpacity
        onPress={() => setMapOpen(true)}
        style={{ borderWidth: 1, borderColor: colors.primary, padding: 12, borderRadius: radius.button, alignItems: 'center', marginBottom: space.sm }}>
        <Text style={{ color: colors.primary, fontWeight: '800' }}>📍 Pick delivery address on the map</Text>
      </TouchableOpacity>


      <TextInput
        placeholder="Delivery address"
        placeholderTextColor={colors.inkSoft}
        value={address}
        onChangeText={setAddress}
        multiline
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }]}
      />
      <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800', marginVertical: space.sm }}>
        Total ₹{total.toLocaleString('en-IN')}
      </Text>
      <TouchableOpacity disabled={placing || items.length === 0} onPress={placeOrder}
        style={[styles.button, { backgroundColor: colors.cta, opacity: items.length === 0 ? 0.5 : 1 }]}>
        <Text style={{ color: colors.ctaText, fontWeight: '800' }}>{placing ? 'Placing order...' : 'Pay and place order'}</Text>
      </TouchableOpacity>


      <MapPickerModal
        visible={mapOpen}
        onClose={() => setMapOpen(false)}
        onPick={(p) => { setAddress(p.address); setLocation({ lat: p.lat, lng: p.lng }); setMapOpen(false); }}
      />


      <PaymentModal
        order={payingOrder}
        onClose={closePayment}
        onPaid={(order) => { setPayingOrder(null); setPaidOrder(order); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50, paddingHorizontal: space.md, paddingBottom: space.md },
  title: { fontSize: 26, fontWeight: '800', marginBottom: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', padding: space.md, borderRadius: radius.card, borderWidth: 1, marginBottom: space.sm },
  qtyBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  input: { padding: 12, borderRadius: radius.button, borderWidth: 1, minHeight: 60 },
  button: { padding: 15, borderRadius: radius.button, alignItems: 'center' },
  tick: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center' },
});
