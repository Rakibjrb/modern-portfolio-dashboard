export interface IAchievement {
  _id: string;
  title: string;
  slug: string;
  thumbnail: string;
  images?: string[];
  details?: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IAchievementFormValues {
  title: string;
  slug: string;
  thumbnail: string;
  images: { url: string }[];
  details: string;
  order: number;
}

export type AchievementSortOption = "order" | "title-asc" | "title-desc";
