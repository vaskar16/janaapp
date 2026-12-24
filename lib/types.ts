export type ArticleCategory =
  | "government-services"
  | "west-bengal-services"
  | "mobile-tips"
  | "government-schemes"
  | "ai-tools"
  | "cyber-awareness";

export type Article = {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string;
  excerpt_en: string;
  excerpt_bn: string;
  category: ArticleCategory;
  featuredImage: string;
  content_en: string;
  content_bn: string;
  requiredDocuments: string[];
  eligibility: string[];
  importantInfo: string;
  officialPortalUrl: string;
  officialPortalLabel: string;
  youtubeVideoUrl?: string;
  tags: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isPopularService: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};
