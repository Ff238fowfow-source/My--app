import {
  AlertCircle,
  ArrowLeft,
  Camera,
  ImagePlus,
  Loader2,
  Shirt,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  MAX_WARDROBE_ITEMS,
  STARTER_SAMPLE_ASSETS,
  compressImageFile,
  urlToCompressedDataUrl,
} from '../services/wardrobeStorage';
import {
  CATEGORY_LABELS,
  type GarmentCategory,
  type WardrobeItem,
} from '../types/fashion';

interface WardrobePageProps {
  items: WardrobeItem[];
  isLoading: boolean;
  onAddItems: (newItems: WardrobeItem[]) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onUpdateCategory: (item: WardrobeItem, category: GarmentCategory) => Promise<void>;
  onClearAll: () => Promise<void>;
  onContinueToOccasion: () => void;
}

const CATEGORIES_ORDER: GarmentCategory[] = [
  'tshirt',
  'jacket',
  'dress',
  'jeans',
  'other',
];

export function WardrobePage({
  items,
  isLoading,
  onAddItems,
  onDeleteItem,
  onUpdateCategory,
  onClearAll,
  onContinueToOccasion,
}: WardrobePageProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraFileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<GarmentCategory>('tshirt');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddingSamples, setIsAddingSamples] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const remainingSlots = Math.max(0, MAX_WARDROBE_ITEMS - items.length);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setInfoMsg(null);

    if (items.length >= MAX_WARDROBE_ITEMS) {
      setErrorMsg(
        `لقد وصلت إلى الحد الأقصى المسموح به (${MAX_WARDROBE_ITEMS} صورة). احذف بعض القطع لإضافة صور جديدة.`
      );
      return;
    }

    const filesArray = Array.from(fileList);
    const allowedCount = MAX_WARDROBE_ITEMS - items.length;
    const filesToProcess = filesArray.slice(0, allowedCount);

    if (filesArray.length > allowedCount) {
      setInfoMsg(
        `تم قبول ${allowedCount} صور فقط للوصول إلى الحد الأقصى (${MAX_WARDROBE_ITEMS} قطعة).`
      );
    }

    setIsProcessing(true);
    try {
      const processed: WardrobeItem[] = [];
      const errors: string[] = [];

      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        try {
          const { dataUrl, mimeType } = await compressImageFile(file);
          processed.push({
            id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${i}`,
            dataUrl,
            mimeType,
            category: selectedCategory,
            name: `${CATEGORY_LABELS[selectedCategory]} ${items.length + processed.length + 1}`,
            createdAt: Date.now() + i,
          });
        } catch (err) {
          errors.push(
            err instanceof Error ? err.message : `تعذر رفع الملف ${file.name}`
          );
        }
      }

      if (processed.length > 0) {
        await onAddItems(processed);
      }
      if (errors.length > 0) {
        setErrorMsg(errors[0]);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء حفظ الصور في خزانتك.'
      );
    } finally {
      setIsProcessing(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      if (cameraFileInputRef.current) cameraFileInputRef.current.value = '';
    }
  }

  async function handleOpenCamera() {
    setErrorMsg(null);
    setCameraError(null);

    if (items.length >= MAX_WARDROBE_ITEMS) {
      setErrorMsg(
        `لقد وصلت إلى الحد الأقصى المسموح به (${MAX_WARDROBE_ITEMS} صورة). احذف بعض القطع لإضافة صور جديدة.`
      );
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraFileInputRef.current?.click();
      return;
    }

    setCameraModalOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      stopCameraStream();
      setCameraError(
        'تعذر الوصول إلى الكاميرا المباشرة. يمكنك استخدام زر الكاميرا من الجهاز بالأسفل.'
      );
    }
  }

  async function handleCaptureFromCamera() {
    if (!videoRef.current) return;
    if (items.length >= MAX_WARDROBE_ITEMS) {
      closeCameraModal();
      setErrorMsg(`لقد وصلت إلى الحد الأقصى (${MAX_WARDROBE_ITEMS} صورة).`);
      return;
    }

    const video = videoRef.current;
    const width = video.videoWidth || 720;
    const height = video.videoHeight || 960;
    const maxDim = 900;
    let targetW = width;
    let targetH = height;

    if (targetW > maxDim || targetH > maxDim) {
      if (targetW >= targetH) {
        targetH = Math.round((targetH * maxDim) / targetW);
        targetW = maxDim;
      } else {
        targetW = Math.round((targetW * maxDim) / targetH);
        targetH = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    setIsProcessing(true);
    try {
      await onAddItems([
        {
          id: `cam_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          dataUrl,
          mimeType: 'image/jpeg',
          category: selectedCategory,
          name: `${CATEGORY_LABELS[selectedCategory]} ${items.length + 1}`,
          createdAt: Date.now(),
        },
      ]);
      closeCameraModal();
      setInfoMsg('تم التقاط الصورة وحفظها في خزانتك بنجاح.');
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'تعذر حفظ الصورة الملتقطة.'
      );
    } finally {
      setIsProcessing(false);
    }
  }

  function closeCameraModal() {
    stopCameraStream();
    setCameraModalOpen(false);
    setCameraError(null);
  }

  async function handleAddSampleWardrobe() {
    setErrorMsg(null);
    setInfoMsg(null);
    if (items.length >= MAX_WARDROBE_ITEMS) {
      setErrorMsg(`لقد وصلت إلى الحد الأقصى (${MAX_WARDROBE_ITEMS} صورة).`);
      return;
    }

    const available = MAX_WARDROBE_ITEMS - items.length;
    const assetsToLoad = STARTER_SAMPLE_ASSETS.slice(0, available);

    setIsAddingSamples(true);
    try {
      const created: WardrobeItem[] = [];
      for (let i = 0; i < assetsToLoad.length; i++) {
        const asset = assetsToLoad[i];
        const { dataUrl, mimeType } = await urlToCompressedDataUrl(asset.url);
        created.push({
          id: `sample_${Date.now()}_${i}`,
          dataUrl,
          mimeType,
          category: asset.category,
          name: asset.name,
          createdAt: Date.now() + i,
        });
      }
      await onAddItems(created);
      setInfoMsg('تمت إضافة 4 قطع تجريبية إلى خزانتك بنجاح.');
    } catch {
      setErrorMsg('تعذر تحميل القطع التجريبية. يرجى رفع صور من جهازك.');
    } finally {
      setIsAddingSamples(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10 md:pb-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            خزانة ملابسك
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400 sm:text-base">
            أضف صور ملابسك من معرض الصور أو الكاميرا (حتى 20 صورة)، وسيتم حفظها
            تلقائياً.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white">
            <span>القطع المحفوظة: </span>
            <span className="font-bold tabular-nums text-[#3B82F6]">
              {items.length} / {MAX_WARDROBE_ITEMS}
            </span>
          </div>
          {items.length > 0 ? (
            <button
              type="button"
              onClick={onContinueToOccasion}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.98]"
            >
              <span>التالي: المناسبة</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-100"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div className="flex-1">{errorMsg}</div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-300 hover:text-white"
            aria-label="إغلاق التنبيه"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {infoMsg ? (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[#2563EB]/40 bg-[#2563EB]/15 p-4 text-sm text-blue-100">
          <span>{infoMsg}</span>
          <button
            type="button"
            onClick={() => setInfoMsg(null)}
            className="text-blue-200 hover:text-white"
            aria-label="إغلاق الرسالة"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <section className="rounded-3xl bg-white p-5 text-zinc-900 shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
              إضافة ملابس جديدة
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              اختر تصنيف القطعة قبل الرفع، ويمكنك تعديله لاحقاً من كل بطاقة.
              المتبقي: <span className="font-semibold tabular-nums">{remainingSlots}</span>{' '}
              صورة.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES_ORDER.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <input
              ref={cameraFileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />

            <button
              type="button"
              disabled={isProcessing || remainingSlots === 0}
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
              <span>رفع من معرض الصور</span>
            </button>

            <button
              type="button"
              disabled={isProcessing || remainingSlots === 0}
              onClick={handleOpenCamera}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl border border-zinc-300 bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="h-5 w-5" />
              <span>التقاط بالكاميرا</span>
            </button>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-white sm:text-xl">
            القطع المحفوظة
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {remainingSlots > 0 ? (
              <button
                type="button"
                disabled={isAddingSamples}
                onClick={handleAddSampleWardrobe}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 disabled:opacity-50 sm:text-sm"
              >
                {isAddingSamples ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#3B82F6]" />
                )}
                <span>إضافة قطع تجريبية جاهزة</span>
              </button>
            ) : null}

            {items.length > 0 && !confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-red-400 sm:text-sm"
              >
                حذف جميع القطع
              </button>
            ) : null}

            {confirmClearAll ? (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/60 px-3 py-1.5 text-xs text-red-100">
                <span>تأكيد حذف كل الملابس؟</span>
                <button
                  type="button"
                  onClick={async () => {
                    await onClearAll();
                    setConfirmClearAll(false);
                  }}
                  className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-500"
                >
                  نعم، احذف
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg px-2 py-1.5 text-zinc-300 hover:text-white"
                >
                  إلغاء
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-3xl border border-white/10 bg-zinc-950 p-8 text-zinc-400">
            <Loader2 className="ml-2 h-5 w-5 animate-spin text-[#2563EB]" />
            <span>جاري تحميل خزانتك المحفوظة...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-white p-8 text-center text-zinc-900 sm:p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-[#2563EB]">
              <Shirt className="h-8 w-8" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-zinc-900">
              خزانتك فارغة حالياً
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
              ابدأ برفع صور ملابسك من المعرض أو الكاميرا، أو أضف القطع التجريبية
              الجاهزة لتجربة تنسيق الذكاء الاصطناعي فوراً.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <ImagePlus className="h-4 w-4" />
                <span>اختر صوراً من جهازك</span>
              </button>
              <button
                type="button"
                disabled={isAddingSamples}
                onClick={handleAddSampleWardrobe}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                <Sparkles className="h-4 w-4 text-[#2563EB]" />
                <span>جرّب بقطع جاهزة (4 قطع)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl bg-white text-zinc-900 shadow-lg"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-zinc-100">
                  <img
                    src={item.dataUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`حذف ${item.name}`}
                    className="absolute left-2.5 top-2.5 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-black/75 text-white backdrop-blur-sm transition-colors hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
                  <div>
                    <p className="truncate text-sm font-bold text-zinc-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {CATEGORY_LABELS[item.category]}
                    </p>
                  </div>

                  <label className="block">
                    <span className="sr-only">تصنيف القطعة</span>
                    <select
                      value={item.category}
                      onChange={(e) =>
                        onUpdateCategory(item, e.target.value as GarmentCategory)
                      }
                      className="min-h-[40px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-[#2563EB] focus:outline-none"
                    >
                      {CATEGORIES_ORDER.map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {items.length > 0 ? (
        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onContinueToOccasion}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#2563EB]/20 transition-colors hover:bg-[#1D4ED8] sm:w-auto"
          >
            <span>المتابعة لاختيار المناسبة والألوان والطقس</span>
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      ) : null}

      {cameraModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="التقاط صورة قطعة ملابس"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white text-zinc-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <h3 className="font-display text-lg font-bold text-zinc-900">
                التقاط بالكاميرا
              </h3>
              <button
                type="button"
                onClick={closeCameraModal}
                aria-label="إغلاق الكاميرا"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {cameraError ? (
                <div className="rounded-2xl bg-zinc-100 p-6 text-center">
                  <p className="text-sm text-zinc-700">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCameraModal();
                      cameraFileInputRef.current?.click();
                    }}
                    className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Camera className="h-4 w-4" />
                    <span>فتح كاميرا الجهاز</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl bg-black">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={closeCameraModal}
                      className="min-h-[48px] flex-1 rounded-2xl border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
                    >
                      إلغاء
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleCaptureFromCamera}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      {isProcessing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                      <span>التقاط وحفظ</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
