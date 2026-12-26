/* ==================================================================
   YouTubeの最新の動画を返す、小さな関数です(Vercelが自動で動かします)。
   ページを開いたときに、ブラウザがこの関数を呼んで、最新のカードを入れ替えます。

   チャンネルIDなどの設定は、js/site-config.js の autoLatest に書きます。
   結果は10分ほどVercelが覚えているので、YouTubeへの問い合わせは多くても10分に1回です。
   ================================================================== */

const SITE = require("../js/site-config.js");

const FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=";

// XMLの記号を、ふつうの文字に戻します
function decode(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

// YouTubeのフィード(新しい順の動画の一覧)から、動画の情報を取り出します
function parseFeed(xml) {
  return xml
    .split("<entry>")
    .slice(1)
    .map((entry) => {
      const id = (entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
      const title = decode((entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const published = (entry.match(/<published>(.*?)<\/published>/) || [])[1] || "";
      const link = (entry.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || "";
      return { id, title, published, isShort: link.includes("/shorts/") };
    })
    .filter((video) => video.id);
}

async function handler(req, res) {
  const auto = SITE.autoLatest || {};

  // 設定がまだのときは、空の結果を返します(ページは、設定ファイルに書いたカードのまま表示されます)
  if (!auto.enabled || !/^UC[\w-]{22}$/.test(auto.channelId || "")) {
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.status(200).json({ videos: [] });
  }

  try {
    const response = await fetch(FEED_URL + auto.channelId, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`feed ${response.status}`);

    const videos = parseFeed(await response.text())
      .filter((video) => auto.includeShorts || !video.isShort)
      .slice(0, 5)
      .map(({ id, title, published }) => ({
        id,
        title,
        published,
        url: `https://www.youtube.com/watch?v=${id}`,
      }));

    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
    return res.status(200).json({ videos });
  } catch (error) {
    // 取れなかったときも、ページは壊れません(カードは元のまま)
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.status(502).json({ videos: [] });
  }
}

module.exports = handler;
module.exports.parseFeed = parseFeed; // 動作確認用
