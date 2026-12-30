import { createContext, useContext, useState, useEffect, useCallback, createElement } from 'react';

// English translations keyed by the Arabic source string.
// `t('الأصناف')` returns 'Items' when lang === 'en', otherwise the Arabic string itself.
const EN = {
  // ---- Navigation / shell ----
  'SKM-ERB': 'SKM-ERB',
  'إدارة المخزون': 'Inventory Management',
  'القائمة الرئيسية': 'Main Menu',
  'الأصناف': 'Items',
  'الأرصدة': 'Balances',
  'صرف': 'Issue',
  'استلام': 'Receipt',
  'تحويل': 'Transfer',
  'نقل بين المخازن': 'Warehouse Transfer',
  'جرد فعلي': 'Stock Take',
  'كارت صنف': 'Item Card',
  'التقارير': 'Reports',
  'المستخدمون': 'Users',
  'الملف الشخصي': 'Profile',
  'تسجيل الخروج': 'Log out',
  'أدمن': 'Admin',
  'مستخدم': 'User',
  'مخزن': 'Warehouse',

  // ---- Common actions / buttons ----
  'بحث': 'Search',
  'إضافة': 'Add',
  'حفظ': 'Save',
  'حفظ التغييرات': 'Save changes',
  'إلغاء': 'Cancel',
  'حذف': 'Delete',
  'تعديل': 'Edit',
  'طباعة': 'Print',
  'طباعة السند': 'Print voucher',
  'تصدير': 'Export',
  'تصدير Excel': 'Export to Excel',
  'إغلاق': 'Close',
  'تأكيد': 'Confirm',
  'تحديد الكل': 'Select all',
  'عرض المزيد': 'Load more',
  'متبقٍ': 'remaining',
  'جارٍ التحميل...': 'Loading...',
  'لا توجد بيانات': 'No data',
  'لا توجد حركات في النطاق المحدد': 'No movements in the selected range',
  'الكل': 'All',

  // ---- Auth ----
  'Welcome back': 'Welcome back',
  'Log in to your account': 'Log in to your account',
  "Don't have an account?": "Don't have an account?",
  'Create one': 'Create one',
  'Continue with Google': 'Continue with Google',
  'or': 'or',
  'Email': 'Email',
  'Password': 'Password',
  'Forgot password?': 'Forgot password?',
  'Logging in...': 'Logging in...',
  'Log in': 'Log in',
  'Invalid email or password': 'Invalid email or password',

  // ---- Page titles / subtitles ----
  'الأصناف': 'Items',
  'إدارة أصناف المخزون': 'Manage inventory items',
  'الأرصدة': 'Balances',
  'أرصدة المخزون اللحظية': 'Live inventory balances',
  'صرف': 'Issue',
  'تسجيل عمليات الصرف': 'Record issue transactions',
  'استلام': 'Receipt',
  'تسجيل عمليات الاستلام': 'Record receipt transactions',
  'تحويل': 'Transfer',
  'تحويل بين المواقع داخل المخزن': 'Transfer between locations within a warehouse',
  'نقل بين المخازن': 'Warehouse Transfer',
  'نقل الأصناف بين المخازن': 'Move items between warehouses',
  'جرد فعلي': 'Stock Take',
  'جرد فعلي للأرصدة': 'Physical stock count',
  'كارت صنف': 'Item Card',
  'استعراض حركة صنف معين مع الرصيد الافتتاحي والختامي والجاري': 'View an item movement with opening, running and closing balance',
  'التقارير': 'Reports',
  'تقارير شاملة وإحصائيات': 'Comprehensive reports and statistics',
  'الملف الشخصي': 'Profile',
  'إدارة بيانات حسابك': 'Manage your account',
  'المستخدمون': 'Users',
  'إدارة مستخدمي النظام': 'Manage system users',

  // ---- Common labels ----
  'الكود': 'Code',
  'الوصف': 'Description',
  'الموقع': 'Locator',
  'المخزن': 'Warehouse',
  'الكمية': 'Quantity',
  'الفئة': 'Category',
  'الوحدة': 'UOM',
  'الكمية الحالية': 'Current quantity',
  'التاريخ': 'Date',
  'من تاريخ': 'From date',
  'إلى تاريخ': 'To date',
  'الجهة': 'project',
  'صرف إلى': 'Issue to',
  'استلام من': 'Receipt from',
  'رقم الطلب': 'Order no.',
  'رقم الفاتورة': 'Invoice no.',
  'اسم الطالب/القسم': 'Department',
  'الرصيد': 'Balance',
  'الرصيد الحالي': 'Current balance',
  'الرصيد الافتتاحي': 'Opening balance',
  'الرصيد الختامي': 'Closing balance',
  'إجمالي الوارد': 'Total in',
  'إجمالي الصادر': 'Total out',
  'النوع': 'Type',
  'الحالة': 'Status',
  'المنفذ': 'By',
  'الصنف': 'Item',
  'الصنف (ابحث بالكود أو الوصف)': 'Item (search by code or description)',

  // ---- Stock take ----
  'الجرد': 'Count',
  'الرصيد الدفتري': 'System balance',
  'الكمية الفعلية': 'Counted qty',
  'الفرق': 'Difference',
  'السبب': 'Reason',
  'اعتماد': 'Approve',
  'رفض': 'Reject',
  'تم اعتماد الجرد وتسوية الرصيد تلقائياً': 'Stock take approved and balance auto-adjusted',
  'تم رفض الجرد': 'Stock take rejected',
  'في الانتظار': 'Pending',
  'معتمد': 'Approved',
  'مرفوض': 'Rejected',
  'تمت التسوية': 'Adjusted',
  'لم تتم التسوية': 'Not adjusted',

  // ---- Toasts (movement pages) ----
  'تم تسجيل الصرف': 'Issue recorded',
  'تم تسجيل الاستلام': 'Receipt recorded',
  'تم تسجيل التحويل': 'Transfer recorded',
  'تم تسجيل النقل': 'Warehouse transfer recorded',
  'تم إلغاء الصرف — تم استعادة الرصيد': 'Issue cancelled — balance restored',
  'تم إلغاء الاستلام — تم استعادة الرصيد': 'Receipt cancelled — balance restored',
  'تم إلغاء التحويل — تم استعادة الأرصدة': 'Transfer cancelled — balances restored',
  'تم إلغاء النقل — تم استعادة الأرصدة': 'Warehouse transfer cancelled — balances restored',
  'تم توليد سند الصرف (PDF)': 'Issue voucher generated (PDF)',
  'تم توليد سند الاستلام (PDF)': 'Receipt voucher generated (PDF)',
  'تم توليد سند التحويل (PDF)': 'Transfer voucher generated (PDF)',
  'تم توليد سند النقل (PDF)': 'Warehouse transfer voucher generated (PDF)',
  'تعذر الطباعة': 'Print failed',
  'تعذر الإلغاء': 'Cancel failed',
  'حدث خطأ': 'An error occurred',
  'الرصيد غير كافٍ للصرف': 'Insufficient balance for issue',

  // ---- NoPermission ----
  'لا تملك صلاحية للقيام بهذه العملية': "You don't have permission to perform this action",

  // ---- Language toggle ----
  'العربية': 'العربية',
  'English': 'English',

  // ---- Items page ----
  'صنف': 'items',
  'حذف المحدد': 'Delete selected',
  'استيراد CSV': 'Import CSV',
  'إضافة صنف': 'Add item',
  'ابحث بالكود أو الوصف أو الموقع...': 'Search by code, description or locator...',
  'كل المخازن': 'All warehouses',
  'كل المخازن الفرعية': 'All sub-inventories',
  'تحديد': 'Select',
  'لا توجد أصناف': 'No items',
  'تم حذف الصنف': 'Item deleted',

  // ---- Dashboard ----
  'لوحة المؤشرات': 'Dashboard',
  'نظرة عامة على المخزون والحركات': 'Inventory and movements overview',
  'صرف اليوم': 'Issued today',
  'استلام اليوم': 'Received today',
  'حركة آخر 7 أيام': 'Last 7 days movement',
  'الأصناف الأكثر حركة': 'Most active items',
  'توزيع المخزون حسب المخزن الفرعي': 'Stock distribution by sub-inventory',
  'آخر الحركات': 'Recent movements',
  'لا توجد حركات بعد': 'No movements yet',

  // ---- Balances page ----
  'عدد الأصناف': 'Items count',

  // ---- Stock take page ----
  'تسجيل الأرصدة الفعلية ومقارنتها برصيد النظام واعتماد الفروقات': 'Record actual counts, compare with the system balance and approve differences',
  'المخزن الفرعي': 'Sub-inventory',
  'رصيد النظام': 'System balance',
  'الفرق (تلقائي)': 'Difference (auto)',
  'لا يوجد فرق': 'No difference',
  'زيادة بمقدار': 'Increase by',
  'نقص بمقدار': 'Decrease by',
  'سبب الفرق': 'Difference reason',
  'مثال: تالف / مفقود / خطأ إدخال سابق': 'e.g. damaged / missing / previous entry error',
  'ملاحظات اختيارية': 'Optional notes',
  'جارٍ الحفظ...': 'Saving...',
  'تسجيل الجرد': 'Save count',
  'سجل الجرد': 'Count log',
  'ابحث في سجل الجرد...': 'Search count log...',
  'كل الحالات': 'All statuses',
  'قيد المراجعة': 'Under review',
  'لا توجد عمليات جرد': 'No stock takes',
  'تم تسجيل الجرد': 'Count saved',
  'اختر صنفاً': 'Select an item',
  'أدخل الكمية الفعلية': 'Enter actual quantity',

  // ---- Reports page ----
  'حركات الصرف': 'Issue transactions',
  'حركات الاستلام': 'Receipt transactions',
  'التحويلات الداخلية': 'Internal transfers',
  'النقل بين المخازن': 'Warehouse transfers',
  'أرصدة الأصناف': 'Item balances',
  'الجرد الفعلي': 'Stock take',
  'كشف حركة صنف': 'Item movement report',
  'ملغي': 'Cancelled',
  'ساري': 'Active',
  'استخراج تقارير شاملة عن الحركات والأرصدة والجرد وتصديرها إلى Excel': 'Extract comprehensive reports on movements, balances and stock takes and export to Excel',
  'نطاق التاريخ': 'Date range',
  'كود الصنف': 'Item code',
  'الكود أو جزء منه': 'Code or part of it',
  'تضمين الملغاة': 'Include cancelled',
  'سجل': 'records',
  'إجمالي الكمية': 'Total qty',
  'إجمالي الرصيد': 'Total balance',
  'صافي الفروقات': 'Net differences',
  'لا توجد بيانات مطابقة': 'No matching data',
  'اكتب كود الصنف لعرض كل حركاته': 'Type an item code to show all its movements',
  'لا تملك صلاحية عرض التقارير': "You don't have permission to view reports",

  // ---- Item card page ----
  'تفاصيل الحركة': 'Movement details',
  'حركة': 'movements',

  // ---- Issue / Receipt pages ----
  'تسجيل عمليات صرف المخزون': 'Record inventory issue transactions',
  'تسجيل عمليات استلام المخزون': 'Record inventory receipt transactions',
  'الرصيد المتاح': 'Available balance',
  'الكمية المصروفة': 'Issued qty',
  'الكمية المستلمة': 'Received qty',
  'تتجاوز المتاح': 'Exceeds available',
  'أضف للقائمة': 'Add to list',
  'تاريخ الحركة': 'Transaction date',
  'الجهة (صرف إلى)': 'project (issue to)',
  'الجهة (استلام من)': 'project (receipt from)',
  ' اسم الطالب/القسم': 'Department',
  'اكتب نصاً جديداً لإضافة ملاحظة جديدة': 'Type new text to add a new note',
  'تنفيذ عملية الصرف': 'Execute issue',
  'تنفيذ عملية الاستلام': 'Execute receipt',
  'حركات الصرف': 'Issue transactions',
  'حركات الاستلام': 'Receipt transactions',
  'ابحث في الحركات...': 'Search movements...',
  'لا توجد حركات صرف': 'No issue movements',
  'لا توجد حركات استلام': 'No receipt movements',
  'إلغاء واستعادة': 'Cancel & restore',
  'الجهة المورّدة': 'Supplier',
  'تم تسجيل': 'Recorded',
  'عملية صرف': 'issue transaction(s)',
  'عملية استلام': 'receipt transaction(s)',
  'أدخل كمية صحيحة': 'Enter a valid quantity',
  'رصيد غير كافٍ': 'Insufficient balance',
  'المتاح': 'Available',
  'أضف صنفاً واحداً على الأقل': 'Add at least one item',
  'كمية غير صحيحة للصنف': 'Invalid quantity for item',
  'لا تملك صلاحية الصرف': "You don't have permission to issue",
  'لا تملك صلاحية الاستلام': "You don't have permission to receive",

  // ---- Transfer page ----
  'اختر صنفاً للتحويل': 'Select an item to transfer',
  'أدخل المخزن الرئيسي والموقع والمخزن الفرعي للوجهة': 'Enter the destination warehouse, locator and sub-inventory',
  'نقل صنف من مخزن فرعي إلى آخر داخل المخزن SK02': 'Move an item from one sub-inventory to another within warehouse SK02',
  'الصنف المراد تحويله (ابحث بالكود أو الوصف)': 'Item to transfer (search by code or description)',
  'الكمية المحوّلة': 'Transfer qty',
  'المخزن الرئيسي الوجهة': 'Destination warehouse',
  'المخزن الرئيسي': 'Warehouse',
  'الموقع الوجهة': 'Destination locator',
  'مثال: A08-R01-C02-08.02.01': 'e.g. A08-R01-C02-08.02.01',
  'المخزن الفرعي الوجهة': 'Destination sub-inventory',
  'تنفيذ التحويل': 'Execute transfer',
  'لا تملك صلاحية النقل داخل المخزن': "You don't have permission to transfer within the warehouse",
  'سجل التحويلات': 'Transfer log',
  'لا توجد تحويلات بعد': 'No transfers yet',
  'تم تنفيذ': 'Executed',
  'عملية تحويل': 'transfer(s)',

  // ---- Warehouse transfer page ----
  'لا يمكن النقل لنفس المخزن': 'Cannot transfer to the same warehouse',
  'اختر المخزن الوجهة': 'Select destination warehouse',
  'المخزن المصدر': 'Source warehouse',
  'الكمية المنقولة': 'Transfer qty',
  'نقل صنف من مخزن رئيسي إلى مخزن آخر، ويهبط تلقائياً في منطقة Waiting Area': 'Move an item from one warehouse to another; it auto-lands in the Waiting Area',
  'الصنف المراد نقله (ابحث بالكود أو الوصف)': 'Item to transfer (search by code or description)',
  'سيتم إيداع الأصناف في منطقة': 'Items will be placed in the',
  'داخل مخزن': 'within warehouse',
  'تنفيذ النقل بين المخازن': 'Execute warehouse transfer',
  'لا تملك صلاحية النقل بين المخازن': "You don't have permission to transfer between warehouses",
  'سجل النقل بين المخازن': 'Warehouse transfer log',
  'لا توجد عمليات نقل بين المخازن بعد': 'No warehouse transfers yet',
  'عملية نقل': 'warehouse transfer(s)',
};

const LanguageContext = createContext(null);

const STORAGE_KEY = 'app_lang';

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'ar';
    return localStorage.getItem(STORAGE_KEY) || 'ar';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    const dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  const toggle = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), []);

  const t = useCallback((str) => {
    if (lang === 'ar') return str;
    return EN[str] ?? str;
  }, [lang]);

  return createElement(
    LanguageContext.Provider,
    { value: { lang, setLang, toggle, t, dir: lang === 'en' ? 'ltr' : 'rtl' } },
    children
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}