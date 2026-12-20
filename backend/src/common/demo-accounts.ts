// บัญชีทดลองสำหรับผู้เยี่ยมชมเว็บไซต์ (สร้างโดย scripts/seed-demo.ts)
// รหัสผ่านนี้เปิดเผยบนหน้า login โดยตั้งใจ ห้ามใช้กับบัญชีจริง
export const DEMO_PASSWORD = 'Demo1234';

export const DEMO_ADMIN_EMAIL = 'demo.admin@easyapartment.app';
export const DEMO_TENANT_EMAIL = 'demo.tenant@easyapartment.app';

// ผู้เช่าทดลองทุกคนใช้โดเมนนี้
export const DEMO_EMAIL_DOMAIN = '@easyapartment.app';

export function isDemoEmail(email?: string | null): boolean {
  return !!email && email.toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);
}
