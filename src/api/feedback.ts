import { post } from './client';

export type SubmitFeedbackResponse = { id: string; text: string };

export const feedbackApi = {
  submit: (text: string, token: string) =>
    post<SubmitFeedbackResponse>('feedback', { text }, token),
};
