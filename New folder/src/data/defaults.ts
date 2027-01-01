import type { Category, Merchant, Product, StoreState } from '../types/store';
import { DEFAULT_SHIPPING_RATES, EG_GOVS } from './egyptLocations';
import imgSg1008d from '../assets/images/tplink_sg1008d_1798747307396.jpg';
import imgSg1008p from '../assets/images/tplink_sg1008p_1798747308670.jpg';
import imgSg108e from '../assets/images/tplink_sg108e_v2_1798747327722.jpg';
import imgSg105 from '../assets/images/tplink_sg105_1798747309611.jpg';
import imgSg105pe from '../assets/images/tplink_sg105pe_1798747327296.jpg';
import imgSg1016d from '../assets/images/tplink_sg1016d_1798747310422.jpg';
import imgSg1024d from '../assets/images/tplink_sg1024d_v2_1798747327230.jpg';
import imgElsewedyPower from '../assets/images/elsewedy_power_cable_1798747551766.jpg';
import imgElsewedyCat6 from '../assets/images/elsewedy_cat6_cable_1798747552462.jpg';
import imgHikOrange from '../assets/images/hikvision_cat6_orange_1798747552059.jpg';
import imgHikOutdoor from '../assets/images/hikvision_cat6_outdoor_1798747554201.jpg';
import imgLg6000Nano from '../assets/images/ap_lg6000_nano_1798753907732.jpg';
import imgLg6000Tomato from '../assets/images/ap_lg6000_tomato_1798753906923.jpg';
import imgLg6000Nitse from '../assets/images/ap_lg6000_nitse_1798753907860.jpg';
import imgKt412 from '../assets/images/ap_kt412_1798753906776.jpg';
import imgLg7200 from '../assets/images/ap_lg7200_1798753921604.jpg';
import imgKt708 from '../assets/images/ap_kt708_1798753922104.jpg';
import imgSk337 from '../assets/images/ap_sk337_1798753923292.jpg';
import imgRj45Cat5Jar from '../assets/images/acc_rj45_cat5_jar_1798754687854.jpg';
import imgRj45Cat5Bag from '../assets/images/acc_rj45_cat5_bag_1798754722441.jpg';
import imgRj45Cat6Jar from '../assets/images/acc_rj45_cat6_jar_1798754688270.jpg';
import imgRj45Cat6Bag from '../assets/images/acc_rj45_bag_1000_1798754689829.jpg';
import imgCrimpStd from '../assets/images/acc_crimp_std_1798754689167.jpg';
import imgCrimpEz from '../assets/images/acc_crimp_ez_1798754689645.jpg';
import imgCrimpPro from '../assets/images/acc_crimp_pro_1798754722780.jpg';
import imgCrimpMini from '../assets/images/acc_crimp_mini_1798754724691.jpg';
import imgTesterLed from '../assets/images/acc_tester_led_1798754724013.jpg';
import imgTesterPoe from '../assets/images/acc_tester_poe_1798754724439.jpg';
import imgTesterTracker from '../assets/images/acc_tester_tracker_1798754725424.jpg';

export { EG_GOVS, DEFAULT_SHIPPING_RATES };

export const STORAGE_KEY = 'netora_firebase_v10';
export const DEFAULT_WA = '201285598309';
export const DEFAULT_INSTAPAY = '01094093454';
export const DEFAULT_WALLET = '01094093454';
export const DEFAULT_EMAIL = 'support@netora.store';
export const ADMIN_PASS_SHA256 =
  'e2d1094ed62286b7406a1c7495e4ef140a621ad3e09e46917b66e614518466dc';

export const DEFAULT_CATS: Category[] = [
  {
    id: 'ap',
    ar: 'أكسس بوينت',
    en: 'Access Points',
    visible: true,
    subs: [
      ['داخلي', 'Indoor'],
      ['خارجي', 'Outdoor'],
      ['أكسسات مجددة', 'Refurbished APs'],
    ],
  },
  {
    id: 'switches',
    ar: 'سويتشات',
    en: 'Switches',
    visible: true,
    subs: [
      ['سويتشات عادية', 'Standard'],
      ['سويتشات منجمنت', 'Managed'],
      ['سويتشات PoE', 'PoE'],
    ],
  },
  {
    id: 'cables',
    ar: 'كابلات',
    en: 'Cables',
    visible: true,
    subs: [
      ['كابلات كهرباء', 'Power Cables'],
      ['كابلات إيثرنت', 'Ethernet Cables'],
    ],
  },
  {
    id: 'accessories',
    ar: 'إكسسوارات شبكات',
    en: 'Network Accessories',
    visible: true,
    subs: [
      ['آر جيه RJ45', 'RJ45 Connectors'],
      ['أراجات كبس', 'Crimping Tools'],
      ['تيسترات شبكة', 'Cable Testers'],
    ],
  },
];

