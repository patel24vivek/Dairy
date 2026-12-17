import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Animal from './models/Animal.js';
import MilkLog from './models/MilkLog.js';
import Customer from './models/Customer.js';
import MilkSale from './models/MilkSale.js';
import Expense from './models/Expense.js';
import ExpenseCategory from './models/ExpenseCategory.js';

dotenv.config();

const animalsSeed = [
  {
    id: 104,
    tag: '#MUR-104',
    name: 'Kalyani',
    breed: 'Murrah',
    parity: 3,
    dim: 62,
    yieldDaily: 16.2,
    yieldAm: 8.8,
    yieldPm: 7.4,
    fat: 7.8,
    snf: 9.2,
    status: 'Milking',
    statusType: 'success',
    stall: 'Bay A-04',
    dob: '14 Aug 2021',
    purchaseDate: '10 Jan 2023',
    purchaseCost: 120000,
    lifetimeYield: 3420,
    lifetimeRevenue: 287280,
    sire: 'Buland-A1 (NDDB Elite)',
    dam: 'Tag #MUR-012 (4,200 L)',
    lastCalving: '26 Aug 2026',
    healthNotes: 'All 4 teats healthy. FMD booster administered 12 Sep 2026.',
  },
  {
    id: 78,
    tag: '#MEH-078',
    name: 'Shama',
    breed: 'Mehsani',
    parity: 2,
    dim: 145,
    yieldDaily: 5.5,
    yieldAm: 2.1,
    yieldPm: 3.4,
    fat: 6.9,
    snf: 8.7,
    status: 'Under Treatment',
    statusType: 'alert',
    stall: 'Bay B-02',
    dob: '02 Mar 2022',
    purchaseDate: '15 May 2024',
    purchaseCost: 95000,
    lifetimeYield: 1840,
    lifetimeRevenue: 154560,
    sire: 'Mehsani-Sardar M-4',
    dam: 'Tag #MEH-008 (3,600 L)',
    lastCalving: '04 Jun 2026',
    healthNotes: 'Mastitis suspect in Rear-Left quarter. Electrical conductivity 6.9 mS/cm. Milk withheld.',
  },
  {
    id: 112,
    tag: '#BAN-112',
    name: 'Ganga',
    breed: 'Banni',
    parity: 4,
    dim: 90,
    yieldDaily: 15.8,
    yieldAm: 8.2,
    yieldPm: 7.6,
    fat: 8.1,
    snf: 9.4,
    status: 'Milking',
    statusType: 'success',
    stall: 'Bay A-02',
    dob: '22 Jan 2020',
    purchaseDate: '18 Feb 2022',
    purchaseCost: 135000,
    lifetimeYield: 4120,
    lifetimeRevenue: 346080,
    sire: 'Kutch-Royal B-1',
    dam: 'Tag #BAN-005 (4,500 L)',
    lastCalving: '29 Jul 2026',
    healthNotes: 'High fat line. Teat condition optimal.',
  },
  {
    id: 45,
    tag: '#JAF-045',
    name: 'Radha',
    breed: 'Jaffarabadi',
    parity: 5,
    dim: 0,
    yieldDaily: 0.0,
    yieldAm: 0.0,
    yieldPm: 0.0,
    fat: 0.0,
    snf: 0.0,
    status: 'Pregnant & Dry',
    statusType: 'info',
    stall: 'Bay C-01',
    dob: '10 Nov 2019',
    purchaseDate: '12 Dec 2021',
    purchaseCost: 125000,
    lifetimeYield: 4890,
    lifetimeRevenue: 410760,
    sire: 'Gir-Bahubali J-9',
    dam: 'Tag #JAF-001 (4,800 L)',
    lastCalving: '15 Dec 2025',
    healthNotes: 'Dry resting period. Pregnancy confirmed: Calving due 20 Nov 2026. High calcium diet active.',
  },
  {
    id: 89,
    tag: '#MUR-089',
    name: 'Champa',
    breed: 'Murrah',
    parity: 2,
    dim: 110,
    yieldDaily: 14.2,
    yieldAm: 7.4,
    yieldPm: 6.8,
    fat: 7.9,
    snf: 8.9,
    status: 'Milking',
    statusType: 'success',
    stall: 'Bay A-06',
    dob: '05 Jul 2022',
    purchaseDate: '14 Sep 2024',
    purchaseCost: 115000,
    lifetimeYield: 1980,
    lifetimeRevenue: 166320,
    sire: 'Buland-A1 (NDDB Elite)',
    dam: 'Tag #MUR-034 (3,900 L)',
    lastCalving: '09 Jul 2026',
    healthNotes: 'Stable mid-lactation yield.',
  },
  {
    id: 33,
    tag: '#SUR-033',
    name: 'Laxmi',
    breed: 'Surti',
    parity: 1,
    dim: 40,
    yieldDaily: 11.5,
    yieldAm: 6.0,
    yieldPm: 5.5,
    fat: 7.4,
    snf: 9.1,
    status: 'Milking',
    statusType: 'success',
    stall: 'Bay B-05',
    dob: '18 Aug 2023',
    purchaseDate: '20 Jan 2025',
    purchaseCost: 88000,
    lifetimeYield: 460,
    lifetimeRevenue: 38640,
    sire: 'Surti-Gaurav S-2',
    dam: 'Tag #SUR-003 (3,200 L)',
    lastCalving: '17 Sep 2026',
    healthNotes: 'First lactation heifer. Approaching peak yield window.',
  },
];

