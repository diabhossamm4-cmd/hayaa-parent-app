# hayah project API

- **OpenAPI Version:** 3.x
- **Project Title:** hayah project
- **API Version:** 1.0.0
- **Authentication:** Bearer Token (`Authorization: Bearer <token>`)

## Security
المشروع يستخدم **Bearer Authentication** في الـ endpoints المحمية.

---

## General Headers
أغلب الـ endpoints فيها الهيدرز التالية:

- `Accept`
- `Content-Type`
- `Accept-Language`

---

## Parent Endpoints

### 1) Get Families
**GET** `/parent/families`

يعرض بيانات العائلات.

**Query / Headers**
- `Accept`
- `Content-Type`
- `Accept-Language`

**Response**
- `200 OK`

---

### 2) Create Family
**POST** `/parent/families`

ينشئ عائلة جديدة.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 3) Create Client
**POST** `/parent/clients`

ينشئ عميل / طفل جديد.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 4) List Clients
**GET** `/parent/clients`

يعرض قائمة العملاء.

**Query Parameters**
- `per_page`

**Response**
- `200 OK`

---

### 5) Show Client
**GET** `/parent/clients/{id}`

يعرض تفاصيل عميل واحد.

**Example in file**
`/parent/clients/019c014a-2216-7101-b163-c4ba9d3568cb`

**Response**
- `200 OK`

---

### 6) List Session Requests
**GET** `/parent/session-requests`

يعرض طلبات الجلسات.

**Query Parameters**
- `per_page`

**Response**
- `200 OK`

---

### 7) Create Session Request
**POST** `/parent/session-requests`

ينشئ طلب جلسة جديد.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 8) Show Session Request
**GET** `/parent/session-requests/{id}`

يعرض تفاصيل طلب جلسة واحد.

**Example in file**
`/parent/session-requests/019c1003-510f-73c1-997a-7d7e3ef789a3`

**Response**
- `200 OK`

---

### 9) Delete Session Request
**DELETE** `/parent/session-requests/{id}`

يحذف طلب جلسة.

**Example in file**
`/parent/session-requests/019c1084-df64-712c-8ad8-0c94ec183e84`

**Response**
- `200 OK`

---

### 10) List Programs
**GET** `/parent/programms`

يعرض كل البرامج الخاصة بالمستخدم.

**Query Parameters**
- `client_id`
- `program_id`
- `status`
- `per_page`

**Response**
- `200 OK`

---

### 11) Active Programs
**GET** `/parent/programms/active`

يعرض البرامج النشطة أو البرامج التي بها جلسات متبقية.

**Query Parameters**
- `client_id`
- `program_id`
- `per_page`

**Response**
- `200 OK`

---

### 12) Day Use Programs
**GET** `/parent/day-use/programs`

يعرض برامج الـ day use لطلب جلسة واحدة.

**Response**
- `200 OK`

---

## Authentication Endpoints

### 13) Register Parent
**POST** `/parent/register`

تسجيل مستخدم جديد.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 14) Login
**POST** `/login`

تسجيل الدخول.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 15) Profile
**GET** `/profile`

يعرض بيانات المستخدم الحالي.

**Response**
- `200 OK`

---

### 16) Forgot Password
**POST** `/reset/password/email`

إرسال طلب نسيان كلمة المرور.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 17) Reset Password
**POST** `/reset/password`

تنفيذ إعادة تعيين كلمة المرور.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 18) Edit Profile
**POST** `/edit/profile`

تعديل بيانات الملف الشخصي.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

### 19) Refresh Token
**POST** `/refresh`

تحديث الـ access token.

**Response**
- `200 OK`

---

### 20) Update Password
**POST** `/update/password`

تحديث كلمة المرور للمستخدم الحالي.

**Content-Type**
- `multipart/form-data`

**Response**
- `200 OK`

---

## Notes

- الملف لا يحتوي على `servers` معرفة.
- لا توجد `schemas` واضحة داخل `components.schemas`.
- أغلب الـ endpoints ترجع `200` فقط في التعريف الحالي.
- كثير من عمليات الإدخال تستخدم `multipart/form-data`.
- يوجد Bearer auth عام على مستوى الـ API.

---

## Quick Summary

الـ API مقسوم بشكل أساسي إلى قسمين:

1. **Parent domain**
   - families
   - clients
   - session requests
   - programs

2. **Auth / Profile domain**
   - register
   - login
   - profile
   - forgot/reset password
   - edit profile
   - refresh token
   - update password