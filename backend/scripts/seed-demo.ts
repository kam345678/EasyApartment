/**
 * ใส่ข้อมูลตัวอย่างสำหรับบัญชีทดลอง (admin + ผู้เช่า + ห้อง + สัญญา + บิล + งานซ่อม)
 *
 * วิธีใช้ (ในโฟลเดอร์ backend):
 *   npm run seed:demo
 *
 * อ่าน MONGO_URI จาก environment หรือไฟล์ backend/.env
 * รันซ้ำได้: จะล้างข้อมูลทดลองชุดเดิมแล้วสร้างใหม่ (ใช้รีเซ็ตเมื่อผู้เยี่ยมชมแก้ข้อมูลไปเยอะ)
 * ข้อมูลจริงที่ไม่เกี่ยวกับบัญชีทดลองจะไม่ถูกแตะ ยกเว้นห้องที่เลขห้องซ้ำกับห้องทดลอง
 */
import 'dotenv/config';
import * as argon2 from 'argon2';
import mongoose, { Types } from 'mongoose';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_PASSWORD,
  DEMO_TENANT_EMAIL,
  isDemoEmail,
} from '../src/common/demo-accounts';

// ---------- ค่าคงที่ (ตรงกับ invoices.service.ts) ----------
const WATER_PRICE = 10;
const ELECTRIC_PRICE = 8;
const SERVICE_FEE = 200;

const SLIP_URL =
  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600';

// สุ่มแบบกำหนดค่าเริ่มต้น เพื่อให้รันกี่ครั้งก็ได้ข้อมูลหน้าตาเดิม
let seed = 20261218;
function rand(min: number, max: number) {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return min + (seed % (max - min + 1));
}

function monthsAgo(n: number, day = 1) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - n, day, 10, 0, 0);
}