function buildMilkLogsSeed() {
  const logs = [];
  const bufRates = [84, 84, 85, 84, 84, 83, 84, 85, 84, 84, 84, 85, 83, 84, 84, 85, 84, 84, 83, 85, 84, 84, 85, 84, 84, 85, 84];
  const cowRates = [60, 60, 61, 60, 60, 59, 60, 61, 60, 60, 60, 61, 59, 60, 60, 61, 60, 60, 59, 61, 60, 60, 61, 60, 60, 61, 60];

  for (let day = 1; day <= 31; day++) {
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    const date = `2026-10-${dayStr}`;
    const month = '2026-10';

    if (day <= 27) {
      const bRand = (day * 13) % 10;
      logs.push({
        animalType: 'buffalo',
        srNo: day,
        date,
        month,
        dayNumber: day,
        morningMilk: parseFloat((140 + bRand * 1.5 - 5).toFixed(1)),
        eveningMilk: parseFloat((125 + ((bRand * 7) % 10) * 1.2 - 4).toFixed(1)),
        morningFat: parseFloat((7.6 + ((bRand * 3) % 7) * 0.1).toFixed(1)),
        eveningFat: parseFloat((7.4 + ((bRand * 5) % 6) * 0.1).toFixed(1)),
        ratePerLiter: bufRates[day - 1] || 84.0,
        isPending: false,
      });

      const cRand = (day * 17) % 10;
      logs.push({
        animalType: 'cow',
        srNo: day,
        date,
        month,
        dayNumber: day,
        morningMilk: parseFloat((108 + cRand * 1.3 - 4).toFixed(1)),
        eveningMilk: parseFloat((96 + ((cRand * 5) % 8) * 1.1 - 3).toFixed(1)),
        morningFat: parseFloat((4.4 + ((cRand * 3) % 5) * 0.1).toFixed(1)),
        eveningFat: parseFloat((4.2 + ((cRand * 4) % 5) * 0.1).toFixed(1)),
        ratePerLiter: cowRates[day - 1] || 60.0,
        isPending: false,
      });
    } else {
      logs.push({
        animalType: 'buffalo',
        srNo: day,
        date,
        month,
        dayNumber: day,
        morningMilk: null,
        eveningMilk: null,
        morningFat: null,
        eveningFat: null,
        ratePerLiter: 84.0,
        isPending: true,
      });
      logs.push({
        animalType: 'cow',
        srNo: day,
        date,
        month,
        dayNumber: day,
        morningMilk: null,
        eveningMilk: null,
        morningFat: null,
        eveningFat: null,
        ratePerLiter: 60.0,
        isPending: true,
      });
    }
  }
  return logs;
}

