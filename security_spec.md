# Firestore Security Specification (`nejat33`)

## Data Invariants
1. **User Profile Isolation & Role Integrity**: Users may only read and create their own `/users/{userId}` document. Self-assigning `isAdmin` or `isAmbassador` on creation or update is forbidden; only an existing admin (or bootstrapped verified admin `omerawel7@gmail.com`) may modify privilege flags or list all users.
2. **Private Subcollections**: `/users/{userId}/subscriptions/*` and `/users/{userId}/private/*` are readable only by the owning user or an admin, and writable only by an admin.
3. **Personal User Subcollections**: `/users/{userId}/diaryEntries/*`, `favorites/*`, `config/*`, `settings/*`, `usage/*`, `dhikrProgress/*`, `pushDevices/*`, and `subscriptionsByTopic/*` are strictly isolated to `request.auth.uid == userId` with validated field types, HTTPS push endpoints, valid `p256dh`/`auth` key bounds, and size bounds. Admin dashboard config under `/users/{userId}/admin/*` additionally requires `isAdmin()`.
4. **Secret Protection (`config/apiKeys`)**: Secret API keys (`stripeSecretKey`, `stripeWebhookSecret`, `vapidPrivateKey`, `googleAiApiKey`) stored in `/config/apiKeys` are restricted to `isAdmin()` only; only public `/config/siteSettings` is readable by clients.
5. **Draft Content Protection**: Unpublished `/blogPosts/{postId}` (`isPublished != true`) and `/ads/{adId}` (`active != true` for non-admins) are protected from unauthorized public queries.
6. **Public Submissions & Applications**: `/contactSubmissions/{submissionId}` allows public creation with `isRead == false` and bounded strings, but only admins can read/update/delete. `/ambassadorApplications/{appId}` allows signed-in users to create with `userId == request.auth.uid` and `status == 'pending'`, and restricts updates/deletes to admins.
7. **Hatim Community Groups**: `/hatimGroups/{groupId}` enforces `isValidId(groupId)`, bounded strings, and bounded `juzs` array (`size() == 30`) on creation/updates by signed-in users.

## Dirty Dozen Adversarial Payloads
1. **Admin Privilege Escalation (Create)**: `POST /users/{uid}` with `{ email: "attacker@x.com", isAdmin: true }` -> `PERMISSION_DENIED`.
2. **Admin Privilege Escalation (Update)**: `PATCH /users/{uid}` with `{ isAdmin: true, isAmbassador: true }` -> `PERMISSION_DENIED`.
3. **Cross-User PII Read**: Authenticated user A reads `/users/{userB}` -> `PERMISSION_DENIED`.
4. **Unscoped User List Scraping**: Non-admin runs `list /users` -> `PERMISSION_DENIED`.
5. **Secret API Key Exfiltration**: Unauthenticated or non-admin user reads `/config/apiKeys` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Diary**: User creates `/users/{uid}/diaryEntries/{id}` with `{ title: "t", content: "c", createdAt: ..., extraAdminFlag: true }` -> `PERMISSION_DENIED`.
7. **Resource Exhaustion / 1MB String Attack**: User writes 50KB `title` to `/users/{uid}/diaryEntries/{id}` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: User writes `/users/{uid}/favorites/{1500_char_id}` -> `PERMISSION_DENIED`.
9. **Spoofed Ambassador Application**: User A creates `/ambassadorApplications/{id}` with `userId: userB` or `status: "approved"` -> `PERMISSION_DENIED`.
10. **Email Spoofing Admin Bypass**: Token with `email: "omerawel7@gmail.com"` and `email_verified: false` attempts admin write -> `PERMISSION_DENIED`.
11. **Unpublished Blog Scraping**: Unauthenticated user queries `/blogPosts` where `isPublished == false` -> `PERMISSION_DENIED`.
12. **Contact Submission Pre-Read Spoof**: Visitor creates `/contactSubmissions/{id}` with `isRead: true` -> `PERMISSION_DENIED`.