const PREFERRED_CAT_ORDER = ['ap', 'switches', 'cables', 'accessories'];

function normalizeLegacyCatOrder(cats: Category[]): Category[] {
  const rank = new Map(PREFERRED_CAT_ORDER.map((id, idx) => [id, idx]));
  const ids = cats.map((c) => c.id);
  const swIdx = ids.indexOf('switches');
  const apIdx = ids.indexOf('ap');
  // Migrate stores still carrying the old default order (switches before ap)
  if (swIdx !== -1 && apIdx !== -1 && swIdx < apIdx && swIdx === 0) {
    return [...cats].sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id)! : PREFERRED_CAT_ORDER.length;
      const rb = rank.has(b.id) ? rank.get(b.id)! : PREFERRED_CAT_ORDER.length;
      return ra - rb;
    });
  }
  return cats;
}

export const DEFAULT_MERCHANTS: Merchant[] = [
  {
    id: 's_netora',
    name: 'NetOra Direct',
    city: 'الإسكندرية',
    defaultCondition: 'فرز أول - ضمان 6 شهور',
    defaultPrice: 0,
    defaultStock: 4,
    active: true,
  },
  {
    id: 's_delta',
    name: 'الدلتا للشبكات',
    city: 'القاهرة',
    defaultCondition: 'فرز أول - ضمان 3 شهور',
    defaultPrice: 0,
    defaultStock: 3,
    active: true,
  },
  {
    id: 's_routerhub',
    name: 'روتر هاب تكنو',
    city: 'الجيزة',
    defaultCondition: 'كسر زيرو بالكرتونة - ضمان 6 شهور',
    defaultPrice: 0,
    defaultStock: 2,
    active: true,
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'sw_1',
    name: 'TP-Link TL-SG1008D 8-Port Gigabit Desktop Switch',
    cat: 'switches',
    sub: 'سويتشات عادية',
    price: 1150,
    oldPrice: 1350,
    stock: 8,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش مكتبي 8 منافذ جيجابت 10/100/1000Mbps بسعة تحويل 16Gbps. يدعم التشغيل المباشر Plug & Play بدون إعدادات، تصميم صامت بدون مراوح (Fanless)، مع تقنية Green Ethernet لتوفير الطاقة حتى 80% وإمكانية التثبيت على المكتب أو الحائط.',
    featured: true,
    images: [imgSg1008d, '', '', ''],
  },
  {
    id: 'sw_2',
    name: 'TP-Link TL-SG1008P 8-Port Gigabit PoE+ Switch',
    cat: 'switches',
    sub: 'سويتشات PoE',
    price: 2750,
    oldPrice: 3150,
    stock: 6,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش معدني متين 8 منافذ جيجابت منها 4 منافذ PoE+ متوافقة مع معيار 802.3af/at بقدرة حتى 30 وات للمنفذ وإجمالي 64 وات. مثالي لتشغيل كاميرات المراقبة IP، الأكسس بوينت وهواتف VoIP بسلك شبكة واحد، سعة تحويل 16Gbps وتصميم صامت بدون مراوح.',
    featured: true,
    images: [imgSg1008p, '', '', ''],
  },
  {
    id: 'sw_3',
    name: 'TP-Link TL-SG108E 8-Port Gigabit Easy Smart Switch',
    cat: 'switches',
    sub: 'سويتشات منجمنت',
    price: 1690,
    oldPrice: 1950,
    stock: 7,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش ذكي مُدار (Easy Smart) 8 منافذ جيجابت بهيكل معدني صلب وتبريد صامت. يوفر واجهة ويب لإدارة الشبكة، دعم VLAN لعزل الشبكات، QoS لتحديد أولوية البيانات، مراقبة المنافذ واكتشاف أعطال الكابلات ومنع الـ Loop.',
    featured: true,
    images: [imgSg108e, '', '', ''],
  },
  {
    id: 'sw_4',
    name: 'TP-Link TL-SG105 5-Port Gigabit Desktop Switch',
    cat: 'switches',
    sub: 'سويتشات عادية',
    price: 920,
    oldPrice: 1100,
    stock: 10,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش معدني مدمج 5 منافذ جيجابت 10/100/1000Mbps بسعة تحويل 10Gbps. مثالي للمكاتب الصغيرة والمنازل، تشغيل مباشر Plug & Play بدون مراوح لصوت هادئ تماماً، مع تقنية توفير الطاقة وتصميم معدني متين.',
    featured: false,
    images: [imgSg105, '', '', ''],
  },
  {
    id: 'sw_5',
    name: 'TP-Link TL-SG105PE 5-Port Gigabit Easy Smart PoE+ Switch',
    cat: 'switches',
    sub: 'سويتشات منجمنت',
    price: 3150,
    oldPrice: 3600,
    stock: 5,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش ذكي مُدار 5 منافذ جيجابت بهيكل معدني مع 4 منافذ PoE+ متوافقة مع 802.3af/at (حتى 30 وات لكل منفذ). يدعم ميزة PoE Auto Recovery لإعادة تشغيل الأجهزة العالقة تلقائياً، مع VLAN و QoS وإدارة سهلة عبر المتصفح.',
    featured: true,
    images: [imgSg105pe, '', '', ''],
  },
  {
    id: 'sw_6',
    name: 'TP-Link TL-SG1016D 16-Port Gigabit Rackmount Switch',
    cat: 'switches',
    sub: 'سويتشات عادية',
    price: 2950,
    oldPrice: 3400,
    stock: 5,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش احترافي 16 منفذ جيجابت بسعة تحويل 32Gbps ومعدل تمرير حزم 23.8Mpps. هيكل فولاذي متين قابل للتركيب على المكتب أو داخل الراك (Rackmount)، تصميم صامت بدون مراوح، يدعم Jumbo Frame 10KB وذاكرة عناوين 8K MAC.',
    featured: true,
    images: [imgSg1016d, '', '', ''],
  },
  {
    id: 'sw_7',
    name: 'TP-Link TL-SG1024D 24-Port Gigabit Rackmount Switch',
    cat: 'switches',
    sub: 'سويتشات عادية',
    price: 4150,
    oldPrice: 4650,
    stock: 4,
    condition: 'جديد بالكرتونة - ضمان الوكيل',
    description:
      'سويتش شركات ومؤسسات 24 منفذ جيجابت بسعة تحويل ضخمة 48Gbps ومعدل تمرير 35.7Mpps. هيكل معدني قياسي مناسب للراك (19 بوصة) أو المكتب، تشغيل فوري بدون إعدادات وبدون مراوح لتبريد صامت مع تقنية Green Ethernet.',
    featured: true,
    images: [imgSg1024d, '', '', ''],
  },
  {
    id: 'cb_swd_1',
    name: 'كابل كهرباء السويدي 3×2.5 مم - 100 متر',
    cat: 'cables',
    sub: 'كابلات كهرباء',
    price: 4850,
    oldPrice: 0,
    stock: 0,
    condition: 'أصلي السويدي إلكتريك',
    description:
      'كابل كهرباء مرن 3 طرف نحاس نقي بنسبة 99.99% بمقطع 3×2.5 مم² وطول 100 متر، عزل مزدوج PVC مقاوم للحرارة والرطوبة والاحتكاك، مناسب لتغذية لوحات الشبكات والأحمال العالية.',
    featured: false,
    images: [imgElsewedyPower, '', '', ''],
  },
  {
    id: 'cb_swd_2',
    name: 'كابل شبكة السويدي Cat6 UTP - 305 متر',
    cat: 'cables',
    sub: 'كابلات إيثرنت',
    price: 10900,
    oldPrice: 0,
    stock: 0,
    condition: 'أصلي السويدي إلكتريك',
    description:
      'رول كابل بيانات Cat6 U/UTP بطول 305 متر من السويدي إلكتريك بقياس 23AWG نحاس نقي، يدعم سرعات جيجابت حتى 1000Mbps وتردد 250MHz مع غلاف مقاوم للاشتعال لمشاريع الشبكات وكاميرات المراقبة.',
    featured: false,
    images: [imgElsewedyCat6, '', '', ''],
  },
  {
    id: 'cb_hik_1',
    name: 'كابل شبكة هيكفيجن Cat6 UTP نحاس نقي - 305 متر',
    cat: 'cables',
    sub: 'كابلات إيثرنت',
    price: 9800,
    oldPrice: 0,
    stock: 0,
    condition: 'أصلي Hikvision',
    description:
      'بوكس كابل إيثرنت هيكفيجن Cat6 U/UTP نحاس صافي (Pure Solid Copper) بطول 305 متر، مثالي لمسافات نقل الطاقة PoE الطويلة وكاميرات المراقبة IP وشبكات الجيجابت، اجتاز اختبارات Fluke للأداء المستقر.',
    featured: false,
    images: [imgHikOrange, '', '', ''],
  },
  {
    id: 'cb_hik_2',
    name: 'كابل هيكفيجن خارجي Cat6 FTP ضد الماء - 305 متر',
    cat: 'cables',
    sub: 'كابلات إيثرنت',
    price: 6400,
    oldPrice: 0,
    stock: 0,
    condition: 'أصلي Hikvision - خارجي',
    description:
      'بكرة كابل شبكة خارجي معزول (FTP Shielded) بغلاف PE مقاوم للمياه وأشعة الشمس UV بطول 305 متر، مزود بطبقة فويل حماية ضد التشويش لتوصيلات الأكسس بوينت الخارجية وكاميرات المراقبة.',
    featured: false,
    images: [imgHikOutdoor, '', '', ''],
  },
  {
    id: 'ref_lg6000_nano',
    name: 'LG 6000 NANO (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 480,
    oldPrice: 600,
    stock: 50,
    condition: 'استيراد كوري - سوفت نانو',
    description:
      'أكسس بوينت كوري LG 6000 مجدد ومفحوص فنياً مزود بسوفت نانو (NanoStation M2 / AirOS). يدعم التحكم الكامل في الإرسال والاستقبال، تحديد السرعات ومراقبة الإشارة RSSI لربط المسافات وتوزيع الواي فاي بكفاءة عالية.',
    featured: true,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 480, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 495, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 510, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgLg6000Nano, '', '', ''],
  },
  {
    id: 'ref_lg6000_tomato',
    name: 'LG 6000 TOMATO (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 450,
    oldPrice: 580,
    stock: 50,
    condition: 'استيراد كوري - سوفت توماتو',
    description:
      'أكسس بوينت كوري LG 6000 مجدد مزود بسوفت توماتو (Tomato) الخفيف والمستقر جداً. ممتاز لتوزيع الواي فاي داخل المنازل والمكاتب وتشغيل وضع Bridge أو Access Point بثبات عالٍ وتحمل للضغط.',
    featured: false,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 450, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 465, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 480, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgLg6000Tomato, '', '', ''],
  },
  {
    id: 'ref_lg6000_nitse',
    name: 'LG 6000 NITSE (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 490,
    oldPrice: 620,
    stock: 50,
    condition: 'استيراد كوري - سوفت نتس',
    description:
      'أكسس بوينت كوري LG 6000 مجدد مزود بسوفت نتس (NITSE) المعدل ليتوافق بسهولة مع سيرفرات المايكروتك وشبكات التوزيع. يتميز بثبات قوي في البث والاستقبال وإدارة مرنة للمستخدمين.',
    featured: false,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 490, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 505, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 520, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgLg6000Nitse, '', '', ''],
  },
  {
    id: 'ref_kt412',
    name: 'KT 412 (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 1150,
    oldPrice: 1390,
    stock: 50,
    condition: 'استيراد كوري - فرز أول',
    description:
      'أكسس بوينت كوري قوي KT 412 من فئة الأجهزة الاحترافية للإرسال الرئيسي والاستقبال لمسافات طويلة. يتحمل ضغط العمل الشاق في الكافيهات والمكاتب ويدعم سوفت DD-WRT / OpenWrt بثبات عالٍ ومعدل نقل بيانات ممتاز.',
    featured: true,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 1150, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 1180, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 1200, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgKt412, '', '', ''],
  },
  {
    id: 'ref_lg7200',
    name: 'LG 7200 (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 650,
    oldPrice: 790,
    stock: 50,
    condition: 'استيراد كوري - فرز أول',
    description:
      'أكسس بوينت كوري LG 7200 مجدد ومفحوص فنياً بذاكرة أكبر ومعالج أقوى من إصدارات LG 6000. مناسب للتوزيع المكثف وتغطية المساحات الواسعة والعمل المتواصل دون تهنيج.',
    featured: true,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 650, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 670, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 690, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgLg7200, '', '', ''],
  },
  {
    id: 'ref_kt708',
    name: 'KT 708 (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 790,
    oldPrice: 980,
    stock: 50,
    condition: 'استيراد كوري - فرز أول',
    description:
      'أكسس بوينت كوري KT 708 مجدد مثالي للاستقبال والبث وإعادة التوزيع مع دعم ممتاز لخاصية VLAN لعزل المشتركين والتوافق مع المايكروتك لإظهار الماكات والآيبيهات بسلاسة.',
    featured: false,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 790, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 815, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 840, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgKt708, '', '', ''],
  },
  {
    id: 'ref_sk337',
    name: 'SK 337 (مجدد)',
    cat: 'ap',
    sub: 'أكسسات مجددة',
    price: 380,
    oldPrice: 480,
    stock: 50,
    condition: 'استيراد كوري - فرز أول',
    description:
      'أكسس بوينت كوري SK 337 بتصميم أنيق ومدمج واقتصادي جداً. مثالي للاستخدام المنزلي كموزع واي فاي عبر كابل الشبكة أو ضمن أنظمة الهوت سبوت والبرودباند الخفيفة.',
    featured: false,
    isRefurbished: true,
    sellers: [
      { id: 's_netora', name: 'NetOra Direct', price: 380, stock: 25, condition: 'فرز أول - ضمان 6 شهور', city: 'الإسكندرية' },
      { id: 's_delta', name: 'الدلتا للشبكات', price: 395, stock: 15, condition: 'فرز أول - ضمان 3 شهور', city: 'القاهرة' },
      { id: 's_routerhub', name: 'روتر هاب تكنو', price: 410, stock: 10, condition: 'كسر زيرو - ضمان 6 شهور', city: 'الجيزة' },
    ],
    images: [imgSk337, '', '', ''],
  },
  {
    id: 'acc_rj45_cat5_jar',
    name: 'برطمان آر جيه RJ45 Cat5e (100 قطعة)',
    cat: 'accessories',
    sub: 'آر جيه RJ45',
    price: 110,
    oldPrice: 140,
    stock: 25,
    condition: 'جديد - عبوة 100 قطعة',
    description:
      'برطمان بلاستيك عملي يحتوي على 100 كونكتور RJ45 Cat5e (8P8C) شفاف بنحاسات مطلية بالذهب لمقاومة الأكسدة وضمان توصيل مستقر وسرعات شبكة ثابتة، مثالي للفنيين وأعمال الصيانة اليومية.',
    featured: false,
    images: [imgRj45Cat5Jar, '', '', ''],
  },
  {
    id: 'acc_rj45_cat5_bag',
    name: 'كيس آر جيه RJ45 Cat5e (1000 قطعة)',
    cat: 'accessories',
    sub: 'آر جيه RJ45',
    price: 650,
    oldPrice: 780,
    stock: 15,
    condition: 'جديد - عبوة جملة 1000 قطعة',
    description:
      'كيس جملة محكم الغلق يحتوي على 1000 كونكتور RJ45 Cat5e شفاف 8P8C بسنون مطلية بالذهب لتوصيل ممتاز وثبات في النقل، خيار اقتصادي ممتاز لشركات الشبكات والمقاولين ومشاريع الكاميرات.',
    featured: false,
    images: [imgRj45Cat5Bag, '', '', ''],
  },
  {
    id: 'acc_rj45_cat6_jar',
    name: 'برطمان آر جيه RJ45 Cat6 (100 قطعة)',
    cat: 'accessories',
    sub: 'آر جيه RJ45',
    price: 240,
    oldPrice: 295,
    stock: 20,
    condition: 'جديد - عبوة 100 قطعة',
    description:
      'برطمان يحتوي على 100 كونكتور RJ45 Cat6 شفاف عالي الجودة مصمم لأسلاك Cat6 السميكة (23AWG)، يدعم سرعات جيجابت وتمرير مستقر لإشارة PoE مع سنون ثلاثية مطلية بالذهب لضمان أفضل تلامس.',
    featured: true,
    images: [imgRj45Cat6Jar, '', '', ''],
  },
  {
    id: 'acc_rj45_cat6_bag',
    name: 'كيس آر جيه RJ45 Cat6 (1000 قطعة)',
    cat: 'accessories',
    sub: 'آر جيه RJ45',
    price: 1150,
    oldPrice: 1350,
    stock: 12,
    condition: 'جديد - عبوة جملة 1000 قطعة',
    description:
      'كيس جملة كبير يحتوي على 1000 كونكتور RJ45 Cat6 (8P8C) بجودة احترافية لتركيبات الجيجابت وكاميرات المراقبة IP، مصمم ليتحمل الكبس المحكم دون كسر مع سنون مطلية بالذهب عالية الاعتمادية.',
    featured: true,
    images: [imgRj45Cat6Bag, '', '', ''],
  },
  {
    id: 'acc_crimp_std',
    name: 'أراجة كبس RJ45 / RJ11 عادية',
    cat: 'accessories',
    sub: 'أراجات كبس',
    price: 165,
    oldPrice: 210,
    stock: 18,
    condition: 'جديد - خامة معدن',
    description:
      'أراجة كبس عملية متعددة الاستخدامات لكبس آر جيه الشبكة RJ45 وخطوط التليفون RJ11 (6P/8P)، مزودة بسكينة قطع وتقشير مدمجة ومقبض مريح مانع للانزلاق للاستخدام اليومي السريع.',
    featured: false,
    images: [imgCrimpStd, '', '', ''],
  },
  {
    id: 'acc_crimp_ez',
    name: 'أراجة كبس Pass-Through (EZ) كات 5 / كات 6',
    cat: 'accessories',
    sub: 'أراجات كبس',
    price: 390,
    oldPrice: 460,
    stock: 14,
    condition: 'جديد - EZ Pass-Through',
    description:
      'أراجة كبس مخصصة لآر جيه Open/Pass-Through (EZ) لكابلات Cat5e و Cat6، تقص أطراف الأسلاك الزائدة تلقائياً مع الكبس بدقة متناهية وتوفر وقت التركيب وتضمن ترتيب الألوان بدون أخطاء.',
    featured: true,
    images: [imgCrimpEz, '', '', ''],
  },
  {
    id: 'acc_crimp_pro',
    name: 'أراجة كبس احترافية Ratchet معدن ثقيل',
    cat: 'accessories',
    sub: 'أراجات كبس',
    price: 480,
    oldPrice: 560,
    stock: 12,
    condition: 'جديد - فولاذ مقوى',
    description:
      'أراجة كبس ثقيلة بنظام تروس (Ratchet) متكامل وقفل تحرير أمان، هيكل فولاذي مقوى مع مقابض مطاطية سميكة لكبس محكم ومتوازن لآر جيه RJ45 / RJ11 / RJ12 في المشاريع الكبيرة والعمل الشاق.',
    featured: true,
    images: [imgCrimpPro, '', '', ''],
  },
  {
    id: 'acc_crimp_mini',
    name: 'أراجة كبس مدمجة مع مقشرة وقاطعة كابلات',
    cat: 'accessories',
    sub: 'أراجات كبس',
    price: 270,
    oldPrice: 320,
    stock: 16,
    condition: 'جديد - حجم مدمج',
    description:
      'أراجة كبس مدمجة خفيفة الوزن سهلة الحمل في شنطة الفنيين، تجمع بين الكبس وتقشير الغلاف الخارجي وقص الأسلاك بدقة لكابلات Cat5e و Cat6 مع قبضة مريحة مضادة للانزلاق.',
    featured: false,
    images: [imgCrimpMini, '', '', ''],
  },
  {
    id: 'acc_tester_led',
    name: 'تيستر شبكة RJ45 / RJ11 ليد (Master + Remote)',
    cat: 'accessories',
    sub: 'تيسترات شبكة',
    price: 195,
    oldPrice: 250,
    stock: 20,
    condition: 'جديد - قطعتان',
    description:
      'جهاز اختبار كابلات الشبكة والتليفون الكلاسيكي المكون من قطعتين منفصلتين (رئيسي وريموت) مع مؤشرات LED مرقمة من 1 إلى 8 لكشف القطع أو القفلة أو عكس ترتيب الأطراف بسهولة وسرعة.',
    featured: false,
    images: [imgTesterLed, '', '', ''],
  },
  {
    id: 'acc_tester_poe',
    name: 'تيستر كابلات شبكة ديجيتال + فحص PoE',
    cat: 'accessories',
    sub: 'تيسترات شبكة',
    price: 950,
    oldPrice: 1150,
    stock: 10,
    condition: 'جديد - شاشة LCD ملونة',
    description:
      'تيستر شبكات ذكي بشاشة LCD ملونة يعرض خريطة توصيل الأطراف Wiremap ويفحص وجود جهد PoE ونوعه (802.3af/at) وقيمة الفولت والأطراف الناقلة للطاقة بدقة عالية لفنيي الكاميرات والأكسس بوينت.',
    featured: true,
    images: [imgTesterPoe, '', '', ''],
  },
  {
    id: 'acc_tester_tracker',
    name: 'تيستر وتتبع كابلات احترافي (Tone & Probe)',
    cat: 'accessories',
    sub: 'تيسترات شبكة',
    price: 850,
    oldPrice: 990,
    stock: 10,
    condition: 'جديد - جهاز تتبع وفحص',
    description:
      'طقم تتبع وفحص كابلات الشبكة والتليفون الاحترافي المكون من مرسل إشارة صوتية ومستقبل تتبع حساس، مثالي لتمييز كابل محدد داخل حزمة أسلاك أو راك مزدحم مع فحص استمرارية الأطراف.',
    featured: true,
    images: [imgTesterTracker, '', '', ''],
  },
];