const customersSeed = [
  { id: 'CUST-001', name: 'Kailash Sweets (કૈલાશ સ્વીટ્સ)', type: 'Sweet Shop', phone: '94280 44551', address: 'Station Road, Opp. Tower Clock, Main Market', defaultMilk: 'Buffalo (ભેંસનું દૂધ)', defaultRate: 85.0 },
  { id: 'CUST-002', name: 'Banas Chilling Plant (દૂધ સંઘ)', type: 'Dairy Plant', phone: '98250 11234', address: 'GIDC Highway Chilling Center, Bayad Route', defaultMilk: 'Buffalo (ભેંસનું દૂધ)', defaultRate: 84.0 },
  { id: 'CUST-003', name: 'Hotel Darshan (દર્શન હોટેલ)', type: 'Hotel / Restaurant', phone: '98795 22119', address: 'National Highway 48, Near Toll Plaza', defaultMilk: 'Buffalo (ભેંસનું દૂધ)', defaultRate: 85.0 },
  { id: 'CUST-004', name: 'Shrinathji Sweets (શ્રીનાથજી સ્વીટ્સ)', type: 'Sweet Shop', phone: '98242 88990', address: 'Bazar Peth, Mandi Chowk', defaultMilk: 'Buffalo (ભેંસનું દૂધ)', defaultRate: 86.0 },
  { id: 'CUST-005', name: 'Gokul Dham Society (સોસાયટી દૂધ બંધારણ)', type: 'Retail Customers', phone: '99245 33441', address: 'Gokul Dham Residency, Main Gate, 42 Houses', defaultMilk: 'Buffalo (ભેંસનું દૂધ)', defaultRate: 88.0 },
  { id: 'CUST-006', name: 'Ramesh Patel (રમેશભાઈ પટેલ)', type: 'Retail Customer', phone: '98980 55443', address: 'Bungalow No. 12, Shanti Niketan Society', defaultMilk: 'Cow (ગાયનું દૂધ)', defaultRate: 65.0 },
];

const salesSeed = [
  { id: 'SALE-01', customerId: 'CUST-001', date: '2026-10-27', month: '2026-10', milkType: 'Buffalo (ભેંસ)', litres: 120.0, rate: 85.0, totalAmount: 10200, paidAmount: 5100, balanceDue: 5100, notes: 'Paid half cash on delivery, remaining due next Monday' },
  { id: 'SALE-02', customerId: 'CUST-002', date: '2026-10-27', month: '2026-10', milkType: 'Buffalo (ભેંસ)', litres: 240.0, rate: 84.0, totalAmount: 20160, paidAmount: 20160, balanceDue: 0, notes: 'Full payment received via Bank Transfer' },
  { id: 'SALE-03', customerId: 'CUST-003', date: '2026-10-26', month: '2026-10', milkType: 'Buffalo (ભેંસ)', litres: 50.0, rate: 85.0, totalAmount: 4250, paidAmount: 2000, balanceDue: 2250, notes: 'GPay ₹2,000 paid, remaining ₹2,250 on month-end' },
  { id: 'SALE-04', customerId: 'CUST-002', date: '2026-10-26', month: '2026-10', milkType: 'Cow (ગાય)', litres: 180.0, rate: 60.0, totalAmount: 10800, paidAmount: 10800, balanceDue: 0, notes: 'Morning cow milk bulk dispatch (RTGS received)' },
  { id: 'SALE-05', customerId: 'CUST-004', date: '2026-10-25', month: '2026-10', milkType: 'Buffalo (ભેંસ)', litres: 80.0, rate: 86.0, totalAmount: 6880, paidAmount: 3440, balanceDue: 3440, notes: 'Half paid ₹3,440 first, half balance pending' },
  { id: 'SALE-06', customerId: 'CUST-005', date: '2026-10-25', month: '2026-10', milkType: 'Buffalo (ભેંસ)', litres: 85.0, rate: 88.0, totalAmount: 7480, paidAmount: 7480, balanceDue: 0, notes: 'Cash collected by morning delivery boy' },
  { id: 'SALE-07', customerId: 'CUST-006', date: '2026-10-24', month: '2026-10', milkType: 'Cow (ગાય)', litres: 30.0, rate: 65.0, totalAmount: 1950, paidAmount: 0, balanceDue: 1950, notes: 'Milk delivered, full payment due on 1st' },
];

