# Handoff — CMEC E-Borrow App (อัปเดตล่าสุด 18 ธ.ค. 2569)

## เริ่มงานบนเครื่องอื่น (เช่น คอมที่บ้าน)
1. ติดตั้ง Git, Node.js 22.5+, Claude Code
2. `git clone https://github.com/KKP56/cmec-eborrow-app.git` → `cd cmec-eborrow-app` → `npm install` (ล็อกอิน GitHub บัญชี KKP56)
3. `npx.cmd @google/clasp login` ด้วยบัญชี Google ของโปรเจกต์ (เจ้าของ Apps Script "Mecdical Chonburi")
4. เปิด Claude Code ในโฟลเดอร์นี้ แล้วพิมพ์ "อ่าน HANDOFF.md แล้วทำต่อ" — ดูงานค้างที่หัวข้อ "ค้าง (ทำต่อครั้งหน้า)"
- ทุกครั้ง: `git pull` ก่อนเริ่ม, commit + push หลังเสร็จ; อย่าแก้โค้ดใน Apps Script editor บนเว็บ (push ครั้งหน้าจะทับ)

## สถานะปัจจุบัน
- แอปทำงานได้ครบตามแผน: login แยก user/admin, ดูหุ่นว่าง, จองล่วงหน้า (จองแล้วอนุมัติทันที), แจ้งซ่อม, คู่มือ, admin จัดการหุ่น/การจอง/แจ้งซ่อม/ผู้ใช้/สถิติรายเดือน
- Stack: Node.js 22.5+ / Express / `node:sqlite` — รันด้วย `npm start` (พอร์ต 3000, ถ้าไม่ว่างตั้ง `PORT`)
- GitHub: https://github.com/KKP56/cmec-eborrow-app (private, branch `main`) — gh CLI login ค้างไว้บนเครื่องนี้แล้ว (บัญชี KKP56)

## งานล่าสุด (10 พ.ย. 2569 — push แล้ว)
- เปลี่ยนอีโมจิทั้งแอปเป็น **ไอคอนเส้น SVG สีน้ำเงิน** (`ICONS` / `ic()` ใน app.js)
- **เวลาในการจอง**: คอลัมน์ `start_time`/`end_time` (migration อัตโนมัติ, ของเดิม = 08:00–16:30), ตรวจเวลาชนแบบช่วงเวลา, หน้าจองแสดงช่วงเวลาที่ถูกจองแล้ว
- ช่องวันที่/เวลาใช้ตัวเลือกของเบราว์เซอร์ + `color-scheme: light` (ผู้ใช้ไม่เอาตัวเลือกเวลาแบบทำเอง)
- หน้า **จัดการหุ่น** มีแท็บหมวดหมู่ + ตารางแบ่งกลุ่มตามหมวด

## งานล่าสุด (19–24 พ.ย. 2569)
- admin ลบบัญชีผู้ใช้ได้ (`DELETE /api/admin/users/:id` — ห้ามลบตัวเอง/admin คนสุดท้าย)
- สคริปต์สำรองข้อมูล `npm run backup` / `backup-db.bat` (ดู README หัวข้อ "สำรองข้อมูล") — ตั้ง Task Scheduler "CMEC E-Borrow Backup" บนเครื่องนี้แล้ว (ทุกวัน 18:00, เก็บใน `backups/`)
- หน้ารายการหุ่น: ตัวกรอง "ว่าง" ดูตามวัน+เวลา (`/api/items?start&end&startTime&endTime`) และกด "จอง" แล้วกรอกช่วงเวลาให้อัตโนมัติ
- รหัสบัญชีเริ่มต้น admin/user บนเครื่องนี้ถูกเปลี่ยนแล้ว