function period(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function addDays(d: Date, days: number) {
  return new Date(d.getTime() + days * 86_400_000);
}

const emptyAvatar = { url: null, publicId: null };

// ---------- ห้องพัก ----------
type RoomType = 'standard' | 'deluxe' | 'suite';
const ROOM_TYPES: Record<string, { type: RoomType; price: number; amenities: string[] }> = {
  '01': { type: 'standard', price: 3500, amenities: ['แอร์', 'เตียง', 'ตู้เสื้อผ้า', 'Wi-Fi'] },
  '02': { type: 'standard', price: 3500, amenities: ['แอร์', 'เตียง', 'ตู้เสื้อผ้า', 'Wi-Fi'] },
  '03': { type: 'standard', price: 3500, amenities: ['แอร์', 'เตียง', 'ตู้เสื้อผ้า', 'Wi-Fi'] },
  '04': { type: 'deluxe', price: 4500, amenities: ['แอร์', 'เตียง', 'ตู้เย็น', 'เครื่องทำน้ำอุ่น', 'Wi-Fi'] },
  '05': { type: 'deluxe', price: 4500, amenities: ['แอร์', 'เตียง', 'ตู้เย็น', 'เครื่องทำน้ำอุ่น', 'Wi-Fi'] },
  '06': { type: 'suite', price: 6500, amenities: ['แอร์ 2 เครื่อง', 'เตียงคิงไซส์', 'ตู้เย็น', 'ทีวี', 'ระเบียง', 'Wi-Fi'] },
};
const ROOM_NUMBERS = [1, 2, 3].flatMap((f) =>
  ['01', '02', '03', '04', '05', '06'].map((r) => `${f}${r}`),
);
const SPECIAL_STATUS: Record<string, 'cleaning' | 'maintenance'> = {
  '105': 'cleaning',
  '204': 'maintenance',
};

// ---------- ผู้เช่า ----------
// monthsIn = เช่ามาแล้วกี่เดือน, current = สถานะบิลเดือนล่าสุด
type InvoiceStatus = "pending" | "paid" | "paid_pending_review" | "overdue";
const TENANTS: { email: string; name: string; phone: string; room: string; monthsIn: number; current: InvoiceStatus }[] = [
  { email: DEMO_TENANT_EMAIL, name: 'สมชาย ใจดี', phone: '081-234-5678', room: '101', monthsIn: 8, current: 'pending' },
  { email: 'napat.s@easyapartment.app', name: 'ณภัทร ศรีสุข', phone: '082-345-6789', room: '102', monthsIn: 11, current: 'paid' },
  { email: 'pimchanok.k@easyapartment.app', name: 'พิมพ์ชนก แก้วมณี', phone: '083-456-7890', room: '104', monthsIn: 6, current: 'paid_pending_review' },
  { email: 'thanawat.r@easyapartment.app', name: 'ธนวัฒน์ รุ่งเรือง', phone: '084-567-8901', room: '201', monthsIn: 10, current: 'paid' },
  { email: 'kanokwan.p@easyapartment.app', name: 'กนกวรรณ พรหมมา', phone: '085-678-9012', room: '203', monthsIn: 4, current: 'overdue' },
  { email: 'wichai.t@easyapartment.app', name: 'วิชัย ทองดี', phone: '086-789-0123', room: '205', monthsIn: 9, current: 'paid_pending_review' },
  { email: 'siriporn.m@easyapartment.app', name: 'ศิริพร มีสุข', phone: '087-890-1234', room: '302', monthsIn: 7, current: 'pending' },
  { email: 'krit.c@easyapartment.app', name: 'กฤษณ์ ชัยมงคล', phone: '088-901-2345', room: '306', monthsIn: 12, current: 'paid' },
];

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('ไม่พบ MONGO_URI: ตั้งใน backend/.env หรือส่งเป็น environment variable');
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;
  console.log(`เชื่อมต่อฐานข้อมูล "${db.databaseName}" แล้ว`);

  const users = db.collection('users');
  const rooms = db.collection('rooms');
  const contracts = db.collection('contracts');
  const invoices = db.collection('invoices');
  const maintenances = db.collection('maintenances');

  // ---------- ล้างข้อมูลทดลองชุดเดิม ----------
  const oldDemoUsers = await users
    .find({ email: { $regex: '@easyapartment\\.app$' } })
    .project({ _id: 1, email: 1 })
    .toArray();
  const oldObjIds = oldDemoUsers.filter((u) => isDemoEmail(u.email)).map((u) => u._id);
  const oldIds: unknown[] = [...oldObjIds, ...oldObjIds.map((id) => id.toHexString())];
  const oldRooms = await rooms.find({ roomNumber: { $in: ROOM_NUMBERS } }).project({ _id: 1 }).toArray();
  const oldRoomIds: unknown[] = oldRooms.flatMap((r) => [r._id, r._id.toHexString()]);

  await Promise.all([
    contracts.deleteMany({ $or: [{ tenantId: { $in: oldIds } }, { roomId: { $in: oldRoomIds } }] }),
    invoices.deleteMany({ $or: [{ tenantId: { $in: oldIds } }, { roomId: { $in: oldRoomIds } }] }),
    maintenances.deleteMany({ $or: [{ reportedBy: { $in: oldIds } }, { roomId: { $in: oldRoomIds } }] }),
  ]);
  await users.deleteMany({ _id: { $in: oldObjIds } });
  await rooms.deleteMany({ _id: { $in: oldRooms.map((r) => r._id) } });

  // ---------- ผู้ใช้ ----------
  const passwordHash = await argon2.hash(DEMO_PASSWORD);
  const now = new Date();

  const adminId = new Types.ObjectId();
  await users.insertOne({
    _id: adminId,
    email: DEMO_ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
    refreshTokenHash: null,
    profile: {
      fullName: 'ผู้ดูแลระบบ (ทดลอง)',
      phone: '02-123-4567',
      idCardNumber: null,
      avatar: emptyAvatar,
      birthDate: null,
    },
    createdAt: monthsAgo(13),
    updatedAt: now,
    __v: 0,
  });

  const tenantIds = new Map<string, Types.ObjectId>();
  await users.insertMany(
    TENANTS.map((t, i) => {
      const _id = new Types.ObjectId();
      tenantIds.set(t.email, _id);
      return {
        _id,
        email: t.email,
        passwordHash,
        role: 'tenant',
        refreshTokenHash: null,
        profile: {
          fullName: t.name,
          phone: t.phone,
          idCardNumber: `1-1000-0${String(1000 + i * 137).padStart(4, '0')}-${10 + i}-${i % 10}`,
          avatar: emptyAvatar,
          birthDate: new Date(1990 + i, i % 12, 5 + i),
        },
        createdAt: monthsAgo(t.monthsIn, 1),
        updatedAt: now,
        __v: 0,
      };
    }),
  );

  // ---------- ห้อง ----------
  const roomIds = new Map<string, Types.ObjectId>();
  const roomDocs = ROOM_NUMBERS.map((roomNumber) => {
    const _id = new Types.ObjectId();
    roomIds.set(roomNumber, _id);
    const cfg = ROOM_TYPES[roomNumber.slice(1)];
    const tenant = TENANTS.find((t) => t.room === roomNumber);
    return {
      _id,
      roomNumber,
      floor: Number(roomNumber[0]),
      roomType: cfg.type,
      prices: cfg.price,
      status: tenant ? 'occupied' : SPECIAL_STATUS[roomNumber] ?? 'available',
      currentTenant: tenant ? tenantIds.get(tenant.email)!.toHexString() : null,
      amenities: cfg.amenities,
      lastMeterReading: { water: 0, electric: 0, updatedAt: now },
      createdAt: monthsAgo(13),
      updatedAt: now,
      __v: 0,
    };
  });

  // หมายเหตุ: schema ใช้ Types.ObjectId ซึ่ง Mongoose 9 มองเป็น Mixed (ไม่แปลงชนิดให้)
// จึงเก็บชนิดให้ตรงกับที่แอปบันทึกเอง: id ที่มาจาก request/token เป็น string
// ส่วน id ที่แอปดึงจากเอกสาร (room._id, contract._id) เป็น ObjectId
// ---------- สัญญา + บิล ----------
  const contractDocs: any[] = [];
  const invoiceDocs: any[] = [];

  for (const t of TENANTS) {
    const tenantId = tenantIds.get(t.email)!;
    const roomId = roomIds.get(t.room)!;
    const room = roomDocs.find((r) => r.roomNumber === t.room)!;
    const rent = room.prices;
    const start = monthsAgo(t.monthsIn, 1);
    const contractId = new Types.ObjectId();

    contractDocs.push({
      _id: contractId,
      roomId: roomId.toHexString(),
      tenantId: tenantId.toHexString(),
      type: 'monthly',
      startDate: start,
      endDate: new Date(start.getFullYear() + (t.monthsIn >= 11 ? 2 : 1), start.getMonth(), 1),
      status: 'active',
      financials: { deposit: rent * 2, advancePayment: rent },
      createdAt: start,
      updatedAt: start,
      __v: 0,
    });

    let water = rand(100, 400);
    let electric = rand(1000, 4000);

    // บิลของแต่ละเดือนที่พักครบแล้ว ออกบิลวันที่ 1 ของเดือนถัดไป
    // บิลล่าสุด = เดือนที่แล้ว (ออกเมื่อวันที่ 1 ของเดือนนี้)
    for (let m = t.monthsIn; m >= 1; m--) {
      const billMonth = monthsAgo(m, 1);
      const issuedAt = monthsAgo(m - 1, 1);
      const waterPrev = water;
      const elecPrev = electric;
      water += rand(6, 18);
      electric += rand(90, 260);

      const waterTotal = (water - waterPrev) * WATER_PRICE;
      const electricTotal = (electric - elecPrev) * ELECTRIC_PRICE;
      const grandTotal = rent + SERVICE_FEE + waterTotal + electricTotal;

      const isLatest = m === 1;
      // ผู้เช่าที่ค้างชำระ: เดือนก่อนหน้าก็ค้างด้วย
      const status =
        isLatest ? t.current : t.current === 'overdue' && m === 2 ? 'overdue' : 'paid';

      const clamp = (d: Date) => (d < now ? d : now);
      const paidAt = clamp(addDays(issuedAt, rand(1, 5)));
      const payment: Record<string, unknown> = { status };
      if (status === 'paid') {
        payment.paidAt = paidAt;
        payment.confirmedBy = adminId;
      }
      if (status === 'paid_pending_review') {
        payment.paidAt = paidAt;
        payment.slipUrl = SLIP_URL;
      }

      invoiceDocs.push({
        _id: new Types.ObjectId(),
        contractId,
        roomId,
        tenantId: tenantId.toHexString(),
        billingPeriod: period(billMonth),
        meters: {
          water: { previous: waterPrev, current: water, unitPrice: WATER_PRICE },
          electric: { previous: elecPrev, current: electric, unitPrice: ELECTRIC_PRICE },
        },
        amounts: { rent, waterTotal, electricTotal, serviceFee: SERVICE_FEE, grandTotal },
        payment,
        createdAt: issuedAt,
        updatedAt: status === 'paid' || status === 'paid_pending_review' ? paidAt : issuedAt,
        __v: 0,
      });
    }

    room.lastMeterReading = { water, electric, updatedAt: monthsAgo(0, 1) };
  }

  await rooms.insertMany(roomDocs);
  await contracts.insertMany(contractDocs);
  await invoices.insertMany(invoiceDocs);

  // ---------- งานซ่อม ----------
  const tid = (email: string) => tenantIds.get(email)!;
  const rid = (n: string) => roomIds.get(n)!;
  const maintenanceDocs = [
    {
      reportedBy: tid(DEMO_TENANT_EMAIL), roomId: rid('101'),
      title: 'แอร์ไม่เย็น', description: 'เปิดแอร์แล้วมีแต่ลมออก ไม่เย็นเลย ตั้งแต่เมื่อวานเย็น',
      priority: 'high', status: 'pending', daysAgo: 1, logs: [],
    },
    {
      reportedBy: tid('pimchanok.k@easyapartment.app'), roomId: rid('104'),
      title: 'ก๊อกน้ำในห้องน้ำรั่ว', description: 'ก๊อกอ่างล้างหน้ามีน้ำหยดตลอดเวลา',
      priority: 'medium', status: 'in_progress', daysAgo: 3,
      logs: [{ status: 'in_progress', note: 'ช่างรับเรื่องแล้ว นัดเข้าซ่อมพรุ่งนี้ 10:00', days: 2 }],
    },
    {
      reportedBy: tid('kanokwan.p@easyapartment.app'), roomId: rid('203'),
      title: 'ไฟห้องนอนดับ', description: 'หลอดไฟเพดานห้องนอนไม่ติด ลองเปลี่ยนสวิตช์แล้วก็ไม่ติด',
      priority: 'medium', status: 'pending', daysAgo: 2, logs: [],
    },
    {
      reportedBy: tid('wichai.t@easyapartment.app'), roomId: rid('205'),
      title: 'ท่อน้ำทิ้งตัน', description: 'น้ำในซิงค์ล้างจานระบายช้ามาก มีกลิ่น',
      priority: 'urgent', status: 'in_progress', daysAgo: 1,
      logs: [{ status: 'in_progress', note: 'ช่างกำลังเข้าตรวจสอบ', days: 0 }],
    },
    {
      reportedBy: tid('napat.s@easyapartment.app'), roomId: rid('102'),
      title: 'ประตูห้องปิดไม่สนิท', description: 'ลูกบิดประตูหลวม ล็อกไม่ค่อยติด',
      priority: 'medium', status: 'completed', daysAgo: 20,
      logs: [
        { status: 'in_progress', note: 'รับเรื่องแล้ว', days: 19 },
        { status: 'completed', note: 'เปลี่ยนลูกบิดใหม่เรียบร้อย', days: 17 },
      ],
    },
    {
      reportedBy: tid('krit.c@easyapartment.app'), roomId: rid('306'),
      title: 'เครื่องทำน้ำอุ่นไม่ทำงาน', description: 'เปิดแล้วน้ำไม่อุ่น ไฟสถานะไม่ขึ้น',
      priority: 'high', status: 'completed', daysAgo: 35,
      logs: [
        { status: 'in_progress', note: 'ตรวจพบเบรกเกอร์ตัด', days: 34 },
        { status: 'completed', note: 'เปลี่ยนเบรกเกอร์และทดสอบแล้ว ใช้งานได้ปกติ', days: 33 },
      ],
    },
    {
      reportedBy: tid(DEMO_TENANT_EMAIL), roomId: rid('101'),
      title: 'มุ้งลวดหน้าต่างขาด', description: 'มุ้งลวดหน้าต่างห้องนอนขาด ยุงเข้า',
      priority: 'medium', status: 'completed', daysAgo: 60,
      logs: [{ status: 'completed', note: 'เปลี่ยนมุ้งลวดใหม่แล้ว', days: 57 }],
    },
  ];

  await maintenances.insertMany(
    maintenanceDocs.map((m) => {
      const createdAt = addDays(now, -m.daysAgo);
      const repairLogs = m.logs.map((l) => ({
        _id: new Types.ObjectId(),
        status: l.status,
        note: l.note,
        updatedAt: addDays(now, -l.days),
      }));
      return {
        _id: new Types.ObjectId(),
        reportedBy: m.reportedBy.toHexString(),
        roomId: m.roomId,
        assignedTo: null,
        title: m.title,
        description: m.description,
        priority: m.priority,
        status: m.status,
        images: [],
        repairLogs,
        ...(m.status === 'completed'
          ? { completedAt: repairLogs[repairLogs.length - 1].updatedAt }
          : {}),
        createdAt,
        updatedAt: repairLogs.length ? repairLogs[repairLogs.length - 1].updatedAt : createdAt,
        __v: 0,
      };
    }),
  );

  console.log('สร้างข้อมูลทดลองเรียบร้อย:');
  console.log(`  ผู้ใช้     ${1 + TENANTS.length} (admin 1, ผู้เช่า ${TENANTS.length})`);
  console.log(`  ห้อง       ${roomDocs.length}`);
  console.log(`  สัญญา      ${contractDocs.length}`);
  console.log(`  บิล        ${invoiceDocs.length}`);
  console.log(`  งานซ่อม    ${maintenanceDocs.length}`);
  console.log('');
  console.log(`  Admin:   ${DEMO_ADMIN_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`  ผู้เช่า:  ${DEMO_TENANT_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
