// ضع بياناتك هنا — يتم استدعاؤها بعد كل تشغيل للسيرفر المحلي
// عدّل البيانات بالأسفل حسب احتياجك

// بيانات تجريبية للأصناف
await base44.entities.Item.bulkCreate([
  { code: "A001", description: "صنف تجريبي 1", locator: "L1", subinv: "SUB1", category: "عام", uom: "قطعة", warehouse: "SK02", total: 100 },
  { code: "A002", description: "صنف تجريبي 2", locator: "L2", subinv: "SUB1", category: "عام", uom: "قطعة", warehouse: "SK02", total: 50 },
]);

console.log("تم تحميل بيانات الـ seed المحلية بنجاح");