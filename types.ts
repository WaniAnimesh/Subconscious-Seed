export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  interests: string;
  fearsOrChallenges?: string;
}

export interface StoryParams {
  chiefAim: string; // The belief to instill
  childId: string;
}

export interface StoryChapter {
  text: string;
  imageUrl?: string;
  audioUrl?: string; // Blob URL
}

export interface GeneratedStory {
  id: string;
  title: string;
  chapters: StoryChapter[];
  autosuggestionPhrase: string;
  createdAt: number;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CREATE_PROFILE = 'CREATE_PROFILE',
  CREATE_STORY = 'CREATE_STORY',
  PLAYER = 'PLAYER',
}

export enum WizardStep {
  INPUT = 'INPUT',
  GENERATING_TEXT = 'GENERATING_TEXT',
  REVIEW = 'REVIEW',
  GENERATING_MEDIA = 'GENERATING_MEDIA',
  READY = 'READY',
}