import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, Alert, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system/next';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

export default function EditProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newAvatarUri, setNewAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [usernameError, setUsernameError] = useState('');

  const validateUsername = (value: string) => {
    if (value.length < 3) return 'Minimum 3 caractères';
    if (value.length > 20) return 'Maximum 20 caractères';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Lettres, chiffres et _ uniquement';
    return '';
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setUsernameError(validateUsername(value));
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('username, avatar_url')
        .eq('id', user.id)
        .single();
      if (data) {
        setUsername(data.username);
        setAvatarUrl(data.avatar_url);
      }
      setLoading(false);
    })();
  }, [user]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setNewAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!username.trim() || !user || validateUsername(username)) return;
    setSaving(true);

    let finalAvatarUrl = avatarUrl;

    // Upload new avatar if selected
    if (newAvatarUri) {
      try {
        const file = new File(newAvatarUri);
        const blob = await file.blob();
        const filePath = `${user.id}/avatar.jpg`;

        await supabase.storage.from('avatars').upload(filePath, blob, {
          contentType: 'image/jpeg',
          upsert: true,
        });

        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        finalAvatarUrl = urlData.publicUrl + `?t=${Date.now()}`;
      } catch (err) {
        console.error('Avatar upload error:', err);
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        username: username.trim(),
        avatar_url: finalAvatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    setSaving(false);
    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      Alert.alert('Profil mis à jour', 'Tes modifications ont été enregistrées.');
      router.back();
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Es-tu sûr ? Cette action est irréversible. Toutes tes données seront supprimées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase.functions.invoke('delete-account', {
                method: 'POST',
              });

              if (error) {
                Alert.alert('Erreur', 'Impossible de supprimer le compte. Réessaie plus tard.');
                return;
              }

              await supabase.auth.signOut();
              router.replace('/login');
            } catch {
              Alert.alert('Erreur', 'Une erreur est survenue. Réessaie plus tard.');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const displayAvatar = newAvatarUri || avatarUrl;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Modifier le profil</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.form}>
        {/* Avatar */}
        <Pressable style={styles.avatarSection} onPress={pickImage}>
          {displayAvatar ? (
            <Image source={{ uri: displayAvatar }} style={styles.avatarImage} />
          ) : (
            <LinearGradient colors={gradients.orange} style={styles.avatarPlaceholder}>
              <Text style={styles.avatarLetter}>{(username || '?')[0].toUpperCase()}</Text>
            </LinearGradient>
          )}
          <View style={[styles.editBadge, { backgroundColor: colors.tint }]}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        </Pressable>
        <Text style={[styles.avatarHint, { color: colors.textSecondary }]}>Tape pour changer la photo</Text>

        {/* Username */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>Nom d'utilisateur</Text>
        <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={username}
            onChangeText={handleUsernameChange}
            autoCapitalize="none"
            placeholder="Ton pseudo"
            placeholderTextColor={colors.textSecondary}
            maxLength={20}
          />
        </View>
        {usernameError ? (
          <Text style={styles.errorText}>{usernameError}</Text>
        ) : null}

        {/* Save */}
        <Pressable onPress={handleSave} disabled={saving || !username.trim() || !!usernameError}>
          <LinearGradient
            colors={gradients.orange}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.saveButton, (!username.trim() || saving || !!usernameError) && { opacity: 0.5 }]}
          >
            {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveButtonText}>Enregistrer</Text>}
          </LinearGradient>
        </Pressable>

        {/* Delete account */}
        <Pressable style={[styles.deleteButton, { borderColor: colors.error + '30' }]} onPress={handleDeleteAccount}>
          <Ionicons name="trash-outline" size={18} color={colors.error} />
          <Text style={[styles.deleteText, { color: colors.error }]}>Supprimer mon compte</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: fontSize.xl, fontWeight: '700' },
  form: { paddingHorizontal: spacing.xl, marginTop: spacing.lg, gap: spacing.md },
  avatarSection: { alignSelf: 'center', position: 'relative', marginBottom: spacing.xs },
  avatarImage: { width: 96, height: 96, borderRadius: 48 },
  avatarPlaceholder: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontSize: 36, color: '#FFF', fontWeight: '800' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' },
  avatarHint: { fontSize: fontSize.xs, textAlign: 'center', marginTop: -spacing.xs },
  label: { fontSize: fontSize.sm, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: spacing.sm },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 56, borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.lg, gap: spacing.md },
  input: { flex: 1, fontSize: fontSize.md, height: '100%' },
  saveButton: { height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  saveButtonText: { color: '#FFF', fontSize: fontSize.lg, fontWeight: '700' },
  deleteButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: radius.lg, borderWidth: 1, gap: spacing.sm, marginTop: spacing['2xl'] },
  deleteText: { fontSize: fontSize.md, fontWeight: '600' },
  errorText: { color: '#EF4444', fontSize: fontSize.xs, marginTop: -spacing.xs },
});
