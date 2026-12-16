import { CalendarHeart, Home, Shirt, Sparkles } from 'lucide-react';
import type { PageRoute } from '../types/fashion';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  wardrobeCount: number;
}

const NAV_ITEMS: Array<{
  id: PageRoute;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'wardrobe', label: 'خزانتي', icon: Shirt },
  { id: 'occasion', label: 'المناسبة', icon: CalendarHeart },
  { id: 'outfits', label: 'التنسيقات', icon: Sparkles },
];

export function Navbar({ currentPage, onNavigate, wardrobeCount }: NavbarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07080C]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            نسق لي
          </button>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
                    isActive
                      ? 'border-[#2563EB] text-white'
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.id === 'wardrobe' && wardrobeCount > 0 ? (
                    <span className="mr-1.5 text-xs tabular-nums text-zinc-400">
                      ({wardrobeCount})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => onNavigate(wardrobeCount > 0 ? 'outfits' : 'wardrobe')}
              className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] sm:text-sm"
            >
              {wardrobeCount > 0 ? 'نسّق إطلالتي' : 'أضف ملابسك'}
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="شريط التنقل السريع"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#07080C]/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#3B82F6]' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
