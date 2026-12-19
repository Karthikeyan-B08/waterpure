import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';

// Shown to a dealer until the admin approves. It switches automatically on approval.
export default function PendingScreen() {
  const { colors } = useTheme();
  const { profile, logout } = useAuth();
  const rejected = profile?.status === 'rejected';
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
      <Text style={{ color: colors.ink, fontSize: 22, fontWeight: '800' }}>
        {rejected ? 'Dealer request rejected' : 'Waiting for approval'}
      </Text>
      <Text style={{ color: colors.inkSoft, marginTop: 8, lineHeight: 22 }}>
        {rejected
          ? 'The admin did not approve this dealer account. Contact PureFlow support for help.'
          : 'Your dealer account is created. You can shop at wholesale prices as soon as the admin approves it. This screen updates by itself.'}
      </Text>
      <TouchableOpacity onPress={logout} style={{ marginTop: 24 }}>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}
