/* ==================================================================
   動きをつける部分だけのプログラムです。
   文章や並びは、build.mjs が作るHTMLにすでに入っています。
   このプログラムが動かなくても、内容は読めて、リンクも押せます。
   ================================================================== */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- サムネイル: 読み込めなかった画像は外して、色のタイルを見せる ---------- */

  document.querySelectorAll(".item__thumb img").forEach((img) => {
    const remove = () => img.remove();
    if (img.complete && img.naturalWidth === 0) remove();
    else img.addEventListener("error", remove, { once: true });
  });

  /* ---------- 最新とおすすめ: タブの切り替え ---------- */

  const tabs = Array.from(document.querySelectorAll(".tab"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  // index 番目のタブを選んで、ほかの内容は隠します
  function selectTab(index, focus = false) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
      if (selected && focus) tab.focus();
    });
  }

  if (tabs.length > 0) {
    tabs.forEach((tab, i) => tab.addEventListener("click", () => selectTab(i)));

    // キーボード操作(← → Home End)
    document.querySelector(".tabs").addEventListener("keydown", (event) => {
      const current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
      const last = tabs.length - 1;
      const moves = {
        ArrowRight: current === last ? 0 : current + 1,
        ArrowLeft: current === 0 ? last : current - 1,
        Home: 0,
        End: last,
      };
      if (event.key in moves) {
        event.preventDefault();
        selectTab(moves[event.key], true);
      }
    });
    selectTab(0);
  }

  /* ---------- 最新の動画を自動で入れる(YouTube) ---------- */

  // auto: "youtube-latest" をつけたカードを、上から順に、新しい動画に入れ替えます。
  // 取れなかったときは何もしないので、カードは設定ファイルに書いた内容のままです。
  const autoCards = Array.from(document.querySelectorAll("[data-auto-latest]"));
  if (autoCards.length > 0 && window.location.protocol.startsWith("http")) {
    fetch("/api/latest")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("failed"))))
      .then(({ videos }) => {
        autoCards.forEach((card, i) => {
          const video = videos[i];
          if (!video) return;

          card.href = video.url;
          card.querySelector(".item__title").textContent = video.title;

          // サムネイル
          const thumb = card.querySelector(".item__thumb");
          const oldImage = thumb.querySelector("img");
          if (oldImage) oldImage.remove();
          const image = document.createElement("img");
          image.src = `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`;
          image.alt = "";
          image.width = 320;
          image.height = 180;
          image.addEventListener("error", () => image.remove(), { once: true });
          thumb.append(image);

          // 公開日
          const date = new Date(video.published);
          if (!Number.isNaN(date.getTime())) {
            let note = card.querySelector(".item__note");
            if (!note) {
              note = document.createElement("p");
              note.className = "item__note";
              card.querySelector(".item__body").append(note);
            }
            note.textContent = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
          }
        });
      })
      .catch(() => {});
  }

  /* ---------- 自己紹介動画: 押したときに、はじめて動画を読み込む ---------- */

  document.querySelectorAll(".player__start").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${link.dataset.videoId}?autoplay=1&rel=0`;
      iframe.title = link.dataset.title || "動画";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      link.parentElement.replaceChildren(iframe);
    });
  });

  /* ---------- 右上のカザグルマ: スクロールで回り、触ってもくるっと回る ---------- */

  const follower = document.getElementById("follow-pinwheel");
  if (follower) {
    const showAfter = Number(follower.dataset.showAfter) || 0;
    const spinner = follower.firstElementChild;
    let waiting = false;

    const update = () => {
      waiting = false;
      const scrolled = window.scrollY;
      // ヘッダー画像の中のカザグルマと重ならないよう、少しスクロールしてから出します
      follower.classList.toggle("is-visible", scrolled >= showAfter);
      if (!reduceMotion) spinner.style.transform = `rotate(${scrolled * 0.5}deg)`;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (waiting) return;
        waiting = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );

    if (!reduceMotion) {
      let extraTurn = 0;
      follower.addEventListener("click", () => {
        extraTurn += 720;
        follower.style.transform = `rotate(${extraTurn}deg)`;
      });
    }
    update();
  }

  /* ---------- シェア: その他で共有 / URLをコピー(上のボタンと、下の欄の両方) ---------- */

  const canonical = document.querySelector('link[rel="canonical"]');
  const pageUrl = canonical ? canonical.href : window.location.href;
  const copyTimers = new WeakMap();

  // コピーの結果を、約2秒だけ見せて元に戻します
  // ・文字つきのボタン: ボタンの文字が変わり、アイコンがチェックに変わります
  function showCopyResult(button, status, ok) {
    const message = ok ? "コピーしました！" : "コピーできませんでした";
    const label = button.querySelector("[data-label]");
    if (button.dataset.original === undefined) {
      button.dataset.original = label ? label.textContent : button.getAttribute("aria-label");
    }
    const original = button.dataset.original;

    button.dataset.state = ok ? "copied" : "failed";
    button.dataset.message = message;
    if (label) label.textContent = message;
    else {
      button.title = message;
      button.setAttribute("aria-label", message);
    }
    status.textContent = message;

    window.clearTimeout(copyTimers.get(button));
    copyTimers.set(
      button,
      window.setTimeout(() => {
        delete button.dataset.state;
        delete button.dataset.message;
        if (label) label.textContent = original;
        else {
          button.title = original;
          button.setAttribute("aria-label", original);
        }
        status.textContent = "";
      }, 2000)
    );
  }

  document.querySelectorAll("[data-share-root]").forEach((root) => {
    const text = root.dataset.text || document.title;
    const status = root.querySelector("[data-share-status]");

    // スマホなどの「共有」画面を呼び出せるときだけ、「その他で共有」を出します
    root.querySelectorAll('[data-share="native"]').forEach((button) => {
      if (!navigator.share) return;
      button.hidden = false;
      const item = button.closest("li");
      if (item) item.hidden = false;
      button.addEventListener("click", () => {
        navigator.share({ title: document.title, text, url: pageUrl }).catch(() => {});
      });
    });

    root.querySelectorAll('[data-share="copy"]').forEach((button) => {
      button.addEventListener("click", () => {
        if (!navigator.clipboard) return showCopyResult(button, status, false);
        navigator.clipboard.writeText(pageUrl).then(
          () => showCopyResult(button, status, true),
          () => showCopyResult(button, status, false)
        );
      });
    });
  });

  /* ---------- 上のシェアのメニュー: 外を押す・Escで閉じる ---------- */

  const popovers = Array.from(document.querySelectorAll(".share-pop"));
  document.addEventListener("click", (event) => {
    popovers.forEach((pop) => {
      if (pop.open && !pop.contains(event.target)) pop.open = false;
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    popovers.forEach((pop) => {
      if (!pop.open) return;
      pop.open = false;
      pop.querySelector("summary").focus();
    });
  });
})();
