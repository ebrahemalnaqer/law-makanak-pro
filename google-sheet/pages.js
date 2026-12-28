// بيعمل صفحة حقيقية لكل مشكلة ودرس ومجال، عربي وإنجليزي، عشان جوجل يقراها من غير جافاسكريبت.
// وبيعمل sitemap.xml وrobots.txt و404.html. بيشغله build.js لوحده.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = 'https://law-makanak.pages.dev';
const FILES = ['i18n', 'data', 'course', 'cases/sales', 'cases/marketing', 'cases/pricing', 'cases/money', 'cases/team', 'cases/partners', 'cases/idea', 'levels', 'en/cases', 'en/course'];
const FIT = { good: ['مناسب', 'Suitable'], dep: ['حسب الظروف', 'It depends'], bad: ['مخاطرة', 'Risky'] };
const TOPICS = ['idea', 'pricing', 'marketing', 'sales', 'money', 'team', 'partners'];
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const end = t => /[.؟?!]$/.test(t) ? t : t + '.';
const cut = t => t.length <= 155 ? t : t.slice(0, 155).replace(/\s+\S*$/, '') + '...';

function load(root) {
  const root_ = { lang: 'ar', dataset: {} };
  const box = vm.createContext({ document: { documentElement: root_ }, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null } });
  for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(root, f + '.js'), 'utf8'), box, { filename: f });
  vm.runInContext('pairAll()', box);
  return { ...vm.runInContext('({ CASES, CATS, COURSE, TR })', box) };
}

module.exports = function build(root, out) {
  const { CASES, CATS, COURSE, TR } = load(root), urls = [];
  // كل صفحة ليها مسار واحد، والإنجليزي نفس المسار بعد /en.
  const makePages = en => {
    const L = (a, e) => en ? e : a, tr = x => { if (en && !TR.has(x) && /[\u0600-\u06ff]/.test(x)) throw Error('ناقص ترجمة: ' + x); return esc(en ? TR.get(x) ?? x : x); };
    const at = p => (en ? '/en' : '') + p, topic = k => tr(CATS[k][0]);
    const play = id => `/?case=${id}&lang=${L('ar', 'en')}`;
    const page = (p, title, desc, main, type = 'website') => {
      const url = SITE + at(p), full = `${title} | ${L('لو مكانك', 'Your Call')}`;
      const ld = type === 'article' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: title.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)), inLanguage: L('ar', 'en'), mainEntityOfPage: url, image: SITE + '/cover.png', author: { '@type': 'Person', name: 'Ebrahem Alnaqer', url: 'https://www.linkedin.com/in/ebraheemalnaqer/' } }).replace(/</g, '\\u003c')}</script>\n` : '';
      const html = `<!DOCTYPE html>
<html lang="${L('ar', 'en')}" dir="${L('rtl', 'ltr')}">
<head>
<meta charset="utf-8">
<title>${full}</title>
<meta name="description" content="${desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="${SITE + p}">
<link rel="alternate" hreflang="en" href="${SITE}/en${p}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/cover.png">
<meta property="og:url" content="${url}">
${ld}<script>try{var t=(JSON.parse(localStorage.getItem('real-business-cases'))||{}).theme}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lalezar&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/style.css">
</head>
<body class="read">
<div id="wrap">
<header><a href="/?lang=${L('ar', 'en')}"><b>${L('لو مكانك', 'Your Call')}</b><small>${L('مشاكل بيزنس حقيقية، قرر إنت', 'Real problems, you decide')}</small></a><nav aria-label="${L('الأقسام', 'Sections')}"><a href="${at('/library/')}">${L('كل المشاكل والدروس', 'All problems and lessons')}</a><a href="${(en ? '' : '/en') + p}" lang="${L('en', 'ar')}">${L('English', 'عربي')}</a></nav></header>
<main class="stack">
${main}
</main>
<footer><span>${L('من عمل', 'Made by')} Ebrahem Alnaqer</span><a href="https://www.linkedin.com/in/ebraheemalnaqer/" target="_blank" rel="noopener" lang="en">LinkedIn</a></footer>
</div>
</body>
</html>
`;
      const dir = path.join(out, at(p)); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
      if (!en) urls.push(p);
    };
    const crumbs = k => `<p class="kick"><a href="${at('/library/')}">${L('كل المجالات', 'All topics')}</a> / <a href="${at(`/topics/${k}/`)}">${topic(k)}</a></p>`;
    const cta = (id, t) => `<a class="btn main" href="${play(id)}">${t}</a>`;
    const list = (items, path_) => `<ul class="src">${items.map(([id, t]) => `<li><a href="${at(`${path_}/${id}/`)}">${tr(t)}</a></li>`).join('')}</ul>`;
    const casesOf = k => CASES.filter(c => c.cat === k).map(c => [c.id, c.title]);
    const lessonsOf = k => COURSE[k].lessons.map((l, i) => [`${k}-${i + 1}`, l.t]);
    const others = (all, id) => { const i = all.findIndex(x => x[0] === id); return [1, 2, 3].map(n => all[(i + n) % all.length]); };

    for (const c of CASES) page(`/problems/${c.id}/`, tr(c.title), esc(cut(en ? TR.get(c.setup) : c.setup)), `${crumbs(c.cat)}
