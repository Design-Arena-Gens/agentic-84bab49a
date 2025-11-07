export interface AutobiographyData {
  id?: string;
  userId: string;
  personalInfo: {
    name: string;
    dateOfBirth: string;
    birthplace: string;
    background: string;
  };
  childhood: {
    memories: string;
    earlyYears: string;
  };
  education: {
    schools: string;
    experiences: string;
    achievements: string;
  };
  career: {
    jobs: string;
    accomplishments: string;
    milestones: string;
  };
  family: {
    relationships: string;
    importantPeople: string;
  };
  challenges: {
    difficulties: string;
    lessons: string;
    growth: string;
  };
  dreams: {
    beliefs: string;
    values: string;
    futureGoals: string;
  };
  customization?: {
    title: string;
    coverStyle: string;
    fontFamily: string;
    quotes: string[];
  };
  generatedStory?: string;
  lastUpdated: Date;
  createdAt: Date;
}

export type WritingStyle = 'emotional' | 'professional' | 'simple' | 'poetic';

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string;
  category: 'childhood' | 'education' | 'career' | 'family' | 'personal';
  imageUrl?: string;
}
