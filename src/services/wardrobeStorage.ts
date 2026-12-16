import type {
  GarmentCategory,
  SavedOutfitRecord,
  StylingPreferences,
  WardrobeItem,
} from '../types/fashion';

const DB_NAME = 'nasaq_li_wardrobe_db';
const DB_VERSION = 1;
const STORE_NAME = 'wardrobe_items';
const PREFS_KEY = 'nasaq_li_preferences_v1';
const SAVED_OUTFITS_KEY = 'nasaq_li_saved_outfits_v1';

export const MAX_WARDROBE_ITEMS = 20;

export const DEFAULT_PREFERENCES: StylingPreferences = {
  focusCategories: [],
  occasion: 'casual',
  customOccasion: '',
  colors: [],
  weather: 'mild',
  styleDirection: 'modern',
  preferDifferentVariations: false,
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('المتصفح لا يدعم حفظ الصور محلياً (IndexedDB).'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('تعذر فتح قاعدة بيانات الخزانة المحلية.'));
  });
}

export async function loadWardrobeItems(): Promise<WardrobeItem[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => {
      const items = (req.result as WardrobeItem[]) ?? [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error ?? new Error('تعذر قراءة الملابس المحفوظة.'));
  });
}

export async function saveWardrobeItem(item: WardrobeItem): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(item);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حفظ قطعة الملابس.'));
  });
}

export async function deleteWardrobeItem(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر حذف قطعة الملابس.'));
  });
}

export async function clearAllWardrobeItems(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('تعذر تفريغ الخزانة.'));
  });
}

export function loadPreferences(): StylingPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<StylingPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: StylingPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors for preferences
  }
}

export function loadSavedOutfits(): SavedOutfitRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_OUTFITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedOutfitRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOutfitsToHistory(records: SavedOutfitRecord[]): void {
  try {
    localStorage.setItem(SAVED_OUTFITS_KEY, JSON.stringify(records.slice(0, 12)));
  } catch {
    // Ignore storage quota errors
  }
}

export function dataUrlToParts(dataUrl: string): { mimeType: string; base64Data: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return { mimeType: 'image/jpeg', base64Data: dataUrl };
  }
  return {
    mimeType: match[1],
    base64Data: match[2],
  };
}

function compressCanvasFromImage(
  img: HTMLImageElement,
  maxDimension = 900,
  quality = 0.82
): { dataUrl: string; mimeType: string } {
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذر معالجة الصورة في المتصفح.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  return { dataUrl, mimeType };
}

export function compressImageFile(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error(`الملف "${file.name}" ليس صورة صالحة.`));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const result = compressCanvasFromImage(img);
        URL.revokeObjectURL(objectUrl);
        resolve(result);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`تعذر قراءة الصورة "${file.name}". يرجى اختيار صورة أخرى.`));
    };

    img.src = objectUrl;
  });
}

export async function urlToCompressedDataUrl(
  imageUrl: string
): Promise<{ dataUrl: string; mimeType: string }> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error('تعذر تحميل الصورة التجريبية.');
  }
  const blob = await response.blob();
  const file = new File([blob], 'sample.jpg', { type: blob.type || 'image/jpeg' });
  return compressImageFile(file);
}

export const STARTER_SAMPLE_ASSETS: Array<{
  url: string;
  category: GarmentCategory;
  name: string;
}> = [
  {
    url: '/src/assets/images/sample_tshirt_1797454259359.jpg',
    category: 'tshirt',
    name: 'تيشيرت قطني أبيض',
  },
  {
    url: '/src/assets/images/sample_jacket_1797454260044.jpg',
    category: 'jacket',
    name: 'بليزر كحلي داكن',
  },
  {
    url: '/src/assets/images/sample_dress_1797454260933.jpg',
    category: 'dress',
    name: 'فستان ميدي أخضر هادئ',
  },
  {
    url: '/src/assets/images/sample_jeans_1797454260048.jpg',
    category: 'jeans',
    name: 'جينز أزرق كلاسيكي',
  },
];