<h1>${tr(c.title)}</h1>
<p class="story">${tr(c.setup)}</p>
<h2>${tr(c.ask)}</h2>
<ul class="stack tight">${c.options.map(o => `<li class="card">${tr(o.t)}</li>`).join('')}</ul>
${cta(c.id, L('حلها بنفسك الأول', 'Solve it yourself first'))}
<h2>${L('إيه اللي حصل؟', 'What happened?')}</h2>
<p class="co">${tr(c.company)}</p><p class="mute">${tr(c.year)}</p>
<p><b>${L('الشركة اختارت:', 'The company chose:')}</b> ${tr(c.options[c.did].t)}</p>
<p>${tr(c.story)}</p>
<div class="fig"><strong><bdi${!en || TR.get(c.big)?.includes('←') ? ' dir="rtl"' : ''}>${tr(c.big)}</bdi></strong><span>${tr(c.bigL)}</span></div>
<p>${tr(c.result)}</p>
<h2>${tr(c.cause.q)}</h2>
<p><b>${end(tr(c.cause.right))}</b> ${tr(c.cause.why)}</p>
<h2>${L('كل حل ينفع إمتى؟', 'When does each option work?')}</h2>
<p class="mute">${L('ده تحليلنا، مش كلام المصدر.', "This is our analysis, not the source's.")}</p>
<div class="stack tight">${c.options.map(o => `<div class="card sol ${o.fit}"><div class="tags"><em>${L(...FIT[o.fit])}</em></div><b>${tr(o.t)}</b><p>${tr(o.n)}</p></div>`).join('')}</div>
<h2>${L('لو الظروف اتغيرت', 'If the conditions change')}</h2>
<p><b>${tr(c.twist.q)}</b> ${end(tr(c.twist.right))} ${tr(c.twist.why)}</p>
<h2>${L('الدرس', 'The lesson')}</h2>
<p class="story"><b>${tr(c.lesson)}</b></p><p>${tr(c.apply)}</p>
<h2>${L('المصدر', 'Source')}</h2>
<ul class="src">${c.src.map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener"><bdi>${tr(x.t)}</bdi></a></li>`).join('')}</ul>
<h2>${L('مشاكل تانية في', 'More problems in')} ${topic(c.cat)}</h2>
${list(others(casesOf(c.cat), c.id), '/problems')}`, 'article');

    for (const k of TOPICS) {
      COURSE[k].lessons.forEach((l, i) => page(`/lessons/${k}-${i + 1}/`, tr(l.t), esc(cut(en ? TR.get(l.b) : l.b)), `${crumbs(k)}
<h1>${tr(l.t)}</h1>
<p class="story">${tr(l.b)}</p>
<div class="card"><b>${L('مثال للتوضيح', 'Example')}</b><p>${tr(l.ex)}</p></div>
<h2>${tr(l.q)}</h2>
<p><b>${end(tr(l.right))}</b> ${tr(l.why)}</p>
<h2>${L('طبقها على شغلك', 'Apply it to your business')}</h2>
<p>${tr(l.todo)}</p>
${cta(`l-${k}-${i}`, L('افتح الدرس في التدريب', 'Open this lesson in the training'))}
<h2>${L('دروس تانية في', 'More lessons in')} ${topic(k)}</h2>
${list(others(lessonsOf(k), `${k}-${i + 1}`), '/lessons')}
<h2>${L('مشاكل حقيقية في', 'Real problems in')} ${topic(k)}</h2>
${list(casesOf(k).slice(i * 2, i * 2 + 3), '/problems')}`, 'article'));
      page(`/topics/${k}/`, L(`${topic(k)}: مشاكل حقيقية ودروس`, `${topic(k)}: real problems and lessons`), L(`${casesOf(k).length} مشكلة حصلت لشركات حقيقية و${lessonsOf(k).length} دروس قصيرة في ${topic(k)}، بالحلول والمصادر.`, `${casesOf(k).length} problems real companies faced and ${lessonsOf(k).length} short lessons in ${topic(k)}, with solutions and sources.`), `<p class="kick"><a href="${at('/library/')}">${L('كل المجالات', 'All topics')}</a></p>
<h1>${topic(k)}</h1>
<a class="btn main" href="/?lang=${L('ar', 'en')}">${L('ابدأ التدريب', 'Start the training')}</a>
<h2>${L('مشاكل حصلت بجد', 'Problems that really happened')}</h2>
${list(casesOf(k), '/problems')}
<h2>${L('دروس قصيرة', 'Short lessons')}</h2>
${list(lessonsOf(k), '/lessons')}`);
    }
    page('/library/', L('كل مشاكل ودروس البيزنس', 'All business problems and lessons'), L('100 مشكلة حصلت لشركات حقيقية بحلولها ومصادرها، و42 درس قصير، في 7 مجالات من أول الفكرة لحد التعامل مع الشركاء.', '100 problems real companies faced, with solutions and sources, and 42 short lessons in 7 topics.'), `<h1>${L('كل المشاكل والدروس', 'All problems and lessons')}</h1>
<p class="story">${L('اقراهم هنا، أو ابدأ التدريب وخد القرار بنفسك قبل ما تعرف اللي حصل.', 'Read them here, or start the training and decide for yourself before you see what happened.')}</p>
<a class="btn main" href="/?lang=${L('ar', 'en')}">${L('ابدأ التدريب', 'Start the training')}</a>
${TOPICS.map(k => `<h2><a href="${at(`/topics/${k}/`)}">${topic(k)}</a></h2>\n<h3>${L('مشاكل', 'Problems')}</h3>\n${list(casesOf(k), '/problems')}\n<h3>${L('دروس', 'Lessons')}</h3>\n${list(lessonsOf(k), '/lessons')}`).join('\n')}`);
  };
  makePages(false); makePages(true);

  const alt = p => `<xhtml:link rel="alternate" hreflang="ar" href="${SITE + p}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en${p}"/>`;
  fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${SITE}/</loc></url>
${urls.flatMap(p => [p, '/en' + p].map(u => `<url><loc>${SITE + u}</loc>${alt(p)}</url>`)).join('\n')}
</urlset>
`);
  fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  fs.writeFileSync(path.join(out, '404.html'), `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>الصفحة مش موجودة | لو مكانك</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"></head>
<body><div id="wrap"><main class="stack" style="padding-top:60px"><h1>الصفحة دي مش موجودة</h1><p lang="en" dir="ltr">This page doesn't exist.</p><a class="btn main" href="/">افتح الموقع</a><p><a href="/library/">كل المشاكل والدروس</a></p></main></div></body></html>
`);
  fs.copyFileSync(path.join(root, 'style.css'), path.join(out, 'style.css'));
  // محتوى أول صفحة للي بيقرا من غير جافاسكريبت. app.js بيستبدله أول ما يشتغل.
  return { count: urls.length * 2 + 1, home: `<div class="pre stack"><h1>اتعلم تحل مشاكل البيزنس</h1><p class="story">تدريب عملي مجاني. بتحط نفسك مكان شركات حقيقية، وتاخد القرار بنفسك، وبعدها تعرف اللي حصل بجد.</p><h2>لمين؟</h2><p>لأي حد عنده فكرة مشروع، أو بيشتغل في تطوير الأعمال (Business Development)، أو عنده شركة وبيديرها. مش محتاج خبرة قبل كده.</p><h2>فيه إيه؟</h2><p>${CASES.length} مشكلة حصلت لشركات حقيقية بمصادرها، و${TOPICS.reduce((n, k) => n + COURSE[k].lessons.length, 0)} درس قصير بأمثلة، واختبار في كل مجال، وتقرير بمستواك.</p><h2>المجالات</h2><ul class="src">${TOPICS.map(k => `<li><a href="${SITE}/topics/${k}/">${esc(CATS[k][0])}</a></li>`).join('')}</ul><p><a href="${SITE}/library/">كل المشاكل والدروس</a>، <a href="${SITE}/en/library/" lang="en">English</a></p></div>` };
};
