import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const TITLES = {
  issue: 'سند صرف',
  receipt: 'سند استلام',
  transfer: 'سند تحويل',
  warehouse: 'سند نقل بين المخازن',
};

const APP_NAME = 'SKM-ERB';

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function printVoucher(type, record, opts = {}) {
  const title = TITLES[type] || 'سند';
  const lines = opts.lines && opts.lines.length
    ? opts.lines
    : [[record.code, record.description, record.locator, record.warehouse, record.quantity]];

  const refLabel = type === 'receipt' ? 'رقم الفاتورة' : type === 'issue' ? 'رقم الطلب' : 'رقم العملية';
  const refVal = type === 'receipt'
    ? (record.invoice_number || '-')
    : type === 'issue'
      ? (record.order_number || '-')
      : (record.id ? String(record.id).slice(-6) : '-');

  const partyLabel = type === 'receipt' ? 'استلام من' : type === 'issue' ? 'صرف إلى' : 'الجهة';
  const partyVal = type === 'transfer'
    ? `${record.from_locator} / ${record.from_subinv || record.from_warehouse}  ←  ${record.to_locator} / ${record.to_subinv || record.to_warehouse}`
    : type === 'warehouse'
      ? `${record.from_warehouse}  ←  ${record.to_warehouse}`
      : (record.project || '-');

  const totalQty = lines.reduce((s, l) => s + (Number(l[4]) || 0), 0);
  const now = record.date ? new Date(record.date) : new Date();
  const dateStr = now.toLocaleString('ar');

  const rowsHtml = lines.map((l) =>
    `<tr><td style="border:1px solid #bbb;padding:7px 10px;text-align:center">${esc(l[0])}</td><td style="border:1px solid #bbb;padding:7px 10px">${esc(l[1])}</td><td style="border:1px solid #bbb;padding:7px 10px;text-align:center">${esc(l[2])}</td><td style="border:1px solid #bbb;padding:7px 10px;text-align:center">${esc(l[3])}</td><td style="border:1px solid #bbb;padding:7px 10px;text-align:center;font-weight:700">${esc(l[4])}</td></tr>`
  ).join('');

  const html = `
    <div dir="rtl" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#111;background:#fff;padding:34px;width:760px">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1e3a8a;padding-bottom:14px">
        <div>
          <div style="font-size:26px;font-weight:800;color:#1e3a8a">${APP_NAME}</div>
          <div style="font-size:13px;color:#555;margin-top:2px">نظام إدارة المخزون</div>
        </div>
        <div style="text-align:left">
          <div style="font-size:22px;font-weight:700;background:#1e3a8a;color:#fff;padding:8px 18px;border-radius:8px">${title}</div>
          <div style="font-size:13px;margin-top:6px;color:#444">${dateStr}</div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;margin:18px 0;gap:16px">
        <div style="flex:1"><span style="color:#666;font-size:13px">${refLabel}: </span><b style="font-size:14px">${esc(refVal)}</b></div>
        <div style="flex:2"><span style="color:#666;font-size:13px">${partyLabel}: </span><b style="font-size:14px">${esc(partyVal)}</b></div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px">
        <thead>
          <tr style="background:#eef2f7">
            <th style="border:1px solid #bbb;padding:8px 10px">الكود</th>
            <th style="border:1px solid #bbb;padding:8px 10px">الوصف</th>
            <th style="border:1px solid #bbb;padding:8px 10px">الموقع</th>
            <th style="border:1px solid #bbb;padding:8px 10px">المخزن</th>
            <th style="border:1px solid #bbb;padding:8px 10px">الكمية</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr style="background:#f8fafc;font-weight:700">
            <td colspan="4" style="border:1px solid #bbb;padding:8px 10px;text-align:left">إجمالي الكمية</td>
            <td style="border:1px solid #bbb;padding:8px 10px;text-align:center">${totalQty}</td>
          </tr>
        </tfoot>
      </table>

      ${record.notes ? `<div style="margin-top:14px;font-size:13px"><span style="color:#666">اسم الطالب/القسم: </span>${esc(record.notes)}</div>` : ''}

      <div style="display:flex;justify-content:space-between;margin-top:54px;font-size:13px">
        <div style="text-align:center;width:30%">
          <div style="border-top:1px solid #555;padding-top:6px">أعد السند</div>
          <div style="color:#666;margin-top:2px">${esc(record.created_by_name || '-')}</div>
        </div>
        <div style="text-align:center;width:30%">
          <div style="border-top:1px solid #555;padding-top:6px">المستلم</div>
          <div style="color:#999;margin-top:2px">التوقيع</div>
        </div>
        <div style="text-align:center;width:30%">
          <div style="border-top:1px solid #555;padding-top:6px">الاعتماد</div>
          <div style="color:#999;margin-top:2px">التوقيع</div>
        </div>
      </div>
    </div>`;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-99999px';
  container.style.top = '0';
  container.innerHTML = html;
  document.body.appendChild(container);
  const target = container.firstElementChild;
  try {
    const canvas = await html2canvas(target, { scale: 2, backgroundColor: '#ffffff' });
    const img = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height * pageW) / canvas.width;
    let heightLeft = imgH;
    let position = 0;
    pdf.addImage(img, 'PNG', 0, position, pageW, imgH);
    heightLeft -= pageH;
    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(img, 'PNG', 0, position, pageW, imgH);
      heightLeft -= pageH;
    }
    pdf.save(`${title}-${record.code || 'voucher'}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}