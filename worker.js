// يحوّل طلبات البحث من الموقع إلى سيرفر الأرشيف القديم، ويقدّم باقي ملفات الموقع
const ORIGIN = "http://zezsoft.xyz";

// فقط ملفات البحث مسموحة (لا دخول ولا إضافة ولا حذف)
const ALLOWED = /^\/PSApp\/PsArchive\/get(Family|FF|FGF|NF|NMF|NPNM|NPNGF|PFF|NFGF|NFather|PFgF|GFF|NFNGF|NFNM)\.php$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/PSApp/")) {
      if (request.method !== "POST" || !ALLOWED.test(url.pathname)) {
        return new Response("Not allowed", { status: 403 });
      }
      try {
        const res = await fetch(ORIGIN + url.pathname, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: await request.text(),
        });
        const out = new Response(res.body, { status: res.status });
        out.headers.set("Content-Type", res.headers.get("Content-Type") || "application/json; charset=utf-8");
        out.headers.set("Cache-Control", "no-store");
        return out;
      } catch (e) {
        return new Response(JSON.stringify({ error: "origin_unreachable" }), {
          status: 502, headers: { "Content-Type": "application/json" },
        });
      }
    }

    // باقي الصفحات: ملفات الموقع (index.html, sw.js, icons...)
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  },
};
