import React from 'react';
import { Image, ImageComponent, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../PrimaryButton';

type WelcomeSheetProps = {
  onNext: () => void;
  onGoToReview: () => void;
};

export function WelcomeSheet({ onNext, onGoToReview }: WelcomeSheetProps) {
  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
       
        <Image 
        source={require('../../assets/icons/app-icon.png')} resizeMethod='scale' resizeMode='contain' style ={{height : 80, width: 80}}/>
      </View>
      <Text style={styles.title}>Enjoying Rizon so far?</Text>
      <Text style={styles.subtitle}>
        Your feedback helps us build a better money experience.
      </Text>
      <View style={styles.buttons}>
        <View style={styles.buttonWrap}>
          <PrimaryButton
            title="Not yet"
            variant="outline"
            onPress={onNext}
          />
        </View>
        <View style={styles.buttonWrap}>
          <PrimaryButton
            title="Yes, loving it"
            variant="dark"
            onPress={onGoToReview}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 34,
    alignItems: 'center',
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111',
    letterSpacing: 0.5,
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
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  buttonWrap: {
    flex: 1,
  },
});
