import { Redirect } from 'expo-router';

/** Legacy route — Coins now lives in the main tab bar. */
export default function WalletRedirect() {
  return <Redirect href="/(tabs)/coins" />;
}
