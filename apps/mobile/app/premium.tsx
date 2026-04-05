import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import type { PurchasesPackage } from 'react-native-purchases';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';
import { getOfferings, purchasePackage, restorePurchases } from '@/lib/purchases';

const FEATURES = [
  { icon: 'infinite', title: 'Validations illimitées', desc: 'Soumets autant de performances que tu veux' },
  { icon: 'play-circle', title: 'Tous les tutos', desc: 'Accès aux exercices avancés et élite' },
  { icon: 'stats-chart', title: 'Stats avancées', desc: 'Graphiques de progression détaillés' },
  { icon: 'chatbubble', title: 'Messages privés', desc: 'Discute en privé avec la communauté' },
  { icon: 'ribbon', title: 'Badges exclusifs', desc: 'Débloque des badges premium uniques' },
  { icon: 'ban', title: 'Sans publicité', desc: 'Expérience 100% sans interruption' },
];

export default function PremiumScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    (async () => {
      const offering = await getOfferings();
      if (offering?.availablePackages) {
        setPackages(offering.availablePackages);
        // Auto-select annual if available
        const annual = offering.availablePackages.find(p => p.packageType === 'ANNUAL');
        if (annual) setSelectedPkg(annual.identifier);
        else if (offering.availablePackages.length > 0) setSelectedPkg(offering.availablePackages[0].identifier);
      }
    })();
  }, []);

  const handlePurchase = async () => {
    const pkg = packages.find(p => p.identifier === selectedPkg);
    if (!pkg) return;

    setPurchasing(true);
    const { success, error } = await purchasePackage(pkg);
    setPurchasing(false);

    if (success) {
      // Update Supabase profile
      if (user) {
        await supabase.from('profiles').update({ is_premium: true }).eq('id', user.id);
      }
      Alert.alert('Bienvenue Premium !', 'Tu as maintenant accès à toutes les fonctionnalités.', [
        { text: 'Super !', onPress: () => router.back() },
      ]);
    } else if (error) {
      Alert.alert('Erreur', error);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    const { success } = await restorePurchases();
    setRestoring(false);

    if (success) {
      if (user) {
        await supabase.from('profiles').update({ is_premium: true }).eq('id', user.id);
      }
      Alert.alert('Achat restauré !', 'Ton abonnement Premium a été restauré.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } else {
      Alert.alert('Aucun achat trouvé', 'Aucun abonnement Premium trouvé pour ce compte.');
    }
  };

  const getPackageLabel = (pkg: PurchasesPackage) => {
    if (pkg.packageType === 'ANNUAL') return 'Annuel';
    if (pkg.packageType === 'MONTHLY') return 'Mensuel';
    return pkg.identifier;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={gradients.premium} style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color="rgba(255,255,255,0.8)" />
          </Pressable>
          <Ionicons name="diamond" size={56} color="#FFF" />
          <Text style={styles.headerTitle}>QualiSthenics Premium</Text>
          <Text style={styles.headerSubtitle}>Débloque tout le potentiel de l'app</Text>
        </LinearGradient>

        {/* Features */}
        <View style={styles.section}>
          {FEATURES.map((f, i) => (
            <View key={i} style={[styles.featureRow, { backgroundColor: colors.card }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.premiumLight }]}>
                <Ionicons name={f.icon as any} size={22} color={colors.premium} />
              </View>
              <View style={styles.featureInfo}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{f.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Pricing from RevenueCat or fallback */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Choisis ton plan</Text>

          {packages.length > 0 ? (
            packages.map(pkg => {
              const isSelected = selectedPkg === pkg.identifier;
              const isAnnual = pkg.packageType === 'ANNUAL';
              return (
                <Pressable
                  key={pkg.identifier}
                  onPress={() => setSelectedPkg(pkg.identifier)}
                  style={[
                    styles.planCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isSelected ? colors.premium : colors.border,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.planHeader}>
                    <Text style={[styles.planName, { color: colors.text }]}>{getPackageLabel(pkg)}</Text>
                    {isAnnual && (
                      <View style={[styles.saveBadge, { backgroundColor: colors.premiumLight }]}>
                        <Text style={[styles.saveText, { color: colors.premium }]}>Meilleur prix</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.planPrice, { color: colors.text }]}>
                    {pkg.product.priceString}
                    <Text style={styles.planPeriod}> /{isAnnual ? 'an' : 'mois'}</Text>
                  </Text>
                </Pressable>
              );
            })
          ) : (
            // Fallback if RevenueCat not configured
            <>
              <Pressable
                onPress={() => setSelectedPkg('annual')}
                style={[styles.planCard, { backgroundColor: colors.card, borderColor: selectedPkg === 'annual' ? colors.premium : colors.border, borderWidth: selectedPkg === 'annual' ? 2 : 1 }]}
              >
                <View style={styles.planHeader}>
                  <Text style={[styles.planName, { color: colors.text }]}>Annuel</Text>
                  <View style={[styles.saveBadge, { backgroundColor: colors.premiumLight }]}>
                    <Text style={[styles.saveText, { color: colors.premium }]}>-40%</Text>
                  </View>
                </View>
                <Text style={[styles.planPrice, { color: colors.text }]}>CHF 59.90 <Text style={styles.planPeriod}>/an</Text></Text>
                <Text style={[styles.planSub, { color: colors.textSecondary }]}>CHF 4.99/mois</Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedPkg('monthly')}
                style={[styles.planCard, { backgroundColor: colors.card, borderColor: selectedPkg === 'monthly' ? colors.premium : colors.border, borderWidth: selectedPkg === 'monthly' ? 2 : 1 }]}
              >
                <Text style={[styles.planName, { color: colors.text }]}>Mensuel</Text>
                <Text style={[styles.planPrice, { color: colors.text }]}>CHF 7.90 <Text style={styles.planPeriod}>/mois</Text></Text>
              </Pressable>
            </>
          )}
        </View>

        {/* CTA */}
        <View style={styles.section}>
          <Pressable onPress={handlePurchase} disabled={purchasing || !selectedPkg}>
            <LinearGradient
              colors={gradients.premium}
              style={[styles.ctaButton, (purchasing || !selectedPkg) && { opacity: 0.6 }]}
            >
              {purchasing ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Ionicons name="diamond" size={20} color="#FFF" />
                  <Text style={styles.ctaText}>Devenir Premium</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>

          <Pressable onPress={handleRestore} disabled={restoring} style={styles.restoreButton}>
            {restoring ? (
              <ActivityIndicator color={colors.textSecondary} size="small" />
            ) : (
              <Text style={[styles.restoreText, { color: colors.textSecondary }]}>Restaurer un achat</Text>
            )}
          </Pressable>

          <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>
            Paiement sécurisé via l'App Store / Google Play. L'abonnement se renouvelle automatiquement sauf annulation au moins 24h avant la fin de la période. Tu peux gérer ton abonnement dans les réglages de ton compte Apple / Google.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingBottom: spacing['3xl'], borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'], gap: spacing.sm },
  closeBtn: { position: 'absolute', top: 56, right: spacing.xl, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  headerTitle: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '800', marginTop: spacing.md },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: fontSize.md },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  featureIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  featureInfo: { flex: 1 },
  featureTitle: { fontSize: fontSize.md, fontWeight: '600' },
  featureDesc: { fontSize: fontSize.xs, marginTop: 2 },
  planCard: { borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  planName: { fontSize: fontSize.lg, fontWeight: '700' },
  saveBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  saveText: { fontSize: fontSize.xs, fontWeight: '700' },
  planPrice: { fontSize: fontSize['2xl'], fontWeight: '800', marginTop: spacing.xs },
  planPeriod: { fontSize: fontSize.md, fontWeight: '400' },
  planSub: { fontSize: fontSize.sm, marginTop: 2 },
  ctaButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: radius.lg, gap: spacing.sm },
  ctaText: { color: '#FFF', fontSize: fontSize.lg, fontWeight: '700' },
  restoreButton: { alignItems: 'center', paddingVertical: spacing.md },
  restoreText: { fontSize: fontSize.sm, fontWeight: '500' },
  disclaimer: { fontSize: 10, textAlign: 'center', marginTop: spacing.sm, lineHeight: 16 },
});
