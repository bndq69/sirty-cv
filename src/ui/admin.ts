import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

export function renderAdminPage(authenticated: boolean): string {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>لوحة التحكم — سيرتي</title>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    .admin-wrap { max-width: 1120px; margin: 28px auto 60px; padding-inline: 20px; }
    .login-card {
      max-width: 400px;
      margin: 70px auto;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 24px;
      display: grid;
      gap: 14px;
    }
    .field-input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--bg);
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }
    .table-wrap {
      overflow-x: auto;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
    }
    table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    th, td {
      padding: 11px 12px;
      border-bottom: 1px solid var(--line-soft);
      text-align: start;
      vertical-align: top;
    }
    th { background: var(--surface-alt); font-weight: 700; white-space: nowrap; }
    tr:last-child td { border-bottom: none; }
    .badge {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
    }
    .b-pending { background: var(--warn-bg); color: var(--warn); }
    .b-approved { background: var(--accent-soft); color: var(--accent); }
    .b-expired { background: var(--err-bg); color: var(--err); }
    .actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .sm-btn { min-height: 34px; padding: 0 10px; font-size: 12px; }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/"><span class="brand-ar">سيرتي</span><span class="brand-en">Admin</span></a>
      ${authenticated ? `<button class="lang-btn" id="logoutBtn" type="button">تسجيل الخروج</button>` : `<a class="btn-secondary" href="/">← الرئيسية</a>`}
    </div>
  </header>

  <main class="admin-wrap">
    ${
      !authenticated
        ? `
      <form class="login-card" id="loginForm">
        <h1 style="margin:0;font-size:22px">دخول لوحة الإدارة</h1>
        <div id="loginErr" class="notice-box notice-err" style="display:none"></div>
        <label for="pw">كلمة المرور</label>
        <input class="field-input" id="pw" type="password" required autocomplete="current-password" />
        <button class="btn-primary" type="submit">دخول</button>
      </form>
      <script>
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = document.getElementById('loginErr');
          err.style.display = 'none';
          const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: document.getElementById('pw').value }),
          });
          if (res.ok) { location.reload(); return; }
          const data = await res.json().catch(() => ({}));
          err.textContent = data.error || 'كلمة المرور غير صحيحة';
          err.style.display = 'block';
        });
      </script>
    `
        : `
      <div class="toolbar">
        <div>
          <h1 style="margin:0;font-size:24px">الطلبات الحالية</h1>
          <p style="margin:2px 0 0;color:var(--muted);font-size:13.5px">الطلبات غير المفعّلة تُحذف بعد 72 ساعة، والمفعّلة تُحذف تلقائيًا بعد انتهاء الصلاحية.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn-secondary sm-btn" id="refreshBtn" type="button">تحديث</button>
          <button class="btn-secondary sm-btn" id="cleanupBtn" type="button">تشغيل تنظيف المنتهي</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>الاسم / التواصل</th>
              <th>القالب</th>
              <th>الحالة</th>
              <th>المتبقي</th>
              <th>الإنشاء / الانتهاء</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody id="ordersBody">
            <tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">جاري التحميل...</td></tr>
          </tbody>
        </table>
      </div>

      <script>
        const STATUS_AR = { pending: 'في انتظار التفعيل', approved: 'مفعّل', expired: 'منتهي' };
        function fmtDate(ms) {
          if (!ms) return '—';
          return new Date(ms).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' });
        }
        function esc(s) {
          return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
        }
        async function loadOrders() {
          const tbody = document.getElementById('ordersBody');
          const res = await fetch('/api/admin/orders');
          if (res.status === 401) { location.reload(); return; }
          const data = await res.json();
          const rows = data.orders || [];
          if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">لا توجد طلبات حاليًا.</td></tr>';
            return;
          }
          tbody.innerHTML = rows.map((o) => {
            const link = location.origin + '/order/' + o.token;
            const waText = encodeURIComponent('أهلًا ' + (o.fullName || '') + '، تم تفعيل طلب سيرتي الخاص بك.\\nيمكنك التعديل وتحميل PDF وWord (3+3) لمدة 72 ساعة من هنا:\\n' + link);
            const cleanPhone = (o.phone || '').replace(/\\D/g, '');
            const waHref = cleanPhone ? 'https://wa.me/' + cleanPhone + '?text=' + waText : '';
            return '<tr>' +
              '<td><strong>' + esc(o.fullName) + '</strong><br><span style="color:var(--muted);font-size:12px" class="ltr-iso">' + esc(o.email || o.phone) + '</span>' + (o.hasPhoto ? ' <span style="font-size:11px;color:var(--accent)">• صورة</span>' : '') + '</td>' +
              '<td><span class="ltr-iso">' + esc(o.template) + '</span></td>' +
              '<td><span class="badge b-' + esc(o.status) + '">' + (STATUS_AR[o.status] || esc(o.status)) + '</span></td>' +
              '<td class="ltr-iso">PDF: ' + o.pdf_downloads_left + '/3<br>DOCX: ' + o.docx_downloads_left + '/3</td>' +
              '<td style="font-size:12px">أنشئ: ' + fmtDate(o.created_at) + '<br>ينتهي: ' + fmtDate(o.expires_at) + '</td>' +
              '<td><div class="actions">' +
                (o.status === 'pending' ? '<button class="btn-primary sm-btn" data-approve="' + esc(o.token) + '">تفعيل</button>' : '') +
                '<a class="btn-secondary sm-btn" href="/order/' + esc(o.token) + '" target="_blank">فتح</a>' +
                '<button class="btn-secondary sm-btn" data-copy="' + esc(link) + '">نسخ الرابط</button>' +
                (waHref ? '<a class="btn-wa sm-btn" href="' + waHref + '" target="_blank" rel="noopener">رد واتساب</a>' : '') +
                '<button class="btn-danger" data-delete="' + esc(o.token) + '">حذف</button>' +
              '</div></td>' +
            '</tr>';
          }).join('');

          tbody.querySelectorAll('[data-approve]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              btn.disabled = true;
              await fetch('/api/admin/orders/' + btn.getAttribute('data-approve') + '/approve', { method: 'POST' });
              loadOrders();
            });
          });
          tbody.querySelectorAll('[data-delete]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              if (!confirm('حذف الطلب وبياناته نهائيًا؟')) return;
              await fetch('/api/admin/orders/' + btn.getAttribute('data-delete'), { method: 'DELETE' });
              loadOrders();
            });
          });
          tbody.querySelectorAll('[data-copy]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              try {
                await navigator.clipboard.writeText(btn.getAttribute('data-copy'));
                btn.textContent = 'تم النسخ';
                setTimeout(() => btn.textContent = 'نسخ الرابط', 1500);
              } catch {}
            });
          });
        }
        document.getElementById('refreshBtn').addEventListener('click', loadOrders);
        document.getElementById('cleanupBtn').addEventListener('click', async () => {
          const res = await fetch('/api/admin/cleanup', { method: 'POST' });
          const data = await res.json();
          alert('تم حذف ' + (data.deletedPending || 0) + ' غير مفعّل و' + (data.deletedExpired || 0) + ' منتهي.');
          loadOrders();
        });
        document.getElementById('logoutBtn').addEventListener('click', async () => {
          await fetch('/api/admin/logout', { method: 'POST' });
          location.reload();
        });
        loadOrders();
      </script>
    `
    }
  </main>
</body>
</html>`;
}
