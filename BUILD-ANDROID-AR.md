# بناء CloudBox 2TB إلى APK من الموبايل

## قبل البناء
هذا المشروع يحتاج إعدادات Supabase لكي يعمل تسجيل الدخول والملفات. لا تضع كلمة مرور حسابك أو مفتاح `service_role` داخل التطبيق.

## البناء باستخدام GitHub من متصفح الموبايل
1. أنشئ مستودعًا جديدًا على GitHub وارفع إليه كل ملفات هذا المشروع وفولدر `.github` المخفي.
2. افتح المستودع ثم Settings > Secrets and variables > Actions > New repository secret.
3. أضف الأسرار التالية من إعدادات مشروع Supabase:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. إذا كان تسجيل Google مستخدمًا، أضف أيضًا:
   - `VITE_GOOGLE_CLIENT_ID`
   - `VITE_GOOGLE_AUTH_PROXY`
5. افتح تبويب Actions، اختر `Build CloudBox Android APK` ثم Run workflow.
6. بعد انتهاء البناء بنجاح، افتح نتيجة التشغيل ونزّل Artifact باسم `CloudBox2TB-debug-apk`.
7. فك ضغط الملف على الهاتف، وستجد `app-debug.apk` لتثبيته.

## تنبيهات
- هذا ينتج APK تجريبيًا قابلًا للتثبيت (debug)، وليس إصدار متجر Play موقّعًا.
- يجب أن تكون واجهات API وقاعدة Supabase مستضافة ومتاحة على الإنترنت. بناء APK لا يستضيف الخادم تلقائيًا.
- لا تشارك `SUPABASE_SERVICE_ROLE_KEY` ولا تضعه في أسرار VITE؛ فهو مفتاح خادم سري.
- إذا فشل البناء، أرسل سجل الخطأ للمساعدة في إصلاحه.
