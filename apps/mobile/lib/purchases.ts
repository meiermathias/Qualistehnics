import { Platform } from 'react-native';
import Constants from 'expo-constants';
import Purchases, { PurchasesPackage, CustomerInfo } from 'react-native-purchases';
import { supabase } from './supabase';

// RevenueCat API keys — replace with your own from https://app.revenuecat.com
const REVENUECAT_IOS_KEY = 'appl_YOUR_IOS_KEY';
const REVENUECAT_ANDROID_KEY = 'goog_YOUR_ANDROID_KEY';

const isExpoGo = Constants.appOwnership === 'expo';

let initialized = false;

export async function initPurchases(userId?: string) {
  if (initialized || isExpoGo || Platform.OS === 'web') return;

  try {
    const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

    await Purchases.configure({ apiKey });

    if (userId) {
      await Purchases.logIn(userId);
    }

    initialized = true;
  } catch (err) {
    console.warn('RevenueCat not available:', err);
  }
}

export async function getOfferings() {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (err) {
    console.error('Error fetching offerings:', err);
    return null;
  }
}

// Sync RevenueCat subscription status to Supabase
async function syncSubscription(userId: string, customerInfo: CustomerInfo) {
  if (isExpoGo) return;

  const premiumEntitlement = customerInfo.entitlements.active['premium'];
  if (!premiumEntitlement) return;

  const plan = premiumEntitlement.productIdentifier?.includes('yearly') ? 'yearly' : 'monthly';

  // Upsert subscription record
  await supabase.from('subscriptions').upsert({
    user_id: userId,
    plan,
    status: 'active',
    provider_id: customerInfo.originalAppUserId,
    started_at: premiumEntitlement.originalPurchaseDate,
    expires_at: premiumEntitlement.expirationDate,
  }, { onConflict: 'user_id' });

  // Update is_premium flag on profile
  await supabase.from('profiles').update({ is_premium: true }).eq('id', userId);
}

export async function purchasePackage(
  pkg: PurchasesPackage,
  userId?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const isPremium = customerInfo.entitlements.active['premium'] !== undefined;

    // Sync to Supabase after successful purchase
    if (isPremium && userId) {
      await syncSubscription(userId, customerInfo);
    }

    return { success: isPremium };
  } catch (err: any) {
    if (err.userCancelled) {
      return { success: false };
    }
    return { success: false, error: err.message };
  }
}

export async function restorePurchases(userId?: string): Promise<{ success: boolean }> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    const isPremium = customerInfo.entitlements.active['premium'] !== undefined;

    // Sync to Supabase after restore
    if (isPremium && userId) {
      await syncSubscription(userId, customerInfo);
    }

    return { success: isPremium };
  } catch {
    return { success: false };
  }
}

export async function checkPremiumStatus(userId?: string): Promise<boolean> {
  if (isExpoGo) {
    // In Expo Go, check Supabase directly
    if (userId) {
      const { data } = await supabase
        .from('profiles')
        .select('is_premium')
        .eq('id', userId)
        .single();
      return data?.is_premium ?? false;
    }
    return false;
  }

  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const isPremium = customerInfo.entitlements.active['premium'] !== undefined;

    // Sync to Supabase
    if (userId) {
      if (isPremium) {
        await syncSubscription(userId, customerInfo);
      } else {
        // Subscription expired
        await supabase.from('profiles').update({ is_premium: false }).eq('id', userId);
        await supabase.from('subscriptions')
          .update({ status: 'expired' })
          .eq('user_id', userId)
          .eq('status', 'active');
      }
    }

    return isPremium;
  } catch {
    return false;
  }
}
