import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Loader2,
  RefreshCw,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  OCCASION_OPTIONS,
  WEATHER_OPTIONS,
  type AnalysisResponse,
  type OutfitSuggestion,
  type SavedOutfitRecord,
  type StylingPreferences,
  type WardrobeItem,
} from '../types/fashion';

interface OutfitsPageProps {
  items: WardrobeItem[];
  preferences: StylingPreferences;
  analysis: AnalysisResponse | null;
  isAnalyzing: boolean;
  errorMsg: string | null;
  savedOutfits: SavedOutfitRecord[];
  onRunAnalysis: (requestDifferent?: boolean) => void;
  onToggleSaveOutfit: (outfit: OutfitSuggestion) => void;
  onRemoveSavedOutfit: (id: string) => void;
  onGoToWardrobe: () => void;
  onGoToOccasion: () => void;
}

export function OutfitsPage({
  items,
  preferences,
  analysis,
  isAnalyzing,
  errorMsg,
  savedOutfits,
  onRunAnalysis,
  onToggleSaveOutfit,
  onRemoveSavedOutfit,
  onGoToWardrobe,
  onGoToOccasion,
}: OutfitsPageProps) {
  const itemMap = new Map(items.map((item) => [item.id, item]));
  const occasionLabel =
    OCCASION_OPTIONS.find((o) => o.id === preferences.occasion)?.label ??
    'كاجوال يومي';
  const weatherLabel =
    WEATHER_OPTIONS.find((w) => w.id === preferences.weather)?.label ?? 'معتدل';

  const savedIds = new Set(savedOutfits.map((s) => s.sourceOutfitId || s.id));

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 pb-28 pt-10 sm:px-6 md:pb-16">
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white p-8 text-center text-zinc-900 sm:p-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-[#2563EB]">
            <Shirt className="h-8 w-8" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-zinc-900">
            أضف ملابسك أولاً لبدء التنسيق
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
            لا توجد قطع ملابس محفوظة في خزانتك حتى الآن. ارفع صوراً لملابسك أو
            جرّب القطع الجاهزة ليقوم الذكاء الاصطناعي بتنسيقها لك.
          </p>
          <button
            type="button"
            onClick={onGoToWardrobe}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#2563EB] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <span>الانتقال إلى خزانتي</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16">
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 sm:text-sm">
            <span>{occasionLabel}</span>
            <span aria-hidden="true">·</span>
            <span>الطقس: {weatherLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{items.length} قطعة في الخزانة</span>
          </div>
          <h1 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-3xl">
            التنسيقات المقترحة لك
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoToOccasion}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 sm:text-sm"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>تغيير المناسبة والخيارات</span>
          </button>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => onRunAnalysis(Boolean(analysis))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 sm:text-sm"
          >
            {isAnalyzing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>
              {analysis ? 'اقتراح تنسيقات مختلفة' : 'تحليل واقتراح تنسيقات'}
            </span>
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-red-500/40 bg-red-950/60 p-6 text-red-100 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                تعذر إتمام التحليل
              </h2>
              <p className="mt-1 text-sm text-red-100">{errorMsg}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRunAnalysis(false)}
            className="min-h-[44px] shrink-0 rounded-2xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : null}

      {isAnalyzing ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl bg-white p-8 text-center text-zinc-900 sm:p-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
          <h2 className="font-display mt-5 text-xl font-bold text-zinc-900">
            جاري تحليل صور ملابسك بالذكاء الاصطناعي...
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
            يقوم «نسق لي» بفحص ألوان وقصات {items.length} قطعة في خزانتك ومطابقتها
            مع {occasionLabel} وطقس ({weatherLabel}).
          </p>
        </div>
      ) : null}

      {!isAnalyzing && !analysis && !errorMsg ? (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white p-8 text-center text-zinc-900 sm:p-12">
          <Sparkles className="h-10 w-10 text-[#2563EB]" />
          <h2 className="font-display mt-4 text-xl font-bold text-zinc-900">
            جاهز لاقتراح إطلالاتك
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-600">
            اضغط على الزر أدناه ليقوم الذكاء الاصطناعي بتحليل صور خزانتك وترشيح
            أفضل تنسيقات متناسقة لك.
          </p>
          <button
            type="button"
            onClick={() => onRunAnalysis(false)}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#2563EB] px-7 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <Sparkles className="h-4 w-4" />
            <span>تحليل واقتراح التنسيقات الآن</span>
          </button>
        </div>
      ) : null}

      {!isAnalyzing && analysis ? (
        <div className="space-y-10">
          <section className="rounded-3xl border border-white/10 bg-zinc-950 p-6 text-white">
            <h2 className="font-display text-base font-bold text-white sm:text-lg">
              قراءة الذكاء الاصطناعي لخزانتك
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {analysis.wardrobeSummary}
            </p>

            {analysis.analyzedPieces.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {analysis.analyzedPieces.map((piece) => {
                  const matched = itemMap.get(piece.id);
                  if (!matched) return null;
                  return (
                    <div
                      key={piece.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5"
                    >
                      <img
                        src={matched.dataUrl}
                        alt={piece.shortDescription}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-xl bg-white object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {piece.detectedType} · {piece.detectedColor}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
                          {piece.shortDescription}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>

          <section className="space-y-6">
            {analysis.outfits.map((outfit, index) => {
              const outfitItems = outfit.itemIds
                .map((id) => itemMap.get(id))
                .filter((x): x is WardrobeItem => Boolean(x));
              const isSaved = savedIds.has(outfit.id);

              return (
                <article
                  key={outfit.id}
                  className="overflow-hidden rounded-3xl bg-white p-5 text-zinc-900 shadow-2xl sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
                        <span className="tabular-nums">
                          تنسيق 0{index + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{outfit.styleTag}</span>
                      </div>
                      <h3 className="font-display mt-1 text-xl font-bold text-zinc-900 sm:text-2xl">
                        {outfit.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSaveOutfit(outfit)}
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition-colors ${
                        isSaved
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      <span>{isSaved ? 'تم الحفظ' : 'حفظ الإطلالة'}</span>
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      {outfitItems.length > 0 ? (
                        <div
                          className={`grid gap-3 ${
                            outfitItems.length === 1
                              ? 'grid-cols-1'
                              : 'grid-cols-2'
                          }`}
                        >
                          {outfitItems.map((garment) => (
                            <div
                              key={garment.id}
                              className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50"
                            >
                              <img
                                src={garment.dataUrl}
                                alt={garment.name}
                                referrerPolicy="no-referrer"
                                className="aspect-square w-full object-cover"
                              />
                              <p className="truncate px-3 py-2 text-xs font-medium text-zinc-700">
                                {garment.name}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex aspect-square items-center justify-center rounded-2xl bg-zinc-100 p-6 text-center text-sm text-zinc-500">
                          القطع المختارة غير متوفرة حالياً في العرض
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col justify-between gap-5 lg:col-span-7">
                      <div className="space-y-5">
                        <div>
                          <h4 className="font-display text-sm font-bold text-zinc-900">
                            لماذا اخترنا لك هذا التنسيق؟
                          </h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 sm:text-base">
                            {outfit.reason}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2">
                          <div>
                            <h5 className="text-xs font-bold text-[#2563EB]">
                              تناسق الألوان
                            </h5>
                            <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                              {outfit.colorHarmony}
                            </p>
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-[#2563EB]">
                              ملاءمة الطقس
                            </h5>
                            <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                              {outfit.weatherFitNote}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-zinc-50 p-4">
                          <h5 className="text-xs font-bold text-zinc-900">
                            لمسة إضافية لإكمال الإطلالة
                          </h5>
                          <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                            {outfit.stylingTip}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-white/10 bg-zinc-950 p-6 sm:flex-row">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                هل تود أفكاراً وإطلالات جديدة من نفس ملابسك؟
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                يمكن للذكاء الاصطناعي توليد تركيبات مختلفة مع تجنب تكرار
                التنسيقات المعروضة.
              </p>
            </div>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => onRunAnalysis(true)}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <RefreshCw className="h-4 w-4" />
              <span>اقترح تنسيقات مختلفة</span>
            </button>
          </div>
        </div>
      ) : null}

      {savedOutfits.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display mb-4 text-lg font-bold text-white sm:text-xl">
            الإطلالات المحفوظة ({savedOutfits.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedOutfits.map((saved) => (
              <div
                key={saved.id}
                className="flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 text-zinc-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">
                      {saved.occasionLabel} · {saved.weatherLabel}
                    </p>
                    <h3 className="font-display mt-0.5 text-base font-bold text-zinc-900">
                      {saved.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSavedOutfit(saved.id)}
                    aria-label={`إزالة ${saved.title} من المحفوظات`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {saved.itemImages.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {saved.itemImages.map((img) => (
                      <img
                        key={img.id}
                        src={img.dataUrl}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-xl border border-zinc-200 object-cover"
                      />
                    ))}
                  </div>
                ) : null}

                <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600">
                  {saved.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
