# Security Specification — DocMaker Property Hub

## 1. Data Invariants
1. **Default Deny**: Every document path outside explicit match blocks is denied for both reads and writes.
2. **Admin-Only Configuration & Content Writes**: Only verified admins (`KIRANKALGI143@gmail.com` with `email_verified == true` or a document existing at `/admins/{uid}`) may create, update, or delete `siteSettings`, `services`, or `requiredDocuments`.
3. **Public Inquiry Submission & PII Isolation**: Any visitor can `create` a consultation inquiry in `/inquiries/{inquiryId}` only if `status == 'new'`, `createdAt == request.time`, and all fields conform strictly to the blueprint schema. No non-admin user (authenticated or anonymous) may `get`, `list`, `update`, or `delete` any inquiry.
4. **Strict Timestamps & Immutability**: `createdAt` on inquiries is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on update.
5. **Path Hardening**: All document IDs on single-document operations must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Shadow Field Injection on Inquiry Create**: `{ name: "A", phone: "9876543210", serviceNeeded: "A-KHATA", message: "Hi", taxEstimateSummary: "", status: "new", isAdmin: true }` → DENIED (`hasOnly`).
2. **Pre-Completed Status Spoof**: Inquiry created with `status: "completed"` → DENIED (`status == 'new'`).
3. **Forged Client Timestamp**: Inquiry created with `createdAt: "2020-01-01T00:00:00Z"` → DENIED (`createdAt == request.time`).
4. **Unauthorized Inquiry List Scraping**: Non-admin authenticated user calls `list /inquiries` → DENIED (`isAdmin()`).
5. **Unauthorized Inquiry Read (PII Leak)**: Non-admin calls `get /inquiries/{id}` → DENIED (`isAdmin()`).
6. **Email Spoof Attack**: Token with `email: "KIRANKALGI143@gmail.com"` and `email_verified: false` tries to update `siteSettings/main` → DENIED (`email_verified == true`).
7. **Hero Photo Protocol Injection**: Admin sets `heroPhotoUrl: "javascript:alert(1)"` → DENIED (regex `^(https?://|/assets/).+$`).
8. **ID Poisoning**: Creating `/services/` with a 500-char ID or spaces/slashes → DENIED (`isValidId()`).
9. **Oversized String DoS**: Submitting inquiry `message` with 5,000 characters → DENIED (`size() <= 1000`).
10. **Service Shadow Update**: Admin updates `services/{id}` with extra field `extraFlag: true` → DENIED (`hasOnly` & `isValidServiceItem`).
11. **Invalid Service Category**: Creating service with `category: "hacked"` → DENIED (`category in ['core', 'ekhata']`).
12. **Self-Assigned Admin**: Non-admin writes `/admins/{uid}` → DENIED (`allow write: if false`).
