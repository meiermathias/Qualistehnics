import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { supabase } from '@/lib/supabase';

export default function ForgotPasswordScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);

    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <LinearGradient
      colors={isDark ? ['#0F0F1A', '#1A1A2E'] : ['#FFFFFF', '#F5F5F7']}
      style={styles.container}
    >
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.content}>
          <LinearGradient colors={gradients.orange} style={styles.logoCircle}>
            <Ionicons name={sent ? 'mail' : 'lock-open'} size={28} color="#FFF" />
          </LinearGradient>

          {sent ? (
            <>
              <Text style={[styles.title, { color: colors.text }]}>Email envoyé !</Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                Vérifie ta boîte mail ({email}). Clique sur le lien pour réinitialiser ton mot de passe.
              </Text>
              <Pressable onPress={() => router.replace('/(auth)/login')}>
                <LinearGradient colors={gradients.orange} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.button}>
                  <Text style={styles.buttonText}>Retour à la connexion</Text>
                </LinearGradient>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.text }]}>Mot de passe oublié</Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                Entre ton adresse email. Tu recevras un lien pour réinitialiser ton mot de passe.
              </Text>

              <View style={styles.form}>
                <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Ionicons name="mail-outline" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Email"
                    placeholderTextColor={colors.textSecondary}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                <Pressable onPress={handleReset} disabled={loading || !email.trim()}>
                  <LinearGradient
                    colors={gradients.orange}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.button, (!email.trim() || loading) && { opacity: 0.5 }]}
                  >
                    {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Envoyer le lien</Text>}
                  </LinearGradient>
                </Pressable>

                <Link href="/(auth)/login" asChild>
                  <Pressable style={styles.linkButton}>
                    <Text style={[styles.linkText, { color: colors.textSecondary }]}>
                      <Text style={{ color: colors.tint, fontWeight: '700' }}>Retour à la connexion</Text>
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing['3xl'] },
  logoCircle: { width: 64, height: 64, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing['2xl'] },
  title: { fontSize: fontSize['2xl'], fontWeight: '800', textAlign: 'center' },
  desc: { fontSize: fontSize.md, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22, marginBottom: spacing['2xl'] },
  form: { width: '100%', gap: spacing.md },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 56, borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.lg, gap: spacing.md },
  input: { flex: 1, fontSize: fontSize.md, height: '100%' },
  button: { height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  buttonText: { color: '#FFF', fontSize: fontSize.lg, fontWeight: '700' },
  linkButton: { alignItems: 'center', paddingVertical: spacing.lg },
  linkText: { fontSize: fontSize.sm },
});
