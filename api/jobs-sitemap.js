export default async function handler(req, res) {
  const supabaseUrl = "https://ivjkcfeijykqnivyvhrp.supabase.co";
  const publishableKey = "sb_publishable_Yk6aEZl4A5w17g6hY9MWZw_zK5DRRhM";

  try {
    const endpoint = new URL(supabaseUrl + "/rest/v1/jobs");
    endpoint.searchParams.set("select", "id,title,specialty,status,published_at,updated_at,expires_at");
    endpoint.searchParams.set("status", "eq.published");
    endpoint.searchParams.set("order", "published_at.desc");

    const response = await fetch(endpoint, {
      headers: {
        apikey: publishableKey,
        Authorization: "Bearer " + publishableKey
      }
    });

    if (!response.ok) {
      res.status(502).setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.send("تعذر جلب الوظائف المنشورة لإنشاء خريطة الوظائف.");
    }

    const jobs = await response.json();
    const now = Date.now();
    const urls = jobs
      .filter(job => job.id && !String(job.title || "").includes("للاختبار فقط"))
      .filter(job => !job.expires_at || new Date(job.expires_at).getTime() >= now)
      .map(job => {
        const lastmod = job.updated_at || job.published_at;
        return `  <url>
    <loc>https://alhumairi-platform.vercel.app/job/${encodeURIComponent(job.id)}</loc>
    ${lastmod ? "<lastmod>" + new Date(lastmod).toISOString() + "</lastmod>" : ""}
  </url>`;
      });

    const categoryDefs = [
      { slug: "doctors", terms: ["طبيب", "طبيبة", "دكتور", "طب", "أسنان", "اسنان", "جراحة", "استشاري", "أخصائي", "اخصائي"] },
      { slug: "nursing", terms: ["تمريض", "ممرض", "ممرضة", "ممرضين", "ممرضات", "nurse", "nursing"] },
      { slug: "labs-radiology", terms: ["مختبر", "مختبرات", "تحاليل", "أشعة", "اشعة", "فني مختبر", "فني أشعة", "فني اشعة", "laboratory", "radiology"] },
      { slug: "administrative", terms: ["إداري", "اداري", "إدارة", "ادارة", "محاسب", "استقبال", "سكرتير", "موارد بشرية", "تنسيق", "administrative", "accountant", "reception"] }
    ];
    const categoryUrls = categoryDefs.filter(category => jobs.some(job => {
      if (!job.id || String(job.title || "").includes("للاختبار فقط")) return false;
      if (job.expires_at && new Date(job.expires_at).getTime() < now) return false;
      const text = (String(job.title || "") + " " + String(job.specialty || "")).toLocaleLowerCase("ar");
      return category.terms.some(term => text.includes(term.toLocaleLowerCase("ar")));
    })).map(category => `  <url>
    <loc>https://alhumairi-platform.vercel.app/jobs/${category.slug}</loc>
  </url>`);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}\n${categoryUrls.join("\n")}
</urlset>`;

    res.setHeader("X-Robots-Tag", "index, follow");
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res.status(200).send(xml);
  } catch (error) {
    res.status(500).setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.send("حدث خطأ أثناء إنشاء خريطة الوظائف.");
  }
}
