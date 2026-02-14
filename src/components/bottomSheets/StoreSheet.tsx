import React from 'react';
import { Image, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../PrimaryButton';

const APP_STORE_URL = 'https://apps.apple.com/app/rizon/id123456789';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.rizonapp';

type StoreSheetProps = {
  onClose: () => void;
};

export function StoreSheet({ onClose }: StoreSheetProps) {
  const openStore = () => {
    const url = Platform.OS === 'ios' ? APP_STORE_URL : PLAY_STORE_URL;
    Linking.openURL(url);
    onClose();
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <View style={styles.badge}>
         
          <Image 
        source={require('../../assets/icons/tick-icon.png')} resizeMethod='scale' resizeMode='cover' style ={{height : 80, width: 80}}/>

        </View>
      </View>
      <Text style={styles.title}>Got a minute to help us grow?</Text>
      <Text style={styles.subtitle}>
        It takes less than a minute and helps us a lot.
      </Text>
      <PrimaryButton
        title="Leave a review"
        variant="dark"
        onPress={openStore}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 34,
    alignItems: 'center',
  },
  iconWrap: {
    marginBottom: 20,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#1e3a5f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  button: {
    width: '100%',
    borderRadius: 14,
  },
});
