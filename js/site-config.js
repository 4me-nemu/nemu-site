/* ==================================================================
   サイトの中身は、このファイルだけ書き換えればOKです。
   「★」がついている所は、仮の内容です。自分のものに差し替えてください。
   文字は "ダブルクォーテーション" で囲み、行の最後のカンマ( , )は消さないでください。
   書き換えて GitHub に push すると、Vercel が自動でHTMLを作り直して公開します。
   ================================================================== */

const SITE = {

  /* ---------- サイト全体(共有したときの表示) ---------- */
  site: {
    url: "https://nemu-site.vercel.app/",        // 公開しているURL。末尾の / まで書きます
    title: "雨宮 眠夢(ねむ) | 活動まとめ",         // ブラウザのタブや、共有したときのタイトル
    description: "雨宮 眠夢(ねむ)の活動をまとめたページです。配信や小説、楽曲などへのリンクがあります。",
    ogImage: "assets/ogp.jpg",                     // 共有したときに出る画像(1200×630)。差し替えるときは、ファイル名も変えてください(古い画像が残りにくくなります)
    ogImageAlt: "雨宮 眠夢のプレビュー画像",
    twitterHandle: "_nemurunemunemu",              // 共有したときに、このアカウントが紐づきます。不要なら "" にします
  },

  /* ---------- 全体の設定 ---------- */
  theme: {
    // イメージカラー。ボタンや見出しの背景に使われます。
    // 文字は濃い色で載せるので、明るめの色が向いています。
    color: "#85D6FF",
  },

  options: {
    // true: リンクを新しいタブで開く / false: 同じタブで開く
    openInNewTab: true,
  },

  // 画面の右上についてくるカザグルマ(スクロールに合わせて回り、触ってもくるっと回ります)
  followPinwheel: {
    enabled: true,   // false にすると表示されません
    showAfter: 140,  // 何px スクロールしたら出すか。0 なら最初から表示
  },

  // YouTubeの最新の動画を、ページを開いたときに自動で取ってくる設定
  // ・featured の中で auto: "youtube-latest" をつけたカードが、最新の動画に入れ替わります
  // ・取れなかったときは、そのカードに書いた内容のまま表示されます
  autoLatest: {
    enabled: true,
    channelId: "UCyvqZUstCxI7gWvQP22Nnrg",   // YouTubeのチャンネルID(UC で始まる24文字)
    includeShorts: false,   // true にすると、ショート動画も対象になります
  },

  /* ---------- 自己紹介 ---------- */
  profile: {
    name: "雨宮 眠夢",
    nickname: "ねむ",                       // 呼び名。不要なら "" にすると表示されません
    title: "風まかせに何でも作る人",         // ★肩書き(仮)
    bio: [                                  // ★自己紹介(仮)。1行ごとに段落が分かれます
      "配信や小説、モデリング、作曲など、作ることなら幅広くやっています。",
      "ここは、活動している場所をまとめたページです。気になるところから見てみてください。",
    ],
    icon: "assets/NEMU_icon.png",           // アイコン画像。224×224px くらいの大きさにすると軽くなります
    // ヘッダー画像。画面の幅に合わせて、軽い版(WebP)が自動で選ばれます。
    // 1枚だけの画像で使うときは、headerImage: "assets/画像.png", と書けます。空("")なら水色の背景になります。
    headerImage: {
      src: "assets/NEMU_header_1500.jpg",   // WebPに対応していない古いブラウザ用
      sources: [
        { src: "assets/NEMU_header_750.webp", width: 750 },
        { src: "assets/NEMU_header_1000.webp", width: 1000 },
        { src: "assets/NEMU_header_1500.webp", width: 1500 },
      ],
      width: 1500,
      height: 500,
    },
    headerAlt: "雨宮 眠夢のヘッダー画像",    // ヘッダー画像の説明文(読み上げ用)
    introLabel: "自己紹介を見る",             // 名前の下の、自己紹介動画(YouTubeの player.video)へ飛ぶボタンの文字。不要なら "" にします
    social: [                                // 名前の下に出るボタン。不要なら [] にします
      { label: "Xをフォロー", url: "https://twitter.com/_nemurunemunemu" },
    ],
  },

  /* ---------- 最新とおすすめ ---------- */
  // ・media には、下の media.list の id を書きます
  // ・YouTubeの動画URLを書くと、サムネイル画像が自動で出ます
  // ・YouTube以外で画像を出したいときは、image に画像のパスやURLを書きます
  // ・カードを増やすときは { ... }, を1つぶんコピーして足してください
  featured: {
    title: "最新とおすすめ",
    emptyMessage: "準備中です。",
    tabs: [
      {
        id: "latest",
        label: "最新",
        items: [
          {   // YouTubeの最新の動画が自動で入ります(取れなかったときは、この内容のまま表示されます)
            media: "youtube",
            auto: "youtube-latest",
            title: "YouTubeの最新の動画",
            url: "https://www.youtube.com/@nemurunemu_nemu/videos",
          },
          {   // ★仮の内容
            media: "note",
            title: "短編集～小さな物語たち～",
            url: "https://note.com/_nemurunemu/m/m9ba9b7ff8f9c",
            // image: "assets/novel-cover.png",
          },
        ],
      },
      {
        id: "pick",
        label: "おすすめ",
        items: [
          {   // ★仮の内容
            media: "youtube",
            title: "まずはこれを見てほしい動画",
            url: "https://www.youtube.com/live/XX4w0L6Ts_w?si=d_OTFYbxYIiuL5ZO",
          },
        ],
      },
    ],
  },

  /* ---------- 活動している場所 ---------- */
  // ・上にあるものほど、ページの上に表示されます
  // ・size は "large"(大きい) / "normal"(ふつう) / "small"(小さい) から選びます
  // ・color は、最新・おすすめのカードの目印の色です
  // ・button は、カードのボタンの文字です。書かなければ、ふつう・小さいカードは「開く」になります
  media: {
    title: "活動している場所",
    list: [
      {
        id: "youtube",
        name: "YouTube",
        color: "#E8483F",
        size: "large",
        description: "配信や楽曲を投稿しています。",
        url: "https://www.youtube.com/@nemurunemu_nemu",
        button: "チャンネルを見る",
        player: {
          video: "https://youtu.be/cwYObqEO0qA?si=X4C9-psbvqgXWS2W",   // 自己紹介動画のURLまたはID。空なら表示されません
          title: "自己紹介動画",
        },
      },
      {
        id: "note",
        name: "note",
        color: "#41C9B4",
        size: "normal",
        description: "小説を投稿しています。",
        button: "記事を読む",
        url: "https://note.com/_nemurunemu",
      },
      {
        id: "twitch",
        name: "Twitch",
        color: "#9146FF",
        size: "small",
        description: "サブの配信先です。",
        button: "配信を見に行く",
        url: "https://www.twitch.tv/nemurunemu_",
      },
      {
        id: "twitter",
        name: "X(Twitter)",
        color: "#1D9BF0",
        size: "small",
        description: "活動の宣伝と、配信開始のお知らせを投稿しています。",
        button: "フォローする",
        url: "https://twitter.com/_nemurunemunemu",
      },

      // 媒体が増えたら、ここに足してください(例)。先頭の // を外すと有効になります。
      // {
      //   id: "booth",
      //   name: "BOOTH",
      //   color: "#FC4D50",
      //   size: "normal",
      //   description: "モデリングしたものを販売しています。",
      //   button: "ショップを見る",
      //   url: "https://booth.pm/",
      // },
    ],
  },

  /* ---------- シェア ---------- */
  share: {
    enabled: true,                              // false にするとシェアの欄が出ません
    title: "このページをシェア",
    text: "雨宮 眠夢（ねむ）の活動まとめページ。配信・小説・モデリング・作曲などをまとめています。",   // 「Xでポスト」で、投稿に入る文章(このあとにページのURLが付きます)
  },

  /* ---------- ページ下部 ---------- */
  footer: {
    name: "雨宮 眠夢",   // 「© 年 名前」の形で表示されます(年は公開のたびに更新されます)
  },
};

// 自動で最新の動画を取ってくる関数(api/latest.js)が、この設定を読めるようにしています。触らなくて大丈夫です。
if (typeof module !== "undefined") module.exports = SITE;
