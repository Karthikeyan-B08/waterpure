import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { radius, space } from '../theme/colors';

const types = ['Installation', 'Filter change', 'Repair', 'Yearly service plan'];

export default function ServiceScreen() {
  const { colors } = useTheme();
  const { user, profile } = useAuth();
  const [type, setType] = useState(types[0]);
  const [date, setDate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'serviceRequests'), where('userId', '==', user.uid));
    return onSnapshot(q, (snap) => setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const book = async () => {
    if (!date || !address) { Alert.alert('Missing details', 'Enter a preferred date and your address.'); return; }
    try {
      await addDoc(collection(db, 'serviceRequests'), {
        userId: user.uid, userName: profile.name, userPhone: profile.phone || '',
        type, date, address, notes, status: 'Open', createdAt: serverTimestamp(),
      });
      setDate(''); setAddress(''); setNotes('');
      Alert.alert('Service booked', 'Our service desk will contact you soon.');
    } catch (e) { Alert.alert('Booking failed', e.message); }
  };

  const input = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }];

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.ink }]}>Book a service</Text>
      <View style={styles.chips}>
        {types.map((t) => (
          <TouchableOpacity key={t} onPress={() => setType(t)}
            style={[styles.chip, { backgroundColor: type === t ? colors.primary : colors.card, borderColor: colors.border }]}>
            <Text style={{ color: type === t ? '#FFF' : colors.ink, fontWeight: '600' }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput placeholder="Preferred date (e.g. 20 Dec 2026)" placeholderTextColor={colors.inkSoft} value={date} onChangeText={setDate} style={input} />
      <TextInput placeholder="Service address" placeholderTextColor={colors.inkSoft} value={address} onChangeText={setAddress} multiline style={input} />
      <TextInput placeholder="Notes (optional)" placeholderTextColor={colors.inkSoft} value={notes} onChangeText={setNotes} style={input} />
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.cta }]} onPress={book}>
        <Text style={{ color: colors.ctaText, fontWeight: '800' }}>Book service</Text>
      </TouchableOpacity>

      <Text style={[styles.sub, { color: colors.ink }]}>My service requests</Text>
      {requests.length === 0 && <Text style={{ color: colors.inkSoft }}>No bookings yet.</Text>}
      {requests.map((r) => (
        <View key={r.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={{ color: colors.ink, fontWeight: '700' }}>{r.type} · {r.date}</Text>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>{r.status}</Text>
        </View>
      ))}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50, paddingHorizontal: space.md },
  title: { fontSize: 26, fontWeight: '800', marginBottom: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: space.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.chip, borderWidth: 1, marginRight: space.sm, marginBottom: space.sm },
  input: { padding: 12, borderRadius: radius.button, borderWidth: 1, marginBottom: space.sm },
  button: { padding: 15, borderRadius: radius.button, alignItems: 'center' },
  sub: { fontSize: 18, fontWeight: '800', marginTop: space.lg, marginBottom: space.sm },
  card: { padding: space.md, borderRadius: radius.card, borderWidth: 1, marginBottom: space.sm },
});
