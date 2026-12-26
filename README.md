# 雨宮 眠夢(ねむ) 個人サイト

## しくみ

`js/site-config.js` に書いた内容から、公開のたびに `build.mjs` がHTMLを作ります(Vercelが自動で実行)。
できあがったHTMLには文章やリンクがすべて入っているので、JavaScriptが動かない環境でも読めます。

## ファイルの構成

| ファイル | 役割 | 触る？ |
|---|---|---|
| `js/site-config.js` | 名前・自己紹介・リンク・最新おすすめ・共有の設定など、**中身のすべて** | よく触る |
| `css/style.css` | 見た目。いちばん上の色や幅の値だけ変えれば全体に反映 | たまに |
| `assets/` | 画像置き場 | 画像を入れる |
| `build.mjs` | HTMLを作るプログラム | 触らない |
| `js/main.js` | タブの切り替えなど、動きだけのプログラム | 触らない |
| `vercel.json` / `package.json` | 公開の設定 | 触らない |

## 更新のしかた

1. `js/site-config.js` を書き換える
2. `git add .` → `git commit -m "更新"` → `git push`
3. Vercelが自動で作り直して公開する(1分ほど)

書き方を間違えて作り直しに失敗しても、公開中のサイトはそのまま残ります。失敗した理由は、Vercelの「Deployments」のログに出ます。

## よくある更新

- **最新・おすすめを変える**: `featured` のカードを書き換えます。YouTubeの動画URLを書くと、サムネイルが自動で出ます。
- **自己紹介動画を出す**: YouTubeの `player.video` に動画のURLを書きます。
- **媒体を増やす**: `media.list` に1つぶん足します(BOOTHの例がコメントで入っています)。
- **共有したときの画像**: `assets/ogp.jpg`(1200×630)を差し替え、`site.ogImage` のファイル名も変えます。名前を変えないと、XやLINEが古い画像を覚えたままになることがあります。
- **ヘッダー画像**: 軽い版(WebP)を `assets/` に入れて、`profile.headerImage.sources` に書きます。1枚だけなら `headerImage: "assets/画像.png"` でも使えます。
- **アイコン**: 224×224px くらいにすると軽くなります。

## 手元で確かめる(Node.js が入っているとき)

```
node build.mjs
```

`dist/index.html` ができるので、ダブルクリックで開けます。
