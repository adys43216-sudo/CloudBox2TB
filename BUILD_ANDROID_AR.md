# تجهيز CloudBox 2TB لبناء APK (أندرويد)

## حالة المشروع
- مشروع React + Vite مع Capacitor موجود في هذا المجلد.
- معرف التطبيق: `com.cloudbox.app`.
- اسم التطبيق: `CloudBox 2TB`.
- تم تجهيز استدعاءات API لتقبل `VITE_API_BASE_URL` حتى تتصل نسخة APK بخادم Vercel بدل محاولة الاتصال بعنوان WebView المحلي.
- مجلد `android/` لا يأتي ضمن النسخة الأصلية؛ يجب توليده مرة واحدة بأمر `npx cap add android`.

## قبل البناء
1. ثبّت Node.js LTS و Android Studio مع Android SDK.
2. انسخ `.env.example` إلى `.env`.
3. املأ قيم Supabase وGoogle OAuth الصحيحة. لا تضع `SUPABASE_SERVICE_ROLE_KEY` داخل `.env` الخاص بالواجهة أو داخل APK.
4. انشر مجلد `api/` على Vercel أو الخادم المتوافق الذي تستخدمه، ثم ضع عنوانه الأساسي في `VITE_API_BASE_URL` بدون `/` في النهاية.
5. أضف عنوان التطبيق/إعادة التوجيه المناسب في إعدادات Supabase وGoogle OAuth. تسجيل الدخول عبر Google يحتاج اختباراً خاصاً على Android؛ لا تفترض أن نافذة popup في المتصفح ستعمل تلقائياً داخل APK.

## أوامر البناء
من داخل مجلد المشروع:

```bash
npm ci
npm run android:prepare
```

بعد ذلك افتح مجلد `android/` في Android Studio، وانتظر اكتمال Gradle Sync، ثم أنشئ APK من:

`Build > Build Bundle(s) / APK(s) > Build APK(s)`

أو من الطرفية على macOS/Linux:

```bash
npm run android:debug
```

ملف الاختبار غالباً سيكون في:
`android/app/build/outputs/apk/debug/app-debug.apk`

لإنشاء نسخة Release موقعة وقابلة للتوزيع:
- أنشئ keystore خاصاً بك من Android Studio.
- اضبط signing config في مشروع Android ولا تشارك ملف keystore أو كلمات مروره.
- نفّذ `npm run android:build` بعد ضبط التوقيع.

## متغيرات الخادم (Vercel Environment Variables)
هذه المتغيرات سرية وتوضع في إعدادات الخادم فقط، وليس داخل APK:
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FULLSTACK_PROJECT_REF` (اختياري حسب إعداد الاستعادة)
- `FULLSTACK_RESTORE_API_URL` (اختياري حسب إعداد الاستعادة)

## ملاحظات مهمة قبل مشاركة التطبيق
- APK وحده لا يستضيف قاعدة البيانات أو API؛ يجب أن يظل خادم Vercel وSupabase متاحين.
- لا يمكن بناء APK نهائي من هذا المجلد قبل إدخال إعدادات البيئة، وتجهيز Android SDK، وتوليد مجلد Android.
- راجع صلاحيات الوصول في واجهات API قبل النشر العام. بعض المسارات الحالية تعتمد على `user_id` المرسل من العميل، ولذلك تحتاج مراجعة أمنية وربطاً موثوقاً بجلسة المستخدم قبل استخدامها مع بيانات حقيقية.