## เวอร์ชัน Google Sheets + Apps Script (ใช้งานจริงแล้ว 24 พ.ย. 2569)
- ลิงก์ใช้งาน: https://script.google.com/macros/s/AKfycbxxcNv4g2z10U_3zJS3UgSo0sMbz8OeLqY4HCBXrbL-L0XsAUaHBZOkC1w7lls7YrI0wQ/exec
- โปรเจกต์ Apps Script "Mecdical Chonburi" (ผูกกับ Google Sheet ที่เก็บข้อมูล) — Script ID `13VukLylhUSu0dmJu7Cf86TV8ImTqEMZD-jr1T0n_Hle0PuLr9XsQxGP_`
- อัปเดตโค้ดจากเครื่องใหม่: **ถ้ายังไม่เปิดระบบสมาชิก ต้อง `git checkout live-no-rules` ก่อน build (แก้บั๊กให้แก้ทั้ง branch นี้และ main) — build จาก main จะเอาระบบสมาชิกขึ้นไปด้วย** → `npm install` → `node apps-script/build.js --no-data` → สร้าง `apps-script/dist/.clasp.json` = `{"scriptId":"<Script ID>","rootDir":"."}` และ `.claspignore` (SeedData.gs) → `npx.cmd @google/clasp login` → `npx.cmd @google/clasp push --force` → `npx.cmd @google/clasp update-deployment AKfycbxxcNv4g2z10U_3zJS3UgSo0sMbz8OeLqY4HCBXrbL-L0XsAUaHBZOkC1w7lls7YrI0wQ`
- (12 ธ.ค. 2569) Admin ลบหุ่นเกินในแอปแล้ว 5 ตัว (M013, M015, M018, M020, N003) — M016, M017 ยังอยู่ (116 ตัว); ไม่มีฟังก์ชัน removeExtraItems ในโค้ดแล้ว
- (14 ธ.ค. 2569, deployment @15) สถิติ: Top 10 เป็นรายการพร้อมรูปหุ่น; ช่องเบอร์เป็น "เบอร์โทรศัพท์ / เบอร์ภายใน" รับ 4 หลักขึ้นไป (เบอร์ภายในที่ใช้ร่วมกันจะเห็นการจองของกันและกัน); Admin ไม่เห็นเมนู "แจ้งซ่อม" ของผู้ยืม; เมนูผู้ดูแลระบบอยู่เหนือเมนูผู้ยืม, จัดการหุ่นเป็นรายการแรก; หัวข้อช่องในหน้าต่างเป็นตัวหนาสีเข้ม; หน่วยงานเป็นรายการเลือก 19 หน่วยงาน (`DEPTS` ใน app.js) + "อื่นๆ (โปรดระบุ)"; ช่องวัตถุประสงค์เปลี่ยนชื่อเป็น "รายละเอียดเพิ่มเติม" (ไม่มีข้อความตัวอย่าง); หน้าต่าง (จอง ฯลฯ) ล็อกพื้นหลังไม่ให้เลื่อนตาม + หัวหน้าต่างไม่ถูกไอคอนปฏิทินบัง
- งาน 12 ธ.ค. 2569 (deployment @6):
  - `resetAdminPassword` — ลืมรหัส Admin: เปิด Apps Script editor → เลือกฟังก์ชันนี้ → เรียกใช้ → รหัสใหม่อยู่ในบันทึกการดำเนินการ (ไม่ลบข้อมูลอื่น)
  - หน้าจัดการการจอง: ปุ่ม "รายละเอียด" เปิดหน้าต่างข้อมูลการจองครบ (โทรได้จากเบอร์)
  - (เอาออกแล้วใน @16) หน้าต่างจอง: กล่องระเบียบยืม-คืน + ช่องติ๊กยอมรับ
  - หมายเหตุ: `build.js` ลบ `dist/.clasp.json`/`.claspignore` ทุกครั้ง ต้องสร้างใหม่ก่อน push; รัน `update-deployment` ใน PowerShell (Git Bash พัง)
- (18 ธ.ค. 2569, deployment @16) เอากล่องระเบียบยืม-คืน + ช่องติ๊กยอมรับออกจากหน้าต่างจอง (ผู้ใช้สั่ง) — deploy จาก branch `live-no-rules` (= โค้ด @15 + การแก้นี้, ไม่มีระบบสมาชิก); main ก็เอาออกแล้วเช่นกัน
- **ระบบสมาชิก + หน้า login (ทำแล้วใน main แต่ยังไม่ได้อัปเดตขึ้นแอปจริง — แอปจริงเป็น @16 ไม่มีระบบสมาชิก)**
  - ผู้ยืมต้องสมัคร (ชื่อ/หน่วยงาน/เบอร์/ชื่อผู้ใช้/รหัส ≥6) → Admin อนุมัติที่เมนู "สมาชิก" → ล็อกอินจึงจอง/แจ้งซ่อมได้; ดูหุ่นได้โดยไม่ล็อกอิน
  - Sheet: แท็บใหม่ Members (สร้างเอง) + คอลัมน์ member_id ท้าย Bookings/Reports (เพิ่มหัวคอลัมน์เองอัตโนมัติ)
  - หน้า #/login แบบแยกซ้าย-ขวาเหมือนเวอร์ชันแรก (สมาชิก / สมัคร / Admin)
  - ผลเมื่ออัปเดต: ผู้ยืมทุกคนต้องสมัครใหม่; การจองเก่าที่จองด้วยเบอร์ไม่ขึ้นใน "การจองของฉัน" (Admin ยังเห็น)
  - (15 ธ.ค.) ดูใน preview แล้ว: จอกว้าง 1280px แยกซ้าย-ขวา, มือถือ 375px ซ้อนบน-ล่าง ใช้ได้ทั้งหน้า login และสมัคร — ยังไม่ได้ดูบนมือถือจริง