const expenseCategoriesSeed = [
  { id: 'Diesel & Machinery', label: 'Diesel & Fuel', sublabel: 'કસ્ટમ કેટેગરી', isCustom: true },
];

function buildExpensesSeed() {
  const list = [
    { id: 101, date: '2026-10-02', item: 'Tuver Chunni (તુવેર ચૂની)', category: 'Feed & Nutrition', amount: 18500, paidTo: 'Patel Agro Feeds, Anand', paymentMode: 'UPI / GPay', status: 'Paid', notes: '10 bags high-protein tuver chunni' },
    { id: 102, date: '2026-10-05', item: 'Khod - Bhusu (ખોળ અને ભૂસું)', category: 'Feed & Nutrition', amount: 34000, paidTo: 'Kisan Oil Mill & Grain Store', paymentMode: 'Bank Transfer', status: 'Paid', notes: '20 bags cottonseed/mustard cake + wheat straw' },
    { id: 103, date: '2026-10-07', item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew (6 workers)', paymentMode: 'Cash', status: 'Paid', notes: 'Week 1 green fodder harvesting & chaffing' },
    { id: 104, date: '2026-10-08', item: 'Sarso Nu Tel (સરસવનું તેલ)', category: 'Feed & Nutrition', amount: 2400, paidTo: 'Shreeji Grocery & Provisions', paymentMode: 'UPI', status: 'Paid', notes: '15L cold-pressed mustard oil for buffalo coat & digestive fat boost' },
    { id: 105, date: '2026-10-10', item: 'Doctor Fees (પશુ ડૉક્ટર ફી)', category: 'Veterinary & Health', amount: 2500, paidTo: 'Dr. R. K. Mehta (Veterinary Surgeon)', paymentMode: 'Cash', status: 'Paid', notes: 'Routine herd fertility checkup & pregnancy diagnosis (PD)' },
    { id: 106, date: '2026-10-12', item: 'Green Charo (લીલો ચારો)', category: 'Feed & Nutrition', amount: 8500, paidTo: 'Mahadev Fodder Suppliers', paymentMode: 'UPI', status: 'Paid', notes: 'Fresh Napier & Lucerne grass lot (2.5 Tons)' },
    { id: 107, date: '2026-10-14', item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew', paymentMode: 'Cash', status: 'Paid', notes: 'Week 2 harvesting & feeding operations' },
    { id: 108, date: '2026-10-15', item: 'Chain (સાંકળ / પશુ બાંધવાની ચેન)', category: 'Hardware & Maint', amount: 4200, paidTo: 'Ambica Hardware & Steel', paymentMode: 'UPI', status: 'Paid', notes: 'Heavy-duty galvanised tethering chains and O-rings for Shed B stalls' },
    { id: 109, date: '2026-10-16', item: 'Madicin (દવાઓ / સારવાર)', category: 'Veterinary & Health', amount: 3600, paidTo: 'Sanjivani Vet Pharma', paymentMode: 'UPI', status: 'Paid', notes: 'Calcium bolus, mastitis intramammary tubes & deworming doses' },
    { id: 110, date: '2026-10-18', item: 'Bear Charo (બહારનો ચારો)', category: 'Feed & Nutrition', amount: 16000, paidTo: 'Kutch Dry Grass Logistics', paymentMode: 'Bank Transfer', status: 'Paid', notes: 'Dry sorghum & hay stock (4 Tons)' },
    { id: 111, date: '2026-10-20', item: 'Internet Bill (ઇન્ટરનેટ બિલ)', category: 'Utilities & Bills', amount: 1499, paidTo: 'Jio Fiber Broadband', paymentMode: 'Auto-Debit', status: 'Paid', notes: 'High-speed shed fiber internet for IoT collars, milk meter & CCTV' },
    { id: 112, date: '2026-10-22', item: 'Light Bill / Electricity (લાઇટ બિલ)', category: 'Utilities & Bills', amount: 18450, paidTo: 'UGVCL / Electricity Board', paymentMode: 'Net Banking', status: 'Paid', notes: 'Commercial 3-phase power for 2000L Chiller, Milking Parlor & Chaff Cutter' },
    { id: 113, date: '2026-10-25', item: 'Monthly Salary (સ્ટાફનો માસિક પગાર)', category: 'Labor & Salaries', amount: 55000, paidTo: 'Shed Milkers & Permanent Hands', paymentMode: 'Bank Transfer', status: 'Paid', notes: 'Salaries for Ramesh Kumar (Head Milker), Suresh Yadav, and 2 assistants' },
    { id: 114, date: '2026-10-26', item: 'EMI (લોન / સાધન હપ્તા)', category: 'Loans & EMI', amount: 22500, paidTo: 'HDFC Bank Agri Finance', paymentMode: 'Auto-Debit', status: 'Paid', notes: 'Monthly loan installment for Tractor & Chiller tank' },
    { id: 115, date: '2026-10-27', item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew', paymentMode: 'Cash', status: 'Paid', notes: 'Week 4 fodder operations' },
    { id: 116, date: '2026-10-27', item: 'Tuver Chunni (તુવેર ચૂની)', category: 'Feed & Nutrition', amount: 18500, paidTo: 'Patel Agro Feeds', paymentMode: 'UPI', status: 'Paid', notes: 'Second fortnightly feed restock (10 bags)' },
    { id: 117, date: '2026-10-28', item: 'Diesel for Silage Cutter & Tractor (50L)', category: 'Diesel & Machinery', amount: 4750, paidTo: 'Nayara Energy / Highway Bunk', paymentMode: 'UPI / GPay', status: 'Paid', notes: 'Fuel for silage harvesting machine & shed generator' },
  ];

  const otherMonths = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-11', '2026-12'];
  otherMonths.forEach((mId, mIdx) => {
    const pId = (mIdx + 2) * 100;
    list.push(
      { id: pId + 1, date: `${mId}-02`, item: 'Tuver Chunni (તુવેર ચૂની)', category: 'Feed & Nutrition', amount: 18200, paidTo: 'Patel Agro Feeds, Anand', paymentMode: 'UPI / GPay', status: 'Paid', notes: 'Fortnightly feed ration' },
      { id: pId + 2, date: `${mId}-05`, item: 'Khod - Bhusu (ખોળ અને ભૂસું)', category: 'Feed & Nutrition', amount: 33800, paidTo: 'Kisan Oil Mill & Grain Store', paymentMode: 'Bank Transfer', status: 'Paid', notes: 'Concentrate & dry wheat straw' },
      { id: pId + 3, date: `${mId}-07`, item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew', paymentMode: 'Cash', status: 'Paid', notes: 'Harvesting & chaffing wages' },
      { id: pId + 4, date: `${mId}-08`, item: 'Sarso Nu Tel (સરસવનું તેલ)', category: 'Feed & Nutrition', amount: 2400, paidTo: 'Shreeji Grocery & Provisions', paymentMode: 'UPI', status: 'Paid', notes: 'Mustard oil fat booster' },
      { id: pId + 5, date: `${mId}-10`, item: 'Doctor Fees (પશુ ડૉક્ટર ફી)', category: 'Veterinary & Health', amount: 2400, paidTo: 'Dr. R. K. Mehta', paymentMode: 'Cash', status: 'Paid', notes: 'Monthly herd health visit' },
      { id: pId + 6, date: `${mId}-12`, item: 'Green Charo (લીલો ચારો)', category: 'Feed & Nutrition', amount: 8400, paidTo: 'Mahadev Fodder Suppliers', paymentMode: 'UPI', status: 'Paid', notes: 'Fresh green fodder delivery' },
      { id: pId + 7, date: `${mId}-14`, item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew', paymentMode: 'Cash', status: 'Paid', notes: 'Harvesting wages week 2' },
      { id: pId + 8, date: `${mId}-15`, item: 'Chain (સાંકળ / પશુ બાંધવાની ચેન)', category: 'Hardware & Maint', amount: 4100, paidTo: 'Ambica Hardware & Steel', paymentMode: 'UPI', status: 'Paid', notes: 'Tethering maintenance & chains' },
      { id: pId + 9, date: `${mId}-16`, item: 'Madicin (દવાઓ / સારવાર)', category: 'Veterinary & Health', amount: 3500, paidTo: 'Sanjivani Vet Pharma', paymentMode: 'UPI', status: 'Paid', notes: 'Deworming & calcium gel' },
      { id: pId + 10, date: `${mId}-18`, item: 'Bear Charo (બહારનો ચારો)', category: 'Feed & Nutrition', amount: 15800, paidTo: 'Kutch Dry Grass Logistics', paymentMode: 'Bank Transfer', status: 'Paid', notes: 'Dry sorghum & hay lot' },
      { id: pId + 11, date: `${mId}-20`, item: 'Internet Bill (ઇન્ટરનેટ બિલ)', category: 'Utilities & Bills', amount: 1499, paidTo: 'Jio Fiber Broadband', paymentMode: 'Auto-Debit', status: 'Paid', notes: 'Monthly shed internet' },
      { id: pId + 12, date: `${mId}-22`, item: 'Light Bill / Electricity (લાઇટ બિલ)', category: 'Utilities & Bills', amount: 18600, paidTo: 'UGVCL / Electricity Board', paymentMode: 'Net Banking', status: 'Paid', notes: 'Commercial chilling & parlor power' },
      { id: pId + 13, date: `${mId}-25`, item: 'Monthly Salary (સ્ટાફનો માસિક પગાર)', category: 'Labor & Salaries', amount: 55000, paidTo: 'Shed Milkers & Permanent Hands', paymentMode: 'Bank Transfer', status: 'Paid', notes: 'Monthly staff salaries' },
      { id: pId + 14, date: `${mId}-26`, item: 'EMI (લોન / સાધન હપ્તા)', category: 'Loans & EMI', amount: 22500, paidTo: 'HDFC Bank Agri Finance', paymentMode: 'Auto-Debit', status: 'Paid', notes: 'Tractor loan installment' },
      { id: pId + 15, date: `${mId}-27`, item: 'Daily Labour for Cutting Charo (ઘાસ કાપવાની દૈનિક મજૂરી)', category: 'Labor & Salaries', amount: 4800, paidTo: 'Farm Daily Crew', paymentMode: 'Cash', status: 'Paid', notes: 'Week 4 fodder wages' },
      { id: pId + 16, date: `${mId}-28`, item: 'Diesel for Silage Cutter & Tractor (50L)', category: 'Diesel & Machinery', amount: 4900, paidTo: 'Nayara Energy', paymentMode: 'UPI / GPay', status: 'Paid', notes: 'Tractor diesel & cutter fuel' },
      { id: pId + 17, date: `${mId}-29`, item: 'Tuver Chunni (તુવેર ચૂની)', category: 'Feed & Nutrition', amount: 18100, paidTo: 'Patel Agro Feeds', paymentMode: 'UPI', status: 'Paid', notes: 'Second half feed restock' }
    );
  });

  return list;
}

async function seed() {
  await connectDB();

  await Promise.all([
    Animal.deleteMany({}),
    MilkLog.deleteMany({}),
    Customer.deleteMany({}),
    MilkSale.deleteMany({}),
    Expense.deleteMany({}),
    ExpenseCategory.deleteMany({}),
  ]);

  const milkLogsSeed = buildMilkLogsSeed();
  const expensesSeed = buildExpensesSeed();

  await Promise.all([
    Animal.insertMany(animalsSeed),
    MilkLog.insertMany(milkLogsSeed),
    Customer.insertMany(customersSeed),
    MilkSale.insertMany(salesSeed),
    Expense.insertMany(expensesSeed),
    ExpenseCategory.insertMany(expenseCategoriesSeed),
  ]);

  console.log(
    `🌱 Seeded: ${animalsSeed.length} animals, ${milkLogsSeed.length} milk logs, ${customersSeed.length} customers, ${salesSeed.length} sales, ${expensesSeed.length} expenses, ${expenseCategoriesSeed.length} custom categories.`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
