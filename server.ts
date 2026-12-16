import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface InputClothingItem {
  id: string;
  categoryLabel: string;
  mimeType: string;
  base64Data: string;
}

interface AnalyzeOutfitsBody {
  items: InputClothingItem[];
  focusCategories: string[];
  occasion: string;
  customOccasion?: string;
  colors: string[];
  weather: string;
  styleDirection: string;
  requestDifferent?: boolean;
  previousCombinations?: string[][];
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiErrorToArabic(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage === 'MISSING_API_KEY') {
    return {
      status: 503,
      message: 'مفتاح خدمة الذكاء الاصطناعي غير مهيأ حالياً. يرجى التحقق من إعدادات المفاتيح (Secrets) وإعادة المحاولة.',
    };
  }
  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('401') ||
    rawMessage.includes('403')
  ) {
    return {
      status: 403,
      message: 'تعذر التحقق من مفتاح الذكاء الاصطناعي. يرجى مراجعة المفتاح في لوحة الإعدادات (Settings > Secrets).',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'تم تجاوز حد الطلبات المسموح به مؤقتاً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
    };
  }
  if (rawMessage.includes('400') || rawMessage.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      message: 'تعذر معالجة إحدى الصور المرفوعة. تأكد من أن جميع الصور صالحة وبصيغة مدعومة.',
    };
  }
  return {
    status: 500,
    message: 'حدث خطأ غير متوقع أثناء تحليل خزانتك وتنسيق الإطلالات. يرجى المحاولة مرة أخرى.',
  };
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '35mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-outfits', async (req, res) => {
    try {
      const body = req.body as AnalyzeOutfitsBody;

      if (!body || !Array.isArray(body.items) || body.items.length === 0) {
        return res.status(400).json({
          error: 'يرجى إضافة قطعة ملابس واحدة على الأقل إلى خزانتك قبل طلب التنسيق.',
        });
      }

      if (body.items.length > 20) {
        return res.status(400).json({
          error: 'الحد الأقصى المسموح به هو 20 قطعة ملابس في الخزانة.',
        });
      }

      const sanitizedItems = body.items.filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.base64Data === 'string' &&
          item.base64Data.length > 20 &&
          typeof item.mimeType === 'string' &&
          item.mimeType.startsWith('image/')
      );

      if (sanitizedItems.length === 0) {
        return res.status(400).json({
          error: 'لم يتم العثور على صور صالحة للتحليل. يرجى رفع صور ملابس واضحة.',
        });
      }

      const ai = getGeminiClient();

      const itemCatalogText = sanitizedItems
        .map(
          (item, index) =>
            `- الصورة رقم (${index + 1}) | معرف القطعة (id): "${item.id}" | التصنيف المحدد من المستخدم: "${item.categoryLabel || 'غير محدد'}"`
        )
        .join('\n');

      const focusText =
        body.focusCategories && body.focusCategories.length > 0
          ? body.focusCategories.join('، ')
          : 'مفتوح لجميع القطع المتوفرة';

      const colorsText =
        body.colors && body.colors.length > 0
          ? body.colors.join('، ')
          : 'تناسق لوني تلقائي حسب القطع';

      const occasionText = body.customOccasion?.trim()
        ? `${body.occasion} (${body.customOccasion.trim()})`
        : body.occasion || 'كاجوال يومي';

      const avoidCombosText =
        body.requestDifferent && body.previousCombinations && body.previousCombinations.length > 0
          ? `\nمهم جداً: طلب المستخدم "تنسيقات مختلفة". تجنب تكرار نفس مجموعات المعرفات السابقة التالية واقترح تنسيقات جديدة ومبتكرة قدر الإمكان:\n${JSON.stringify(body.previousCombinations)}`
          : '';

      const promptText = `أنت خبير ومنسق أزياء شخصي محترف في تطبيق «نسق لي».
تم تزويدك بـ ${sanitizedItems.length} صور حقيقية لقطع ملابس من خزانة المستخدم، مرتبة بنفس ترتيب القائمة التالية:
${itemCatalogText}

متطلبات المستخدم الحالية:
- القطع الأساسية المطلوب التركيز عليها: ${focusText}
- المناسبة: ${occasionText}
- الألوان المفضلة: ${colorsText}
- حالة الطقس: ${body.weather || 'معتدل'}
- الأسلوب المطلوب: ${body.styleDirection || 'متوازن وأنيق'}
${avoidCombosText}

المطلوب بدقة:
1. افحص كل صورة بتمعن واستنتج نوع القطعة الفعلي، ولونها، وقصتها، وخامتها، ووصفاً عربياً دقيقاً ومختصراً لها في حقل "analyzedPieces".
2. اقترح من 2 إلى 3 تنسيقات (outfits) متكاملة ومتناسقة باستخدام **فقط** معرفات القطع (itemIds) الموجودة فعلياً في الصور المرفقة أعلاه.
3. إذا لم توجد سوى قطعة واحدة مثلاً (أو فستان متكامل بذاته)، يمكنك بناء تنسيق حول تلك القطعة مع توضيح ما يكملها من أحذية أو إكسسوارات في حقل النصيحة، ولا تخترع أي itemId غير موجود في القائمة.
4. اشرح في حقل "reason" باللغة العربية الواضحة والغنية لماذا تم اختيار هذه القطع معاً وكيف تخدم المناسبة والطقس وتناسق الألوان.
5. أضف نصيحة عملية للتنسيق في "stylingTip" (مثل نوع الحذاء، الساعة، أو الحقيبة المناسبة) وملاحظة لملاءمة الطقس في "weatherFitNote".`;

      const inputContent: Array<
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'text'; text: string }
      > = [];

      for (const item of sanitizedItems) {
        inputContent.push({
          type: 'image',
          mime_type: item.mimeType,
          data: item.base64Data,
        });
      }
      inputContent.push({
        type: 'text',
        text: promptText,
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'أنت خبير تنسيق أزياء عربي محترف. التزم تماماً بالمعرفات (id) المزودة للصور المرفقة، واكتب تحليلاً بصرياً صادقاً باللغة العربية الفصحى العصرية الواضحة.',
        input: inputContent,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              wardrobeSummary: {
                type: 'string',
                description: 'ملخص موجز باللغة العربية لمحتوى خزانة المستخدم وتناغمها مع المناسبة والطقس.',
              },
              analyzedPieces: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', description: 'نفس معرف القطعة المعطى.' },
                    detectedType: { type: 'string', description: 'نوع القطعة المكتشف بالعربية مثل تيشيرت، جاكيت، فستان، جينز.' },
                    detectedColor: { type: 'string', description: 'اللون الأساسي للقطعة بالعربية.' },
                    shortDescription: { type: 'string', description: 'وصف قصير أنيق للقطعة.' },
                  },
                  required: ['id', 'detectedType', 'detectedColor', 'shortDescription'],
                },
              },
              outfits: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', description: 'معرف فريد للتنسيق مثل look-1' },
                    title: { type: 'string', description: 'عنوان جذاب للتنسيق بالعربية' },
                    styleTag: { type: 'string', description: 'طابع الإطلالة مثل كاجوال أنيق أو رسمي' },
                    itemIds: {
                      type: 'array',
                      items: { type: 'string' },
                      description: 'قائمة معرفات القطع المرفقة المختارة لهذا التنسيق.',
                    },
                    reason: {
                      type: 'string',
                      description: 'شرح مفصل لسبب اختيار هذه القطع وتناسقها اللوني وملاءمتها للمناسبة والطقس.',
                    },
                    stylingTip: {
                      type: 'string',
                      description: 'نصيحة عملية لإكمال الإطلالة (حذاء، حقيبة، إكسسوارات).',
                    },
                    weatherFitNote: {
                      type: 'string',
                      description: 'كيف يلائم هذا التنسيق حالة الطقس المحددة.',
                    },
                    colorHarmony: {
                      type: 'string',
                      description: 'وصف التناغم اللوني بين القطع المختارة.',
                    },
                  },
                  required: [
                    'id',
                    'title',
                    'styleTag',
                    'itemIds',
                    'reason',
                    'stylingTip',
                    'weatherFitNote',
                    'colorHarmony',
                  ],
                },
              },
            },
            required: ['wardrobeSummary', 'analyzedPieces', 'outfits'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'لم يُرجع نظام الذكاء الاصطناعي نتيجة صالحة. يرجى المحاولة مرة أخرى.',
        });
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return res.status(502).json({
          error: 'تعذر قراءة تنسيق الاستجابة من خادم الذكاء الاصطناعي. يرجى إعادة المحاولة.',
        });
      }

      return res.json(parsed);
    } catch (err) {
      console.error('Analyze outfits error:', err);
      const mapped = mapGeminiErrorToArabic(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('التطبيق قيد البناء. يرجى تشغيل npm run build أولاً.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nasaq Li server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
