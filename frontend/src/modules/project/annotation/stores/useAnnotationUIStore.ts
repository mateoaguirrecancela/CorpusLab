import { type SetStateAction } from 'react';
import { create } from 'zustand';

export type AnnotationSidePanelView = 'guide' | 'notes';

type AnnotationUIState = {
  activeNerLabel: string;
  annotationOffset: number;
  hasResolvedResumeStep: boolean;
  resumeGlobalStepIndex: number | null;
  sidePanelView: AnnotationSidePanelView | null;
  resetAnnotationUI: () => void;
  setActiveNerLabel: (nextValue: SetStateAction<string>) => void;
  setAnnotationOffset: (nextValue: SetStateAction<number>) => void;
  setHasResolvedResumeStep: (nextValue: SetStateAction<boolean>) => void;
  setResumeGlobalStepIndex: (nextValue: SetStateAction<number | null>) => void;
  setSidePanelView: (view: AnnotationSidePanelView | null) => void;
};

function resolveStateAction<T>(nextValue: SetStateAction<T>, currentValue: T): T {
  return typeof nextValue === 'function'
    ? (nextValue as (previousValue: T) => T)(currentValue)
    : nextValue;
}

export const useAnnotationUIStore = create<AnnotationUIState>((set) => ({
  activeNerLabel: '',
  annotationOffset: 0,
  hasResolvedResumeStep: false,
  resumeGlobalStepIndex: null,
  sidePanelView: null,
  resetAnnotationUI: () =>
    set({
      activeNerLabel: '',
      annotationOffset: 0,
      hasResolvedResumeStep: false,
      resumeGlobalStepIndex: null,
      sidePanelView: null,
    }),
  setActiveNerLabel: (nextValue) =>
    set((state) => ({
      activeNerLabel: resolveStateAction(nextValue, state.activeNerLabel),
    })),
  setAnnotationOffset: (nextValue) =>
    set((state) => ({
      annotationOffset: resolveStateAction(nextValue, state.annotationOffset),
    })),
  setHasResolvedResumeStep: (nextValue) =>
    set((state) => ({
      hasResolvedResumeStep: resolveStateAction(nextValue, state.hasResolvedResumeStep),
    })),
  setResumeGlobalStepIndex: (nextValue) =>
    set((state) => ({
      resumeGlobalStepIndex: resolveStateAction(nextValue, state.resumeGlobalStepIndex),
    })),
  setSidePanelView: (view) => set({ sidePanelView: view }),
}));