- ค้าง (ทำต่อครั้งหน้า):
  - อัปเดตระบบสมาชิกขึ้นแอปจริง (ผู้ใช้ยังไม่ได้สั่ง) แล้วประกาศให้ผู้ยืมสมัคร
  - Google Sites: ใส่ปุ่มลิงก์ได้เลย; ถ้าจะ "ฝัง" ในหน้า ต้องเพิ่ม `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` ใน doGet ก่อน (ผู้ใช้ยังไม่ได้ตัดสินใจ)
  - ลบหุ่น M016, M017 ในหน้าจัดการหุ่น (ถ้าไม่มีของจริง) → จะเหลือ 114 ตัว
  - ยกเลิกการจอง #14 (A001, 29–30 พ.ย.) ที่ค้างใน "รอรับของ" และลบการจองทดสอบ
  - (ตัดสินใจแล้ว 14 ธ.ค.: ไม่ทำอีเมลแจ้งเตือน — Admin เข้ามาตรวจเอง)
  - (ถ้าต้องการ) บังคับ "จองล่วงหน้า 7 วัน / ยืมไม่เกิน 2 วัน" — ตอนนี้แสดงเป็นข้อความเท่านั้น
  - ปิดระบบเดิมบนเครื่อง (Node + Cloudflare tunnel + Task Scheduler backup)
- อยู่ใน `apps-script/` (ขั้นตอนติดตั้งใน `apps-script/README.md`) — ผู้ใช้เลือก "ผู้ยืมไม่ต้อง login" ใช้ชื่อ/หน่วยงาน/เบอร์โทร, มีแค่บัญชี Admin
- `node apps-script/build.js` → `apps-script/dist/` (มี SeedData.gs ข้อมูลส่วนบุคคล, gitignored)
- ทดสอบ: `node apps-script/test/backend.test.js` (14 ผ่าน) + preview `apps-script-preview` พอร์ต 3100 (Google จำลอง)
- ยังไม่ได้ทดสอบบน Google จริง: สิทธิ์ Drive/แชร์รูป, localStorage ใน iframe ของ Apps Script, ความเร็ว
- เอกสารประเมิน: https://claude.ai/artifact/7RhZC7tqnXMfymLDFu2rou (PDF ใน `docs/`)

## ยังค้าง
- เรื่องย้ายไปเซิร์ฟเวอร์โรงพยาบาล / login ด้วยบัญชีโรงพยาบาล (AD/LDAP หรือ SSO) — พักไว้ รอข้อมูลจาก IT

## สไลด์นำเสนอ (claude.ai, private)
- ภาพรวมโปรเจกต์ 10 หน้า: https://claude.ai/artifact/Uq7MKHDUq8D74d2wmrYbYF
- Interface tour 7 หน้า (ภาพหน้าจอจริง): https://claude.ai/artifact/CzdiupydauP4UWqJqQzbsJ
- ฐานข้อมูลทดสอบในเครื่องมีข้อมูลตัวอย่างจากการถ่ายภาพหน้าจอ — ลบ `data/eborrow.db` ก่อนใช้งานจริง

## ไอเดียที่คุยไว้ (ยังไม่ได้ทำ)
- ตั้ง PM2 ให้แอปเปิดเองตอนบูตเครื่องเซิร์ฟเวอร์
- Dockerfile
- เอาขึ้นโฮสต์ (VPS + Caddy หรือ Railway + Volume ที่ `/app/data`)

## บัญชีเริ่มต้น (ฐานข้อมูลใหม่ — บนเครื่องนี้เปลี่ยนรหัสแล้ว)
- admin / admin1234, user / user1234