export function createDefaultState(): StoreState {
  return {
    lang: 'ar',
    theme: 'light',
    splashMedia: '',
    splashEnabled: false,
    splashBlend: true,
    announcement: {
      enabled: true,
      style: 'dark',
      ar: 'شحن لجميع المحافظات · ضمان واستبدال على جميع الأجهزة · الدفع عند الاستلام أو InstaPay',
      en: 'Fast shipping across Egypt · Warranty on all devices · Cash on Delivery & InstaPay',
    },
    hero: {
      enabled: true,
      kickerAr: 'بنية شبكات عالية الاعتمادية',
      kickerEn: 'Enterprise Connectivity',
      titleAr: 'أجهزة شبكات احترافية لبنية تحتية موثوقة',
      titleEn: 'Enterprise-Grade Networking Hardware, Built to Last',
      subAr:
        'تشكيلة منتقاة من السويتشات، الأكسس بوينت، والأكسسات المجددة فرز أول مع فحص فني وضمان حقيقي في مصر.',
      subEn:
        'Curated selection of Gigabit & PoE switches, Indoor/Outdoor Access Points, and tested Grade-A refurbished gear across Egypt.',
      ctaAr: 'تصفح الأجهزة',
      ctaEn: 'Browse Catalog',
      image: '',
    },
    trustStrip: {
      enabled: true,
      items: [
        {
          titleAr: 'شحن لجميع المحافظات',
          titleEn: 'Nationwide Shipping',
          subAr: 'توصيل سريع وآمن إلى القاهرة والجيزة والإسكندرية وباقي المحافظات.',
          subEn: 'Fast, protected delivery across Cairo, Giza, Alexandria, and all governorates.',
        },
        {
          titleAr: 'فحص فني وضمان حقيقي',
          titleEn: 'Bench-Tested & Warrantied',
          subAr: 'كل جهاز جديد أو مجدد يمر بفحص أداء ومنافذ قبل الشحن.',
          subEn: 'Every new and refurbished unit passes port & throughput testing before dispatch.',
        },
        {
          titleAr: 'دفع مرن عند الاستلام أو إلكتروني',
          titleEn: 'Flexible Payment Options',
          subAr: 'ادفع نقداً عند الاستلام أو عبر InstaPay والمحفظة الإلكترونية.',
          subEn: 'Pay Cash on Delivery, or transfer directly via InstaPay and E-Wallet.',
        },
      ],
    },
    appearance: {
      accent: 'sky',
      radius: 'balanced',
      gridCols: 3,
      sidebarDefaultOpen: true,
      showStockCount: true,
      showDiscountBadge: true,
      showQuickBuy: true,
      showSearchInToolbar: true,
    },
    paymentSettings: {
      codEnabled: true,
      instapayEnabled: true,
      walletEnabled: true,
      noteAr: 'يرجى إرسال صورة إيصال التحويل عبر واتساب بعد تأكيد الطلب.',
      noteEn: 'Please share the transfer screenshot on WhatsApp after confirming your order.',
    },
    footer: {
      taglineAr: 'متخصصون في السويتشات والأكسس بوينت وكابلات الشبكات في مصر.',
      taglineEn: 'Specialists in Switches, Access Points, and Networking Cables across Egypt.',
      showPhones: true,
      showEmail: true,
      showWhatsAppBtn: true,
      showAdminLink: true,
    },
    shipping: {
      mode: 'recipient',
      freeThreshold: 0,
      rates: { ...DEFAULT_SHIPPING_RATES },
    },
    store: {
      name: 'NetOra',
      whatsapp: DEFAULT_WA,
      email: DEFAULT_EMAIL,
      currencyAr: 'ج.م',
      currencyEn: 'EGP',
      instapay: DEFAULT_INSTAPAY,
      wallet: DEFAULT_WALLET,
    },
    cats: structuredClone(DEFAULT_CATS),
    merchants: structuredClone(DEFAULT_MERCHANTS),
    products: structuredClone(DEFAULT_PRODUCTS),
    cart: [],
    orders: [],
    address: {
      name: '',
      phone: '',
      govId: 'alex',
      area: 'العامرية أول',
      details: '',
    },
    payMethod: 'cod',
    payRef: '',
  };
}

