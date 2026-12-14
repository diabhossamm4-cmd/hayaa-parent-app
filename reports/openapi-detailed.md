# hayah project OpenAPI 1.0.0 — ملخص مفصل

المصدر: `hayah project.openapi (20).json` (OpenAPI 3.0.1). لا توجد `components/schemas` في الملف، لذا الردود غير موثقة هنا.

## جدول مختصر للمسارات (17)

| Method | Path | Summary |
| --- | --- | --- |
| `POST` | `/edit/profile` | edit profile  |
| `POST` | `/login` | login |
| `GET` | `/parent/clients` | index |
| `POST` | `/parent/clients` | store |
| `GET` | `/parent/clients/019c014a-2216-7101-b163-c4ba9d3568cb` | show |
| `GET` | `/parent/day-use/programs` | day use programs for request single session |
| `GET` | `/parent/families` | show |
| `POST` | `/parent/families` | store |
| `GET` | `/parent/programms` | my all progrmms |
| `GET` | `/parent/programms/active` | progrmms with Remaining sessions |
| `POST` | `/parent/register` | register |
| `GET` | `/parent/session-requests` | index |
| `POST` | `/parent/session-requests` | store |
| `GET` | `/parent/session-requests/019c1003-510f-73c1-997a-7d7e3ef789a3` | show |
| `DELETE` | `/parent/session-requests/019c1084-df64-712c-8ad8-0c94ec183e84` | delete |
| `GET` | `/profile` | profile |
| `POST` | `/refresh` | refresh token |
| `POST` | `/reset/password` | reset password callback |
| `POST` | `/reset/password/email` | forget password |
| `POST` | `/update/password` | update password |


## تفاصيل كل مسار

### `POST /edit/profile`
- الوصف: edit profile
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `name[en]` (string, optional)  مثال: `ammar`
  - `name[ar]` (string, optional)  مثال: `عمار`
  - `image` (string, optional)  مثال: `file://C:\Users\ammar\Downloads\gimini 16.png`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /login`
- الوصف: login
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `email` (string, optional) trainer@email.com , parent@email.com , bradtke.justen@example.org مثال: `admin@email.com`
  - `password` (string, optional) 123456 مثال: `123456`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/clients`
- الوصف: index
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  - `per_page` (optional)  مثال: `5`
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /parent/clients`
- الوصف: store
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `first_name[en]` (string, required)  مثال: `ali`
  - `first_name[ar]` (string, required)  مثال: `على`
  - `last_name[en]` (string, required)  مثال: `ahmed`
  - `last_name[ar]` (string, required)  مثال: `احمد`
  - `gender` (string, required) male,female,other مثال: `male`
  - `birth_date` (string, required) date like :: 2006-01-27 مثال: `2006-01-27`
  - `medical_notes[en]` (string, optional)  مثال: ``
  - `medical_notes[ar]` (string, optional)  مثال: ``
  - `skill_level` (string, optional)  مثال: ``
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/clients/019c014a-2216-7101-b163-c4ba9d3568cb`
- الوصف: show
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/day-use/programs`
- الوصف: day use programs for request single session
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/families`
- الوصف: show
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /parent/families`
- الوصف: store
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `family name[ar]` (string, required)  مثال: `عائلة احمد`
  - `family name[en]` (string, required)  مثال: `ahmed family`
  - `notes[ar]` (string, optional)  مثال: `يببيشايلبايايششل`
  - `notes[en]` (string, optional)  مثال: `aSADFSDF`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/programms`
- الوصف: my all progrmms
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  - `client_id` (optional)  مثال: `019ce31c-5d0f-710e-85bf-59ffbb313a78`
  - `program_id` (optional)  مثال: `019ce31c-5f1d-73c6-b07b-74cbb90dbc08`
  - `status` (optional) 'active', 'paused', 'completed' مثال: `active`
  - `per_page` (optional)  مثال: `10`
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/programms/active`
- الوصف: progrmms with Remaining sessions
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  - `client_id` (optional)  مثال: `019ce31c-5d0f-710e-85bf-59ffbb313a78`
  - `program_id` (optional)  مثال: `019ce31c-5f1d-73c6-b07b-74cbb90dbc08`
  - `per_page` (optional)  مثال: `10`
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /parent/register`
- الوصف: register
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `name[en]` (string, optional)  مثال: `ammar`
  - `name[ar]` (string, optional)  مثال: `عمار`
  - `email` (string, optional)  مثال: `a1mr@ma.com`
  - `image` (string, optional)  مثال: ``
  - `password` (string, optional)  مثال: `qweasd`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/session-requests`
- الوصف: index
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  - `per_page` (optional)  مثال: `10`
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /parent/session-requests`
- الوصف: store
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `client_id` (string, required)  مثال: `019ce7db-43e1-730d-8c64-3149190ac010`
  - `program_id` (string, required)  مثال: `019ce7db-45af-704b-9785-c4f41f2130c8`
  - `preferred_start_date` (string, required)  مثال: `17-1-2026`
  - `preferred_end_date` (string, required)  مثال: `17-3-2026`
  - `preferred_time_from` (string, required)  مثال: `13:15:00`
  - `preferred_time_to` (string, required)  مثال: `13:15:00`
  - `requirements[en]` (string, optional)  مثال: ``
  - `requirements[ar]` (string, optional)  مثال: ``
  - `preferred_trainer_id` (string, optional)  مثال: `019ce7db-3149-7188-a67f-9f3ea8a7adf5`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /parent/session-requests/019c1003-510f-73c1-997a-7d7e3ef789a3`
- الوصف: show
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `DELETE /parent/session-requests/019c1084-df64-712c-8ad8-0c94ec183e84`
- الوصف: delete
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `GET /profile`
- الوصف: profile
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `ar`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /refresh`
- الوصف: refresh token
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: ``
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  (لا يوجد requestBody)
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /reset/password`
- الوصف: reset password callback
- الرؤوس:
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `token` (string, optional)  مثال: `kqzmepgrULDLFTIa2YMiijtAcEoERWgrH1vLHuFJIFQcdUQWPbLHmHkRUnqFF4rB`
  - `password` (string, optional)  مثال: `123456`
  - `password_confirmation` (string, optional)  مثال: `123456`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /reset/password/email`
- الوصف: forget password
- الرؤوس:
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: `en`
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `email` (string, optional)  مثال: `wilbert45@example.net`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

### `POST /update/password`
- الوصف: update password
- الرؤوس:
  - `Accept` (optional)  مثال: `application/json`
  - `Content-Type` (optional)  مثال: `application/json`
  - `Accept-Language` (optional)  مثال: ``
- معلمات المسار:
  (لا يوجد)
- معلمات الاستعلام:
  (لا يوجد)
- الطلب (requestBody):
  - Content-Type: `multipart/form-data`
    - الحقول:
  - `current_password` (string, optional)  مثال: `123456`
  - `new_password` (string, optional)  مثال: `qweasdzxc`
  - `new_password_confirmation` (string, optional)  مثال: `qweasdzxc`
- ملاحظات: لا توجد مخططات استجابة موثقة في الملف.

## نواقص وثغرات
- لا توجد `components/schemas` أو نماذج استجابة موثقة.
- بعض المسارات لا تذكر هيكل الاستجابة ولا الأكواد المحتملة.
