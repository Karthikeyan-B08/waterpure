import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { radius, space } from '../theme/colors';
import PaymentModal from '../components/PaymentModal';

export default function OrdersScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [payingOrder, setPayingOrder] = useState(null);

  useEffect(() => {
    // Only this user's orders. onSnapshot keeps the list live, e.g. when admin changes the status.
    const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const stop = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(list);
    });
    return stop;
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.ink }]}>My orders</Text>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        ListEmptyComponent={<Text style={{ color: colors.inkSoft, marginTop: 30 }}>No orders yet. Your orders will show here.</Text>}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.top}>
              <Text style={{ color: colors.ink, fontWeight: '800' }}>#{item.id.slice(0, 8)}</Text>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{item.status}</Text>
            </View>
            {item.items.map((i, idx) => (
              <Text key={idx} style={{ color: colors.inkSoft }}>{i.qty} x {i.name}</Text>
            ))}
            <Text style={{ color: colors.ink, fontWeight: '800', marginTop: 6 }}>₹{item.total.toLocaleString('en-IN')}</Text>
            <Text style={{ color: item.paymentStatus === 'Paid' ? colors.success : colors.inkSoft, fontSize: 12, fontWeight: '700' }}>
              Payment: {item.paymentStatus}
            </Text>
            {item.paymentStatus !== 'Paid' && item.status !== 'Cancelled' && (
              <TouchableOpacity
                onPress={() => setPayingOrder({ id: item.id, total: item.total })}
                style={{ backgroundColor: colors.cta, padding: 10, borderRadius: radius.button, alignItems: 'center', marginTop: space.sm }}>
                <Text style={{ color: colors.ctaText, fontWeight: '800' }}>Pay now</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
      <PaymentModal order={payingOrder} onClose={() => setPayingOrder(null)} onPaid={() => setPayingOrder(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50, paddingHorizontal: space.md },
  title: { fontSize: 26, fontWeight: '800', marginBottom: space.sm },
  card: { padding: space.md, borderRadius: radius.card, borderWidth: 1, marginBottom: space.sm },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
});