export function mergeState(base: StoreState, incoming: Partial<StoreState>): StoreState {
  const mergedTrustItems =
    Array.isArray(incoming.trustStrip?.items) && incoming.trustStrip!.items.length === 3
      ? ([
          { ...base.trustStrip.items[0], ...incoming.trustStrip!.items[0] },
          { ...base.trustStrip.items[1], ...incoming.trustStrip!.items[1] },
          { ...base.trustStrip.items[2], ...incoming.trustStrip!.items[2] },
        ] as StoreState['trustStrip']['items'])
      : base.trustStrip.items;

  return {
    ...base,
    ...incoming,
    announcement: { ...base.announcement, ...(incoming.announcement || {}) },
    hero: { ...base.hero, ...(incoming.hero || {}) },
    trustStrip: {
      ...base.trustStrip,
      ...(incoming.trustStrip || {}),
      items: mergedTrustItems,
    },
    appearance: { ...base.appearance, ...(incoming.appearance || {}) },
    paymentSettings: { ...base.paymentSettings, ...(incoming.paymentSettings || {}) },
    footer: { ...base.footer, ...(incoming.footer || {}) },
    shipping: {
      ...base.shipping,
      ...(incoming.shipping || {}),
      rates: { ...base.shipping.rates, ...(incoming.shipping?.rates || {}) },
    },
    store: { ...base.store, ...(incoming.store || {}) },
    address: { ...base.address, ...(incoming.address || {}) },
    cats: Array.isArray(incoming.cats)
      ? normalizeLegacyCatOrder(
          incoming.cats.map((c) => {
            const defAcc = DEFAULT_CATS.find((d) => d.id === 'accessories');
            const subs =
              c.id === 'accessories' &&
              (!Array.isArray(c.subs) || c.subs.length === 0) &&
              defAcc
                ? defAcc.subs
                : c.subs;
            return { ...c, subs, visible: c.visible !== false };
          })
        )
      : base.cats,
    merchants: Array.isArray(incoming.merchants)
      ? incoming.merchants.map((m) => ({ ...m, active: m.active !== false }))
      : base.merchants,
    products: (() => {
      if (!Array.isArray(incoming.products)) return base.products;
      const defaultById = new Map(DEFAULT_PRODUCTS.map((dp) => [dp.id, dp]));
      const legacyRemovedIds = new Set(['ap_1', 'ap_2', 'ref_1', 'cb_1', 'cb_2']);
      const kept = incoming.products.filter((p) => !legacyRemovedIds.has(p.id));
      const existingIds = new Set(kept.map((p) => p.id));

      // Fill studio photo (and 50-pc refurbished stock) onto default entries if they have no uploaded image yet
      const enriched = kept.map((p) => {
        const dp = defaultById.get(p.id);
        const hasAnyImg = Array.isArray(p.images) && p.images.some(Boolean);
        if (dp && !hasAnyImg) {
          return {
            ...p,
            images: dp.images,
            description:
              p.description && p.description.length > 90 ? p.description : dp.description,
            condition: p.condition || dp.condition,
            ...(dp.isRefurbished
              ? {
                  stock: dp.stock,
                  sellers:
                    Array.isArray(p.sellers) && p.sellers.length > 0 ? p.sellers : dp.sellers,
                }
              : {}),
          };
        }
        return p;
      });

      // Ensure all default switches, cables, refurbished APs, and accessories exist
      const missingDefaults = DEFAULT_PRODUCTS.filter((dp) => !existingIds.has(dp.id));
      return [...enriched, ...missingDefaults];
    })(),
  };
}

export function loadLocalState(): StoreState {
  const def = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.products) || !Array.isArray(saved.cats)) {
      return def;
    }
    return mergeState(def, saved);
  } catch {
    return def;
  }
}

export function saveLocalState(state: StoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
