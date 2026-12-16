import { ArrowLeft, Camera, Palette, Shirt, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { PageRoute } from '../types/fashion';

interface HomePageProps {
  wardrobeCount: number;
  onGetStarted: () => void;
  onNavigate: (page: PageRoute) => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_fashion_look_1797454261532.jpg';

export function HomePage({
  wardrobeCount,
  onGetStarted,
  onNavigate,
}: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10 md:pb-16">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7 lg:py-4">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 sm:text-sm">
              <span>Nasaq Li</span>
              <span aria-hidden="true">·</span>
              <span>مساعد الأزياء الذكي لخزانتك</span>
            </div>

            <h1 className="font-display text-balance text-4xl font-bold leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-6xl">
              نسق لي
              <span className="mt-2 block text-2xl font-medium text-zinc-300 sm:text-3xl lg:text-4xl">
                إطلالتك المثالية من خزانتك الحالية
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              صوّر ملابسك أو ارفعها من معرض الصور، وحدد المناسبة والطقس والألوان
              التي تفضلها، ليقوم الذكاء الاصطناعي بتحليل قطعك واقتراح تنسيقات
              متناغمة مع شرح سبب كل اختيار.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-2xl bg-[#2563EB] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition-all hover:bg-[#1D4ED8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Get Started</span>
                <span className="text-blue-100" aria-hidden="true">
                  ·
                </span>
                <span>ابدأ الآن</span>
                <ArrowLeft className="h-5 w-5" />
              </button>

              {wardrobeCount > 0 ? (
                <button
                  type="button"
                  onClick={() => onNavigate('outfits')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  <Sparkles className="h-4 w-4 text-[#3B82F6]" />
                  <span>عرض التنسيقات ({wardrobeCount} قطعة محفوظة)</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6 sm:gap-6">
            <div>
              <p className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                20
              </p>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                قطعة ملابس في خزانتك
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                4+
              </p>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                تصنيفات وأحوال طقس
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                100%
              </p>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                تنسيق من ملابسك الفعلية
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[380px] overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 sm:min-h-[460px]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_URL}
                alt="إطلالة أزياء أنيقة منسقة عبر تطبيق نسق لي"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-gradient-to-b from-zinc-900 to-black p-8 text-center">
                <Shirt className="mb-4 h-16 w-16 text-[#2563EB]" />
                <p className="font-display text-2xl font-bold text-white">
                  نسق لي
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  مساعدك الذكي لتنسيق الملابس
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6">
              <p className="text-xs font-medium text-zinc-300">
                تحليل بصري ذكي · تناسق ألوان · ملائم للطقس
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-white">
                من خزانتك مباشرة إلى إطلالتك القادمة
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 sm:mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              كيف يعمل نسق لي؟
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              ثلاث خطوات بسيطة للوصول إلى تنسيق متكامل
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('wardrobe')}
            className="group flex flex-col justify-between rounded-3xl bg-white p-6 text-right text-zinc-900 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tabular-nums text-[#2563EB]">
                  01
                </span>
                <Camera className="h-5 w-5 text-zinc-700" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-zinc-900">
                إضافة قطع الملابس
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                ارفع حتى 20 صورة لملابسك من معرض الصور أو التقطها مباشرة
                بالكاميرا مع حفظها تلقائياً.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
              <span>افتح خزانتي</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('occasion')}
            className="group flex flex-col justify-between rounded-3xl bg-white p-6 text-right text-zinc-900 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tabular-nums text-[#2563EB]">
                  02
                </span>
                <Palette className="h-5 w-5 text-zinc-700" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-zinc-900">
                المناسبة والألوان والطقس
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                اختر نوع القطع (تيشيرت، جاكيت، فستان، جينز) والمناسبة وحالة
                الطقس والألوان المفضلة.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
              <span>تحديد التفضيلات</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('outfits')}
            className="group flex flex-col justify-between rounded-3xl bg-white p-6 text-right text-zinc-900 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tabular-nums text-[#2563EB]">
                  03
                </span>
                <Sparkles className="h-5 w-5 text-zinc-700" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-zinc-900">
                اقتراحات بالصور والشرح
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                شاهد تنسيقات ذكية من صور ملابسك الحقيقية مع شرح مفصل لسبب
                اختيارها وإمكانية طلب تنسيقات مختلفة.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
              <span>شاهد التنسيقات</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
