// บัญชีทดลองสำหรับผู้เยี่ยมชม ต้องตรงกับ backend/src/common/demo-accounts.ts
// และถูกสร้างใน database ด้วยคำสั่ง `npm run seed:demo` ในโฟลเดอร์ backend
export const DEMO_ACCOUNTS = [
  {
    role: "admin",
    label: "ผู้ดูแลระบบ",
    description: "จัดการห้อง สัญญา บิล และงานซ่อม",
    email: "demo.admin@easyapartment.app",
    password: "Demo1234",
  },
  {
    role: "tenant",
    label: "ผู้เช่า",
    description: "ดูบิล ชำระเงิน และแจ้งซ่อม",
    email: "demo.tenant@easyapartment.app",
    password: "Demo1234",
  },
] as const;
