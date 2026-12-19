import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { radius, space } from '../theme/colors';
import { registerForPushNotifications } from '../services/notificationService';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { login, signup } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [role, setRole] = useState('Customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    try {
      if (isSignup) {
        if (!name || !email || password.length < 6) { Alert.alert('Check your details', 'Enter name, email and a password of 6+ characters.'); return; }
        await signup(name, email.trim(), password, role, phone);
     } else {
  await login(email.trim(), password);

  // Register this device for push notifications
  const token = await registerForPushNotifications();

  if (token) {
    console.log('PureFlow FCM Token:', token);
  }
}
}catch (e) {
    Alert.alert('Could not continue', e.message);
  }
};
    

  const input = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.ink }];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.wrap}>
      <Text style={[styles.title, { color: colors.ink }]}>PureFlow</Text>
      <Text style={{ color: colors.inkSoft, marginBottom: space.lg }}>Water purifiers, parts and service</Text>

      {isSignup && (
        <>
          <View style={styles.roles}>
            {['Customer', 'Dealer'].map((r) => (
              <TouchableOpacity key={r} onPress={() => setRole(r)}
                style={[styles.role, { backgroundColor: role === r ? (r === 'Dealer' ? colors.copper : colors.primary) : colors.card, borderColor: colors.border }]}>
                <Text style={{ color: role === r ? '#FFF' : colors.ink, fontWeight: '700' }}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput placeholder="Full name" placeholderTextColor={colors.inkSoft} value={name} onChangeText={setName} style={input} />
          <TextInput placeholder="Phone number" placeholderTextColor={colors.inkSoft} value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={input} />
        </>
      )}
      <TextInput placeholder="Email" placeholderTextColor={colors.inkSoft} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={input} />
      <TextInput placeholder="Password" placeholderTextColor={colors.inkSoft} value={password} onChangeText={setPassword} secureTextEntry style={input} />

      <TouchableOpacity style={[styles.button, { backgroundColor: colors.cta }]} onPress={submit}>
        <Text style={{ color: colors.ctaText, fontWeight: '800' }}>{isSignup ? 'Create account' : 'Log in'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setIsSignup(!isSignup)} style={{ marginTop: space.md }}>
        <Text style={{ color: colors.primary, fontWeight: '700', textAlign: 'center' }}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Create an account'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', padding: space.lg },
  title: { fontSize: 34, fontWeight: '800' },
  roles: { flexDirection: 'row', marginBottom: space.md },
  role: { flex: 1, padding: 12, borderRadius: radius.button, borderWidth: 1, alignItems: 'center', marginRight: space.sm },
  input: { padding: 14, borderRadius: radius.button, borderWidth: 1, marginBottom: space.md },
  button: { padding: 15, borderRadius: radius.button, alignItems: 'center' },
});
