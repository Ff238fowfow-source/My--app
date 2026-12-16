import { useCallback, useEffect, useState } from 'react';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { OccasionPage } from './components/OccasionPage';
import { OutfitsPage } from './components/OutfitsPage';
import { WardrobePage } from './components/WardrobePage';
import {
  DEFAULT_PREFERENCES,
  clearAllWardrobeItems,
  dataUrlToParts,
  deleteWardrobeItem,
  loadPreferences,
  loadSavedOutfits,
  loadWardrobeItems,
  saveOutfitsToHistory,
  savePreferences,
  saveWardrobeItem,
} from './services/wardrobeStorage';
import {
  CATEGORY_LABELS,
  OCCASION_OPTIONS,
  STYLE_DIRECTIONS,
  WEATHER_OPTIONS,
  type AnalysisResponse,
  type GarmentCategory,
  type OutfitSuggestion,
  type PageRoute,
  type SavedOutfitRecord,
  type StylingPreferences,
  type WardrobeItem,
} from './types/fashion';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [isLoadingWardrobe, setIsLoadingWardrobe] = useState(true);
  const [wardrobeError, setWardrobeError] = useState<string | null>(null);

  const [preferences, setPreferences] = useState<StylingPreferences>(() =>
    loadPreferences()
  );
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfitRecord[]>(() =>
    loadSavedOutfits()
  );

  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [previousCombos, setPreviousCombos] = useState<string[][]>([]);

  useEffect(() => {
    let active = true;
    loadWardrobeItems()
      .then((items) => {
        if (active) {
          setWardrobeItems(items);
          setWardrobeError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setWardrobeError(
            err instanceof Error
              ? err.message
              : 'تعذر تحميل الملابس المحفوظة.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingWardrobe(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChangePreferences = useCallback((next: StylingPreferences) => {
    setPreferences(next);
    savePreferences(next);
  }, []);

  const handleAddItems = useCallback(async (newItems: WardrobeItem[]) => {
    for (const item of newItems) {
      await saveWardrobeItem(item);
    }
    setWardrobeItems((prev) => [...newItems, ...prev]);
    setAnalysis(null);
    setPreviousCombos([]);
  }, []);

  const handleDeleteItem = useCallback(async (id: string) => {
    await deleteWardrobeItem(id);
    setWardrobeItems((prev) => prev.filter((item) => item.id !== id));
    setAnalysis(null);
    setPreviousCombos([]);
  }, []);

  const handleUpdateCategory = useCallback(
    async (item: WardrobeItem, category: GarmentCategory) => {
      const updated: WardrobeItem = { ...item, category };
      await saveWardrobeItem(updated);
      setWardrobeItems((prev) =>
        prev.map((x) => (x.id === item.id ? updated : x))
      );
    },
    []
  );

  const handleClearAll = useCallback(async () => {
    await clearAllWardrobeItems();
    setWardrobeItems([]);
    setAnalysis(null);
    setPreviousCombos([]);
  }, []);

  const runOutfitAnalysis = useCallback(
    async (requestDifferent = false) => {
      if (wardrobeItems.length === 0) {
        setAnalysisError('يرجى إضافة قطعة ملابس واحدة على الأقل أولاً.');
        return;
      }

      setIsAnalyzing(true);
      setAnalysisError(null);

      try {
        const occasionLabel =
          OCCASION_OPTIONS.find((o) => o.id === preferences.occasion)?.label ??
          'كاجوال يومي';
        const weatherLabel =
          WEATHER_OPTIONS.find((w) => w.id === preferences.weather)?.label ??
          'معتدل';
        const styleLabel =
          STYLE_DIRECTIONS.find((s) => s.id === preferences.styleDirection)
            ?.label ?? 'عصري مريح';

        const nextExcludedCombos =
          requestDifferent && analysis?.outfits
            ? [
                ...previousCombos,
                ...analysis.outfits.map((o) => o.itemIds),
              ]
            : [];

        const payload = {
          items: wardrobeItems.map((item) => {
            const { mimeType, base64Data } = dataUrlToParts(item.dataUrl);
            return {
              id: item.id,
              categoryLabel: CATEGORY_LABELS[item.category],
              mimeType,
              base64Data,
            };
          }),
          focusCategories: preferences.focusCategories.map(
            (cat) => CATEGORY_LABELS[cat]
          ),
          occasion: occasionLabel,
          customOccasion: preferences.customOccasion,
          colors: preferences.colors,
          weather: weatherLabel,
          styleDirection: styleLabel,
          requestDifferent:
            requestDifferent || preferences.preferDifferentVariations,
          previousCombinations: nextExcludedCombos,
        };

        const response = await fetch('/api/analyze-outfits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = (await response.json()) as AnalysisResponse & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(
            data.error || 'تعذر الاتصال بخدمة التنسيق الذكي. حاول مرة أخرى.'
          );
        }

        if (!data.outfits || !Array.isArray(data.outfits)) {
          throw new Error('استجابة غير متوقعة من الخادم. يرجى المحاولة مجدداً.');
        }

        setAnalysis(data);
        if (requestDifferent) {
          setPreviousCombos(nextExcludedCombos);
        } else {
          setPreviousCombos([]);
        }
      } catch (err) {
        setAnalysisError(
          err instanceof Error
            ? err.message
            : 'حدث خطأ في الشبكة أثناء تحليل الملابس.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [analysis, preferences, previousCombos, wardrobeItems]
  );

  const handleNavigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGenerateFromOccasion = useCallback(() => {
    setCurrentPage('outfits');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void runOutfitAnalysis(false);
  }, [runOutfitAnalysis]);

  const handleToggleSaveOutfit = useCallback(
    (outfit: OutfitSuggestion) => {
      const exists = savedOutfits.some(
        (s) => (s.sourceOutfitId || s.id) === outfit.id
      );
      let nextSaved: SavedOutfitRecord[];

      if (exists) {
        nextSaved = savedOutfits.filter(
          (s) => (s.sourceOutfitId || s.id) !== outfit.id
        );
      } else {
        const occasionLabel =
          OCCASION_OPTIONS.find((o) => o.id === preferences.occasion)?.label ??
          'كاجوال يومي';
        const weatherLabel =
          WEATHER_OPTIONS.find((w) => w.id === preferences.weather)?.label ??
          'معتدل';
        const itemMap = new Map(wardrobeItems.map((w) => [w.id, w]));
        const itemImages = outfit.itemIds
          .map((id) => itemMap.get(id))
          .filter((x): x is WardrobeItem => Boolean(x))
          .map((x) => ({ id: x.id, dataUrl: x.dataUrl, name: x.name }));

        const newRecord: SavedOutfitRecord = {
          ...outfit,
          sourceOutfitId: outfit.id,
          id: `${outfit.id}_${Date.now()}`,
          savedAt: Date.now(),
          occasionLabel,
          weatherLabel,
          itemImages,
        };
        nextSaved = [newRecord, ...savedOutfits];
      }

      setSavedOutfits(nextSaved);
      saveOutfitsToHistory(nextSaved);
    },
    [preferences.occasion, preferences.weather, savedOutfits, wardrobeItems]
  );

  const handleRemoveSavedOutfit = useCallback(
    (id: string) => {
      const nextSaved = savedOutfits.filter((s) => s.id !== id);
      setSavedOutfits(nextSaved);
      saveOutfitsToHistory(nextSaved);
    },
    [savedOutfits]
  );

  return (
    <div className="min-h-screen bg-[#07080C] text-zinc-50">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        wardrobeCount={wardrobeItems.length}
      />

      {wardrobeError ? (
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <div
            role="alert"
            className="rounded-2xl border border-red-500/40 bg-red-950/60 p-4 text-sm text-red-100"
          >
            {wardrobeError}
          </div>
        </div>
      ) : null}

      <main>
        {currentPage === 'home' ? (
          <HomePage
            wardrobeCount={wardrobeItems.length}
            onGetStarted={() => handleNavigate('wardrobe')}
            onNavigate={handleNavigate}
          />
        ) : null}

        {currentPage === 'wardrobe' ? (
          <WardrobePage
            items={wardrobeItems}
            isLoading={isLoadingWardrobe}
            onAddItems={handleAddItems}
            onDeleteItem={handleDeleteItem}
            onUpdateCategory={handleUpdateCategory}
            onClearAll={handleClearAll}
            onContinueToOccasion={() => handleNavigate('occasion')}
          />
        ) : null}

        {currentPage === 'occasion' ? (
          <OccasionPage
            preferences={preferences ?? DEFAULT_PREFERENCES}
            wardrobeCount={wardrobeItems.length}
            onChangePreferences={handleChangePreferences}
            onGenerateOutfits={handleGenerateFromOccasion}
            onGoToWardrobe={() => handleNavigate('wardrobe')}
          />
        ) : null}

        {currentPage === 'outfits' ? (
          <OutfitsPage
            items={wardrobeItems}
            preferences={preferences}
            analysis={analysis}
            isAnalyzing={isAnalyzing}
            errorMsg={analysisError}
            savedOutfits={savedOutfits}
            onRunAnalysis={(different) => void runOutfitAnalysis(different)}
            onToggleSaveOutfit={handleToggleSaveOutfit}
            onRemoveSavedOutfit={handleRemoveSavedOutfit}
            onGoToWardrobe={() => handleNavigate('wardrobe')}
            onGoToOccasion={() => handleNavigate('occasion')}
          />
        ) : null}
      </main>
    </div>
  );
}
