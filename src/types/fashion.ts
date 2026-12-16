export type PageRoute = 'home' | 'wardrobe' | 'occasion' | 'outfits';

export type GarmentCategory = 'tshirt' | 'jacket' | 'dress' | 'jeans' | 'other';

export interface WardrobeItem {
  id: string;
  dataUrl: string;
  mimeType: string;
  category: GarmentCategory;
  name: string;
  createdAt: number;
}

export type OccasionId =
  | 'casual'
  | 'work'
  | 'evening'
  | 'friends'
  | 'travel'
  | 'special';

export type WeatherId = 'hot' | 'mild' | 'cold' | 'rainy';

export type StyleDirectionId = 'classic' | 'modern' | 'bold';

export interface StylingPreferences {
  focusCategories: GarmentCategory[];
  occasion: OccasionId;
  customOccasion: string;
  colors: string[];
  weather: WeatherId;
  styleDirection: StyleDirectionId;
  preferDifferentVariations: boolean;
}

export interface AnalyzedPiece {
  id: string;
  detectedType: string;
  detectedColor: string;
  shortDescription: string;
}

export interface OutfitSuggestion {
  id: string;
  title: string;
  styleTag: string;
  itemIds: string[];
  reason: string;
  stylingTip: string;
  weatherFitNote: string;
  colorHarmony: string;
}

export interface AnalysisResponse {
  wardrobeSummary: string;
  analyzedPieces: AnalyzedPiece[];
  outfits: OutfitSuggestion[];
}

export interface SavedOutfitRecord extends OutfitSuggestion {
  sourceOutfitId: string;
  savedAt: number;
  occasionLabel: string;
  weatherLabel: string;
  itemImages: Array<{ id: string; dataUrl: string; name: string }>;
}

export const CATEGORY_LABELS: Record<GarmentCategory, string> = {
  tshirt: 'تيشيرت',
  jacket: 'جاكيت',
  dress: 'فستان',
  jeans: 'جينز',
  other: 'قطعة أخرى',
};

export const OCCASION_OPTIONS: Array<{
  id: OccasionId;
  label: string;
  subtitle: string;
}> = [
  { id: 'casual', label: 'كاجوال يومي', subtitle: 'إطلالة مريحة وأنيقة للمشاوير اليومية' },
  { id: 'work', label: 'عمل واجتماعات', subtitle: 'مظهر احترافي مرتب ومتوازن' },
  { id: 'evening', label: 'سهرة ومناسبة رسمية', subtitle: 'حضور لافت وتفاصيل فاخرة' },
  { id: 'friends', label: 'خروج مع الأصدقاء', subtitle: 'أسلوب عصري مريح للكافيه أو التسوق' },
  { id: 'travel', label: 'سفر وتنقل', subtitle: 'قطع عملية خفيفة ومريحة لساعات طويلة' },
  { id: 'special', label: 'مناسبة خاصة', subtitle: 'خصّص تفاصيل المناسبة حسب رغبتك' },
];

export const WEATHER_OPTIONS: Array<{
  id: WeatherId;
  label: string;
  tempHint: string;
}> = [
  { id: 'hot', label: 'مشمس وحار', tempHint: 'أقمشة خفيفة وقصات مريحة' },
  { id: 'mild', label: 'معتدل ولطيف', tempHint: 'طبقات مرنة طوال اليوم' },
  { id: 'cold', label: 'بارد', tempHint: 'طبقات دافئة وجاكيتات' },
  { id: 'rainy', label: 'ممطر وعاصف', tempHint: 'حماية عملية مع أناقة' },
];

export const COLOR_OPTIONS: Array<{
  id: string;
  label: string;
  hex: string;
}> = [
  { id: 'أبيض وكريمي', label: 'أبيض وكريمي', hex: '#F8FAFC' },
  { id: 'أسود وفحمي', label: 'أسود وفحمي', hex: '#18181B' },
  { id: 'أزرق وكحلي', label: 'أزرق وكحلي', hex: '#1E3A8A' },
  { id: 'بيج وترابي', label: 'بيج وترابي', hex: '#D6B89C' },
  { id: 'رمادي', label: 'رمادي', hex: '#64748B' },
  { id: 'أخضر زيتوني', label: 'أخضر زيتوني', hex: '#4D7C5D' },
  { id: 'عنابي وبني', label: 'عنابي وبني', hex: '#7F1D1D' },
  { id: 'أزرق سماوي', label: 'أزرق سماوي', hex: '#38BDF8' },
];

export const STYLE_DIRECTIONS: Array<{
  id: StyleDirectionId;
  label: string;
  description: string;
}> = [
  { id: 'classic', label: 'كلاسيكي هادئ', description: 'خطوط نظيفة وتناغم تقليدي راقٍ' },
  { id: 'modern', label: 'عصري مريح', description: 'مزيج ذكي بين الراحة والأناقة اليومية' },
  { id: 'bold', label: 'متنوع ومبتكر', description: 'توليفات غير تقليدية وتباينات لافتة' },
];
