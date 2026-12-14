# مقارنة OpenAPI (hayah project.openapi 20) مع `src/api/parent.ts` وطبقة الـ Store

## ملخص سريع
- ملف الـ OpenAPI يعرّف **17 مساراً أساسية** (تسجيل، بروفايل، أسر، أطفال، طلبات جلسات، برامج).
- `src/api/parent.ts` يغطي كل هذه المسارات بعد التعديلات الأخيرة، ويضيف مسارات **غير موثقة في الـ spec** (فواتير، مدفوعات، تقدم، تقييمات، دعوات، إشعارات، لوحة معلومات).
- طبقة الـ store تعتمد على المسارات الإضافية بشكل واسع، ما يعني أن التطبيق يعتمد على وظائف خارج الـ spec الحالي.

## تغطية المسارات
### مسارات مذكورة في الـ OpenAPI ومغطّاة في الكود
`/login`, `/refresh`, `/profile`, `/edit/profile`, `/update/password`, `/reset/password/email`, `/reset/password`,  
`/parent/register`, `/parent/families` (GET/POST), `/parent/clients` (GET/POST/GET {id}),  
`/parent/session-requests` (GET/POST/GET {id}/DELETE), `/parent/programms`, `/parent/programms/active`, `/parent/day-use/programs`.

### مسارات موجودة في الكود وغير مذكورة في الـ OpenAPI (امتدادات)
`/parent/invoices`, `/parent/payments`, `/parent/progress`, `/parent/ratings`,  
`/parent/invitations`, `/parent/notifications`, `/parent/dashboard`.

## اعتماد الـ Store على المسارات غير الموثقة
- `paymentsSlice` ← `/parent/invoices`, `/parent/payments`
- `progressSlice` ← `/parent/progress`
- `ratingsSlice` ← `/parent/ratings`
- `invitationsSlice` ← `/parent/invitations`
- `notificationsSlice` ← `/parent/notifications`
- `requestsSlice`, `paymentsSlice`, `progressSlice` يستوردون `parentApi` مباشرةً.

## مخاطر حالية
- غياب `components/schemas` في الـ spec يجعل شكل الردود غير موثّق؛ الأنواع في الكود مبنية على افتراضات.
- اعتماد الـ store على مسارات غير موثقة قد يسبب كسر التطبيق إذا تم الالتزام الصارم بالـ spec أو تغيّر الـ backend.

## 5 اقتراحات عملية
1. **توسيع الـ OpenAPI** ليشمل المسارات الإضافية المستخدمة فعلياً (invoices, payments, progress, ratings, invitations, notifications, dashboard) مع نماذج طلب/استجابة واضحة.
2. **إضافة `components/schemas`** (SessionRequest, Invoice, Payment, ProgressReport, Rating, Invitation, Notification) لضبط الـ typing بين الكود والـ backend.
3. **توثيق الامتدادات في الكود**: تعليق/JSDoc بجوار المسارات غير الموثقة في `parent.ts` يوضح أنها خارج الـ spec الحالي ويربط بالملف المحدّث لاحقاً.
4. **اختبارات عقدية (contract tests)** باستخدام `swagger-client` أو مشابه للتحقق من تطابق `src/api/parent.ts` مع الـ spec عند الـ CI.
5. **توحيد الواردات والأنواع** بعد تحديث الـ spec: تعريف Types مستقرة لكل endpoint واستيراد `parentApi`/`apiClient` كـ named imports لتقليل تحذيرات lint وضمان التوافق.

## افتراضات
- سيتم تحديث الـ backend أو الـ spec ليغطي نفس سطح الوظائف الحالي.
- الاستجابات غير موثقة حالياً؛ سيتم تعريفها ضمن الـ schemas المقترحة.
