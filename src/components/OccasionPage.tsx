import {
  ArrowLeft,
  CalendarHeart,
  Check,
  CloudRain,
  Palette,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import {
  COLOR_OPTIONS,
  OCCASION_OPTIONS,
  STYLE_DIRECTIONS,
  WEATHER_OPTIONS,
  type GarmentCategory,
  type StylingPreferences,
  type WeatherId,
} from '../types/fashion';

interface OccasionPageProps {
  preferences: StylingPreferences;
  wardrobeCount: number;
  onChangePreferences: (next: StylingPreferences) => void;
  onGenerateOutfits: () => void;
  onGoToWardrobe: () => void;
}

const GARMENT_CHOICES: Array<{
  id: GarmentCategory;
  label: string;
  hint: string;
}> = [
  { id: 'tshirt', label: 'تيشيرت', hint: 'قطعة علوية يومية ومريحة' },
  { id: 'jacket', label: 'جاكيت', hint: 'طبقة إضافية أنيقة أو دافئة' },
  { id: 'dress', label: 'فستان', hint: 'إطلالة متكاملة في قطعة واحدة' },
  { id: 'jeans', label: 'جينز', hint: 'أساس عملي سهل التنسيق' },
];

const WEATHER_ICONS: Record<WeatherId, typeof Sun> = {
  hot: Sun,
  mild: Wind,
  cold: Snowflake,
  rainy: CloudRain,
};

export function OccasionPage({
  preferences,
  wardrobeCount,
  onChangePreferences,
  onGenerateOutfits,
  onGoToWardrobe,
}: OccasionPageProps) {
  function toggleGarmentFocus(category: GarmentCategory) {
    const exists = preferences.focusCategories.includes(category);
    const nextFocus = exists
      ? preferences.focusCategories.filter((c) => c !== category)
      : [...preferences.focusCategories, category];
    onChangePreferences({ ...preferences, focusCategories: nextFocus });
  }

  function toggleColor(colorId: string) {
    const exists = preferences.colors.includes(colorId);
    const nextColors = exists
      ? preferences.colors.filter((c) => c !== colorId)
      : [...preferences.colors, colorId];
    onChangePreferences({ ...preferences, colors: nextColors });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            اختيار المناسبة وتفاصيل الإطلالة
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400 sm:text-base">
            حدد القطع الأساسية والمناسبة والألوان وحالة الطقس ليقترح لك الذكاء
            الاصطناعي أفضل تنسيق من خزانتك.
          </p>
        </div>

        <div className="text-sm text-zinc-300">
          <span>القطع المتوفرة في خزانتك: </span>
          <span className="font-bold tabular-nums text-[#3B82F6]">
            {wardrobeCount}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Shirt className="h-5 w-5 text-[#2563EB]" />
              <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
                القطع الأساسية المطلوبة
              </h2>
            </div>
            {preferences.focusCategories.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  onChangePreferences({ ...preferences, focusCategories: [] })
                }
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                تحديد الكل تلقائياً
              </button>
            ) : (
              <span className="text-xs text-zinc-500">اختيار متعدد</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {GARMENT_CHOICES.map((choice) => {
              const active = preferences.focusCategories.includes(choice.id);
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => toggleGarmentFocus(choice.id)}
                  className={`flex min-h-[88px] flex-col justify-between rounded-2xl border p-4 text-right transition-all ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/20'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-300 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold">
                      {choice.label}
                    </span>
                    {active ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      active ? 'text-blue-100' : 'text-zinc-500'
                    }`}
                  >
                    {choice.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
          <div className="mb-5 flex items-center gap-2.5">
            <CalendarHeart className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
              تحديد المناسبة
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OCCASION_OPTIONS.map((occ) => {
              const active = preferences.occasion === occ.id;
              return (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() =>
                    onChangePreferences({ ...preferences, occasion: occ.id })
                  }
                  className={`flex min-h-[82px] flex-col justify-between rounded-2xl border p-4 text-right transition-all ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/20'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:border-zinc-300 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold">
                      {occ.label}
                    </span>
                    {active ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </div>
                  <p
                    className={`mt-1.5 text-xs ${
                      active ? 'text-blue-100' : 'text-zinc-500'
                    }`}
                  >
                    {occ.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-zinc-700">
                تفاصيل إضافية عن المناسبة (اختياري)
              </span>
              <input
                type="text"
                value={preferences.customOccasion}
                onChange={(e) =>
                  onChangePreferences({
                    ...preferences,
                    customOccasion: e.target.value,
                  })
                }
                placeholder="مثال: عشاء عائلي في مطعم، مقابلة عمل إبداعية، نزهة مسائية..."
                className="min-h-[46px] w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Palette className="h-5 w-5 text-[#2563EB]" />
                <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
                  اختيار الألوان
                </h2>
              </div>
              {preferences.colors.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    onChangePreferences({ ...preferences, colors: [] })
                  }
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  تناسق تلقائي
                </button>
              ) : (
                <span className="text-xs text-zinc-500">تلقائي أو محدد</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {COLOR_OPTIONS.map((color) => {
                const active = preferences.colors.includes(color.id);
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => toggleColor(color.id)}
                    className={`flex min-h-[46px] items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-right text-sm font-medium transition-all ${
                      active
                        ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-zinc-300"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 truncate">{color.label}</span>
                    {active ? (
                      <Check className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
            <div className="mb-5 flex items-center gap-2.5">
              <Sun className="h-5 w-5 text-[#2563EB]" />
              <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
                مراعاة الطقس
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {WEATHER_OPTIONS.map((w) => {
                const Icon = WEATHER_ICONS[w.id];
                const active = preferences.weather === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() =>
                      onChangePreferences({ ...preferences, weather: w.id })
                    }
                    className={`flex min-h-[76px] items-start gap-3 rounded-2xl border p-3.5 text-right transition-all ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-[#2563EB]/20'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        active ? 'text-white' : 'text-[#2563EB]'
                      }`}
                    />
                    <div>
                      <div className="font-display text-sm font-bold">
                        {w.label}
                      </div>
                      <div
                        className={`mt-1 text-xs ${
                          active ? 'text-blue-100' : 'text-zinc-500'
                        }`}
                      >
                        {w.tempHint}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
          <div className="mb-5 flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
              تنوع الإطلالات والأسلوب المفضل
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {STYLE_DIRECTIONS.map((style) => {
              const active = preferences.styleDirection === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() =>
                    onChangePreferences({
                      ...preferences,
                      styleDirection: style.id,
                    })
                  }
                  className={`flex min-h-[78px] flex-col justify-between rounded-2xl border p-4 text-right transition-all ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold">
                      {style.label}
                    </span>
                    {active ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </div>
                  <p
                    className={`mt-1.5 text-xs ${
                      active ? 'text-blue-100' : 'text-zinc-500'
                    }`}
                  >
                    {style.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-zinc-100 pt-4">
            <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4 rounded-2xl bg-zinc-50 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  اقتراح تنسيقات مختلفة وغير معتادة
                </p>
                <p className="text-xs text-zinc-500">
                  تفعيل هذا الخيار يدفع الذكاء الاصطناعي لابتكار تركيبات جديدة من
                  نفس ملابسك.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.preferDifferentVariations}
                onChange={(e) =>
                  onChangePreferences({
                    ...preferences,
                    preferDifferentVariations: e.target.checked,
                  })
                }
                className="h-5 w-5 rounded border-zinc-300 text-[#2563EB] accent-[#2563EB]"
              />
            </label>
          </div>
        </section>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onGoToWardrobe}
          className="min-h-[48px] rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          تعديل قطع الخزانة ({wardrobeCount})
        </button>

        <button
          type="button"
          onClick={onGenerateOutfits}
          className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition-colors hover:bg-[#1D4ED8] active:scale-[0.98]"
        >
          <Sparkles className="h-5 w-5" />
          <span>اقترح التنسيقات بالذكاء الاصطناعي</span>
          <ArrowLeft className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
