import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { sendTestNotification } from '../services/api';
import { radius, space } from '../theme/colors';

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, profile, logout } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');

  const save = async () => {
    try {
      await updateDoc(doc(db, 'users', user.uid), { name, phone });
      Alert.alert('Saved', 'Your profile is updated.');
    } catch (e) { Alert.alert('Could not save', e.message); }
  };

  const testNotifications = async () => {
    try {
      await sendTestNotification();
      Alert.alert('Test sent', 'The server is sending an email, an SMS and a push to you. They should arrive in a few seconds.');
    } catch (e) { Alert.alert('Could not send', e.message); }
  };

  const input = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.ink }]}>Profile</Text>
      <Text style={{ color: colors.inkSoft }}>{profile?.email}</Text>
      <Text style={{ color: profile?.role === 'Dealer' ? colors.copper : colors.primary, fontWeight: '800', marginBottom: space.md }}>
        {profile?.role} account
      </Text>
      <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.inkSoft} style={input} />
      <TextInput value={phone} onChangeText={setPhone} placeholder="Phone (10 digits)" placeholderTextColor={colors.inkSoft} keyboardType="phone-pad" style={input} />
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.cta }]} onPress={save}>
        <Text style={{ color: colors.ctaText, fontWeight: '800' }}>Save changes</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={testNotifications} style={{ marginTop: space.lg }}>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>Send me a test notification</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={toggleTheme} style={{ marginTop: space.md }}>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>Switch to {isDark ? 'light' : 'dark'} mode</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={logout} style={{ marginTop: space.md }}>
        <Text style={{ color: colors.danger, fontWeight: '700' }}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50, paddingHorizontal: space.md },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  input: { padding: 12, borderRadius: radius.button, borderWidth: 1, marginBottom: space.sm },
  button: { padding: 15, borderRadius: radius.button, alignItems: 'center' },
});