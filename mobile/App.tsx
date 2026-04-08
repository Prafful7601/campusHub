import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { BackgroundOrbs } from './src/components/BackgroundOrbs';
import { BottomTabs } from './src/components/BottomTabs';
import { useCampusHubData } from './src/hooks/useCampusHubData';
import { fetchProfile, login } from './src/lib/api';
import { AssistantScreen } from './src/screens/AssistantScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ServicesScreen } from './src/screens/ServicesScreen';
import { palette } from './src/theme';
import { SessionUser, TabKey, UserProfile } from './src/types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const campusData = useCampusHubData(accessToken ?? undefined);

  async function handleLogin(email: string, password: string) {
    try {
      setIsAuthenticating(true);
      setAuthError(null);
      const authResponse = await login(email, password);
      const nextProfile = await fetchProfile(authResponse.accessToken);
      setAccessToken(authResponse.accessToken);
      setSessionUser(authResponse.user);
      setProfile(nextProfile);
      setActiveTab('services');
    } catch {
      setAuthError('Could not sign in. Please verify the demo backend is running.');
    } finally {
      setIsAuthenticating(false);
    }
  }

  function handleLogout() {
    setAccessToken(null);
    setSessionUser(null);
    setProfile(null);
    setActiveTab('home');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.root}>
        <BackgroundOrbs />
        <View style={styles.content}>
          {activeTab === 'home' ? <HomeScreen data={campusData} onSelectTab={setActiveTab} /> : null}
          {activeTab === 'services' ? (
            <ServicesScreen
              accessToken={accessToken}
              data={campusData}
              onLogin={handleLogin}
              onOrderPlaced={() => {
                void campusData.refresh();
                setActiveTab('orders');
              }}
              onSelectTab={setActiveTab}
              profile={profile}
              sessionUser={sessionUser}
              authError={authError}
              isAuthenticating={isAuthenticating}
            />
          ) : null}
          {activeTab === 'assistant' ? <AssistantScreen data={campusData} /> : null}
          {activeTab === 'orders' ? (
            <OrdersScreen
              data={campusData}
              onLogin={handleLogin}
              accessToken={accessToken}
              authError={authError}
              isAuthenticating={isAuthenticating}
            />
          ) : null}
          {activeTab === 'profile' ? (
            <ProfileScreen
              data={campusData}
              onLogin={handleLogin}
              onLogout={handleLogout}
              accessToken={accessToken}
              authError={authError}
              isAuthenticating={isAuthenticating}
              profile={profile}
              sessionUser={sessionUser}
            />
          ) : null}
        </View>
        <BottomTabs activeTab={activeTab} onChange={setActiveTab} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  root: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    flex: 1,
  },
});
