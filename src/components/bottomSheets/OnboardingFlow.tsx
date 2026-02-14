import React, { useCallback, useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { feedbackApi } from '../../api/feedback';
import { FeedbackSheet } from './FeedbackSheet';
import { StoreSheet } from './StoreSheet';
import { WelcomeSheet } from './WelcomeSheet';

type OnboardingFlowProps = {
  visible: boolean;
  token: string;
  onComplete: () => void;
  onFeedbackSubmitted?: () => void;
};

export function OnboardingFlow({ visible, token, onComplete, onFeedbackSubmitted }: OnboardingFlowProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) setStep(0);
  }, [visible]);

  const handleNext = useCallback(() => setStep(1), []);
  const handleGoToReview = useCallback(() => setStep(2), []);
  const handleFeedbackSuccess = useCallback(() => {
    onComplete();
    onFeedbackSubmitted?.();
  }, [onComplete, onFeedbackSubmitted]);

  const handleSubmitFeedback = useCallback(
    async (text: string) => {
      await feedbackApi.submit(text, token);
    },
    [token]
  );

  const handleStoreClose = useCallback(() => {
    onComplete();
  }, [onComplete]);

  if (!visible) return null;

  const content = (() => {
    switch (step) {
      case 0:
        return <WelcomeSheet onNext={handleNext} onGoToReview={handleGoToReview} />;
      case 1:
        return (
          <FeedbackSheet
            onSubmit={handleSubmitFeedback}
            onSuccess={handleFeedbackSuccess}
          />
        );
      case 2:
        return <StoreSheet onClose={handleStoreClose} />;
      default:
        return null;
    }
  })();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onComplete}
    >
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          {content}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 0,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e5e7eb',
    alignSelf: 'center',
    marginBottom: 8,
  },
});
