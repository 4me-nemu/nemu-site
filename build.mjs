/* ==================================================================
   js/site-config.js の内容から、公開用のHTMLを作るプログラムです。
   Vercel が公開のたびに自動で動かします。ふだんは触らなくて大丈夫です。

   手元で確かめたいときは、Node.js を入れて次を実行すると、
   dist/index.html ができます(ダブルクリックで開けます)。
     node build.mjs
   ================================================================== */

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, "dist");

/* ---------- 設定の読み込み ---------- */

const configSource = readFileSync(join(ROOT, "js", "site-config.js"), "utf8");
const SITE = vm.runInNewContext(`${configSource}\n;SITE`);

const profile = SITE.profile;
const site = {
  url: "",
  title: `${profile.name} | 活動まとめ`,
  description: (profile.bio || [])[0] || "",
  ogImage: "",
  ogImageAlt: `${profile.name}のプレビュー画像`,
  twitterHandle: "",
  ...(SITE.site || {}),
};
const share = { enabled: true, title: "このページをシェア", text: site.title, ...(SITE.share || {}) };
const follow = { enabled: true, showAfter: 140, ...(SITE.followPinwheel || {}) };
const warnings = [];

/* ---------- 小さな道具 ---------- */

// HTMLに入れても壊れないように、記号を置き換えます
const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// 公開するときの絶対URL(共有時の画像など、サイトの外から見られるURLが必要な所で使います)
function absoluteUrl(path) {
  if (/^https?:\/\//.test(path)) return path;
  return site.url ? new URL(path, site.url).href : path;
}

// 自分のファイルを指しているのに、ファイルが無いときは知らせます
function checkLocalFile(path, label) {
  if (!path || /^https?:\/\//.test(path)) return;
  if (!existsSync(join(ROOT, path))) warnings.push(`${label} が見つかりません: ${path}`);
}

// YouTubeのURL(または11文字のID)から、動画IDを取り出します。取れなければ null。
function getYouTubeId(input) {
  if (!input) return null;
  const idPattern = /^[\w-]{11}$/;
  if (idPattern.test(input)) return input;

  let url;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  let candidate = null;
  if (host === "youtu.be") {
    candidate = url.pathname.slice(1);
  } else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
    const [first, second] = url.pathname.split("/").filter(Boolean);
    if (first === "watch") candidate = url.searchParams.get("v");
    else if (["shorts", "live", "embed"].includes(first)) candidate = second;
  }
  return candidate && idPattern.test(candidate) ? candidate : null;
}

// 最新・おすすめのカードの画像。image があればそれ、YouTubeならサムネイル(軽い 320×180 の版)
function thumbnailUrl(item) {
  if (item.image) return item.image;
  const id = getYouTubeId(item.url);
  return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null;
}

// リンクの共通設定(新しいタブで開くかどうか)
function linkAttrs(url) {
  const target = SITE.options && SITE.options.openInNewTab ? ` target="_blank" rel="noopener"` : "";
  return `href="${esc(url)}"${target}`;
}

function findMedia(id) {
  return (
    SITE.media.list.find((m) => m.id === id) || { id, name: id, color: SITE.theme.color }
  );
}

/* ---------- ヘッダー ---------- */

function renderHero() {
  const image = profile.headerImage;
  if (!image) return { html: `<header class="hero" id="hero"></header>`, hasImage: false };

  // 文字だけ(1枚の画像)でも、画面の幅ごとの軽い版つきでも書けます
  const cfg = typeof image === "string" ? { src: image } : image;
  checkLocalFile(cfg.src, "ヘッダー画像");
  (cfg.sources || []).forEach((s) => checkLocalFile(s.src, "ヘッダー画像(軽い版)"));

  const alt = profile.headerAlt || `${profile.name}のヘッダー画像`;
  const size = cfg.width && cfg.height ? ` width="${cfg.width}" height="${cfg.height}"` : "";
  const sources =
    cfg.sources && cfg.sources.length > 0
      ? `<source type="${esc(cfg.type || "image/webp")}" srcset="${cfg.sources
          .map((s) => `${esc(s.src)} ${s.width}w`)
          .join(", ")}" sizes="100vw">`
      : "";

  return {
    hasImage: true,
    html: `<header class="hero hero--image" id="hero"><picture>${sources}<img class="hero__image" src="${esc(
      cfg.src
    )}" alt="${esc(alt)}"${size} fetchpriority="high" decoding="async"></picture></header>`,
  };
}

/* ---------- シェア(上のボタンと、下の欄で共通) ---------- */

// 「Xでポスト」のリンク。JavaScriptが無くても使えます。
function tweetUrl() {
  return `https://x.com/intent/post?text=${encodeURIComponent(share.text)}&url=${encodeURIComponent(site.url || "")}`;
}

// アイコン(currentColor なので、文字と同じ色になります)
const svg = (inner, attrs = `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`) =>
  `<svg ${attrs} aria-hidden="true">${inner}</svg>`;
const ICON = {
  x: svg(
    `<path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z"/>`,
    `viewBox="0 0 16 16" fill="currentColor"`
  ),
  copy: svg(`<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`).replace("<svg ", `<svg class="icon-copy" `),
  check: svg(`<path d="M20 6 9 17l-5-5"/>`).replace("<svg ", `<svg class="icon-check" `),
  share: svg(`<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>`),
};

const LABEL = { post: "Xでポスト", copy: "URLをコピー", native: "その他で共有" };

// 自己紹介の右上に置く、アイコンだけの1つのボタン。押すとメニューが開きます(<details> なので、JavaScriptが無くても開きます)。
// ボタンの名前は aria-label と title に入れています。
function renderSharePopover() {
  if (!share.enabled) return "";
  return `<details class="share-pop" data-share-root data-text="${esc(share.text)}">
<summary class="share-pop__button" aria-label="${esc(share.title)}" title="${esc(share.title)}">${ICON.share}</summary>
<div class="share-pop__menu">
<a class="share-pop__item" href="${esc(tweetUrl())}" target="_blank" rel="noopener">${ICON.x}<span>${LABEL.post}</span></a>
<button type="button" class="share-pop__item js-only" data-share="copy">${ICON.copy}${ICON.check}<span data-label>${LABEL.copy}</span></button>
<button type="button" class="share-pop__item js-only" data-share="native" hidden>${ICON.share}<span>${LABEL.native}</span></button>
<p class="sr-only" data-share-status role="status" aria-live="polite"></p>
</div>
</details>`;
}

/* ---------- 自己紹介 ---------- */

function renderProfile() {
  checkLocalFile(profile.icon, "アイコン画像");
  // 名前の下のボタン: 設定の social に、自己紹介動画のボタンを足します
  const introId = SITE.media.list.map((m) => m.player && getYouTubeId(m.player.video)).find(Boolean);
  const introLabel = profile.introLabel === undefined ? "自己紹介を見る" : profile.introLabel;
  const buttons = [...(profile.social || [])];
  if (introId && introLabel) buttons.push({ label: introLabel, url: `https://www.youtube.com/watch?v=${introId}` });
  const social =
    buttons.length > 0
      ? `<ul class="profile__social">${buttons
          .map((b) => `<li><a class="pill" ${linkAttrs(b.url)}>${esc(b.label)}</a></li>`)
          .join("")}</ul>`
      : "";

  return `<section class="profile" id="profile" aria-label="自己紹介">
  ${renderSharePopover()}
  <img class="profile__icon" src="${esc(profile.icon)}" alt="${esc(profile.name)}のアイコン" width="112" height="112" decoding="async">
  <h1 class="profile__name">${esc(profile.name)}</h1>
  ${profile.nickname ? `<p class="profile__nickname">呼び名は「${esc(profile.nickname)}」</p>` : ""}
  ${profile.title ? `<p class="profile__title">${esc(profile.title)}</p>` : ""}
  <div class="profile__bio">${(profile.bio || []).map((line) => `<p>${esc(line)}</p>`).join("")}</div>
  ${social}
</section>`;
}

/* ---------- 最新とおすすめ ---------- */

function renderFeaturedCard(item) {
  const media = findMedia(item.media);
  const thumb = thumbnailUrl(item);
  const image = thumb
    ? `<img src="${esc(thumb)}" alt="" loading="lazy" decoding="async" width="320" height="180">`
    : "";

  const auto = item.auto === "youtube-latest" ? " data-auto-latest" : "";
  return `<a class="item" ${linkAttrs(item.url)}${auto}>
<div class="item__thumb" style="--c:${esc(media.color)}"><span class="item__tile">${esc(media.name)}</span>${image}</div>
<div class="item__body"><span class="badge"><span class="badge__dot" style="background:${esc(media.color)}"></span>${esc(media.name)}</span>
<p class="item__title">${esc(item.title)}</p>${item.note ? `<p class="item__note">${esc(item.note)}</p>` : ""}</div>
</a>`;
}

function renderFeatured() {
  const f = SITE.featured;

  // タブのボタンは、JavaScriptが動くときだけ見えます(動かないときは、全部の内容を順番に表示します)
  const tabButtons = f.tabs
    .map(
      (tab, i) =>
        `<button type="button" class="tab" role="tab" id="tab-${esc(tab.id)}" aria-controls="panel-${esc(
          tab.id
        )}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(tab.label)}</button>`
    )
    .join("");

  const panels = f.tabs
    .map(
      (tab) => `<div class="tabpanel" id="panel-${esc(tab.id)}" role="tabpanel" aria-labelledby="tab-${esc(tab.id)}">
<h3 class="tabpanel__title">${esc(tab.label)}</h3>
${
  tab.items.length > 0
    ? `<div class="items">${tab.items.map(renderFeaturedCard).join("")}</div>`
    : `<p class="empty">${esc(f.emptyMessage)}</p>`
}
</div>`
    )
    .join("\n");

  return `<section class="featured" id="featured" aria-labelledby="featured-title">
<h2 class="section-title" id="featured-title">${esc(f.title)}</h2>
<div class="tabs" role="tablist" aria-label="${esc(f.title)}">${tabButtons}</div>
${panels}
</section>`;
}

/* ---------- 活動している場所 ---------- */

// 自己紹介動画。JavaScriptが動かなくても、押すとYouTubeで開けるリンクにしています。
function renderPlayer(player) {
  const id = getYouTubeId(player.video);
  if (!id) return "";
  const title = player.title || "動画";
  return `<figure class="player-wrap"><div class="player"><a class="player__start" href="https://www.youtube.com/watch?v=${id}" data-video-id="${id}" data-title="${esc(
    title
  )}" aria-label="${esc(title)}を再生"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360"><span class="player__icon" aria-hidden="true"></span></a></div><figcaption class="player__caption">${esc(
    title
  )}</figcaption></figure>`;
}

function renderMediaCard(m) {
  const size = m.size || "normal";
  const dot = `<span class="media-card__dot" aria-hidden="true"></span>`;
  const style = `--c:${esc(m.color || SITE.theme.color)}`;

  if (size === "large") {
    return `<article class="media-card media-card--large" style="${style}">
<h3 class="media-card__name">${dot}${esc(m.name)}</h3>
<p class="media-card__desc">${esc(m.description)}</p>
${m.player ? renderPlayer(m.player) : ""}
<a class="button" ${linkAttrs(m.url)}>${esc(m.button || `${m.name}を開く`)}</a>
</article>`;
  }

  return `<article class="media-card media-card--${esc(size)}" style="${style}">
<div class="media-card__text"><h3 class="media-card__name">${dot}<a class="media-card__link" ${linkAttrs(m.url)}>${esc(m.name)}</a></h3>
<p class="media-card__desc">${esc(m.description)}</p></div>
<span class="media-card__go" aria-hidden="true">${esc(m.button || "開く")}</span>
</article>`;
}

function renderMedia() {
  return `<section class="media" id="media" aria-labelledby="media-title">
<h2 class="section-title" id="media-title">${esc(SITE.media.title)}</h2>
<div class="media-list">${SITE.media.list.map(renderMediaCard).join("\n")}</div>
</section>`;
}

/* ---------- シェア ---------- */

function renderShare() {
  if (!share.enabled) return "";

  // 「Xでポスト」は、JavaScriptが無くても使えるリンク。残りはJavaScriptが動くときだけ出ます。
  return `<section class="share" id="share" aria-labelledby="share-title" data-share-root data-text="${esc(share.text)}">
<h2 class="section-title" id="share-title">${esc(share.title)}</h2>
<ul class="share__buttons">
<li><a class="pill pill--icon" href="${esc(tweetUrl())}" target="_blank" rel="noopener">${ICON.x}<span>${LABEL.post}</span></a></li>
<li class="js-only"><button type="button" class="pill pill--icon" data-share="copy">${ICON.copy}${ICON.check}<span data-label>${LABEL.copy}</span></button></li>
<li class="js-only" hidden><button type="button" class="pill pill--icon" data-share="native">${ICON.share}<span>${LABEL.native}</span></button></li>
</ul>
<p class="sr-only" data-share-status role="status" aria-live="polite"></p>
</section>`;
}

/* ---------- 全体の組み立て ---------- */

const hero = renderHero();
const bodyMain = [renderProfile(), renderFeatured(), renderMedia(), renderShare()].filter(Boolean).join("\n");
const footer = `<footer class="footer"><p>© ${new Date().getFullYear()} ${esc(SITE.footer.name)}</p></footer>`;

const followHtml = follow.enabled
  ? `<div class="follow-pinwheel" id="follow-pinwheel" data-show-after="${Number(follow.showAfter)}" aria-hidden="true"><img src="assets/pinwheel-follow.svg" alt="" width="72" height="72"></div>`
  : "";

const body = `${hero.html}
${followHtml}
<main class="page">
${bodyMain}
</main>
${footer}`;

// ページに出てくる文字だけをGoogleフォントに頼みます(ページ全体の文字を使うので、フォントのサイズがとても小さくなります)
function fontText(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  const chars = new Set([...text].filter((ch) => !/\s/.test(ch)));
  for (const ch of "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz©()「」。、・!?コピーしました！できませんでした") chars.add(ch);
  return [...chars].join("");
}
const fontHref = `https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700&display=swap&text=${encodeURIComponent(
  fontText(body)
)}`;

// CSSとJSは、HTMLの中に入れて、読み込みの回数を減らします(コメントと余計な空白は取り除きます)
const css = readFileSync(join(ROOT, "css", "style.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{};])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim();

const js = readFileSync(join(ROOT, "js", "main.js"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n")
  .filter((line) => !/^\s*\/\//.test(line) && line.trim() !== "")
  .join("\n");

/* ---------- <head> ---------- */

checkLocalFile(site.ogImage, "共有用の画像(ogImage)");
if (!site.url) warnings.push("site.url が空です。共有したときの画像などが正しく出ません(site-config.js に公開URLを書いてください)");

const canonical = site.url ? `<link rel="canonical" href="${esc(site.url)}">` : "";
const ogImage = site.ogImage ? absoluteUrl(site.ogImage) : "";
const og = [
  `<meta property="og:type" content="website">`,
  `<meta property="og:site_name" content="${esc(profile.name)}">`,
  `<meta property="og:locale" content="ja_JP">`,
  `<meta property="og:title" content="${esc(site.title)}">`,
  `<meta property="og:description" content="${esc(site.description)}">`,
  site.url ? `<meta property="og:url" content="${esc(site.url)}">` : "",
  ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : "",
  ogImage ? `<meta property="og:image:width" content="1200">` : "",
  ogImage ? `<meta property="og:image:height" content="630">` : "",
  ogImage ? `<meta property="og:image:alt" content="${esc(site.ogImageAlt)}">` : "",
  `<meta name="twitter:card" content="${ogImage ? "summary_large_image" : "summary"}">`,
  `<meta name="twitter:title" content="${esc(site.title)}">`,
  `<meta name="twitter:description" content="${esc(site.description)}">`,
  ogImage ? `<meta name="twitter:image" content="${esc(ogImage)}">` : "",
  site.twitterHandle ? `<meta name="twitter:site" content="@${esc(site.twitterHandle.replace(/^@/, ""))}">` : "",
]
  .filter(Boolean)
  .join("\n");

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="${esc(SITE.theme.color)}">
${canonical}
${og}
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(fontHref)}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${esc(fontHref)}"></noscript>
<style>${css}:root{--sky:${esc(SITE.theme.color)}}</style>
<script>document.documentElement.classList.add("js")</script>
</head>
<body${hero.hasImage ? ` class="has-header-image"` : ""}>
${body}
<script>${js}</script>
</body>
</html>
`;

/* ---------- 書き出し ---------- */

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
writeFileSync(join(DIST, "index.html"), html);
if (existsSync(join(ROOT, "assets"))) cpSync(join(ROOT, "assets"), join(DIST, "assets"), { recursive: true });

console.log(`dist/index.html を作りました (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
for (const warning of warnings) console.warn(`注意: ${warning}`);
