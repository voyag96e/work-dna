import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="px-6 pt-16 pb-12 max-w-3xl mx-auto sm:pt-24">
        <p className="text-xs tracking-[0.2em] text-[var(--muted)] mb-6">
          WORK DNA — 自分の使い道がわかる、働き方診断
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-[var(--brand)]">
          転職する前に。
          <br />
          副業を始める前に。
          <br />
          起業アイデアを探す前に。
          <br />
          <span className="text-[var(--accent)]">
            まず、自分の使い道を知る。
          </span>
        </h1>
        <p className="mt-8 text-base sm:text-lg leading-relaxed text-[var(--muted)]">
          Work
          DNAは、あなたの性格・経験・得意なこと・苦手な環境から、
          <br className="hidden sm:block" />
          会社員・副業・独立の3つの選択肢を整理する働き方診断サービスです。
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link
            href="/diagnosis"
            className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] px-8 py-4 text-base font-medium shadow-sm transition active:scale-[0.98] hover:opacity-90"
          >
            診断を始める（35問・約7分）
          </Link>
          <a
            href="#about"
            className="inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-white px-8 py-4 text-base font-medium text-[var(--brand)] transition active:scale-[0.98] hover:bg-gray-50"
          >
            まず説明を読む
          </a>
        </div>

        <p className="mt-4 text-xs text-[var(--muted)]">
          登録不要 / 回答はこの端末にだけ保存されます
        </p>
      </section>

      <section id="about" className="px-6 py-12 max-w-3xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">
          こんな人のためのサービスです
        </h2>
        <ul className="space-y-3">
          {[
            "今の仕事をこのまま続けていいのか、ずっとモヤモヤしている",
            "副業を始めたい気持ちはあるが、何から手をつけていいか分からない",
            "「独立」という言葉に惹かれるが、自分に向いているのか自信がない",
            "MBTIや適職診断はやったが、実際の行動につながらなかった",
          ].map((t) => (
            <li
              key={t}
              className="flex gap-3 items-start bg-white rounded-2xl border border-[var(--border)] p-4"
            >
              <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
              <span className="text-sm sm:text-base leading-relaxed text-[var(--foreground)]">
                {t}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-6 py-12 max-w-3xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">
          Work DNA が出すもの
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              title: "会社員として",
              body: "今の働き方の中で、自分の強みをどう活かすか。",
            },
            {
              title: "副業として",
              body: "小さく始めるなら、どんな副業が現実的か。",
            },
            {
              title: "独立するなら",
              body: "もし独立を考えるなら、どんな方向が向いているか。",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="bg-white rounded-2xl border border-[var(--border)] p-5"
            >
              <p className="text-sm font-semibold text-[var(--accent)]">
                {b.title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">
                {b.body}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-[var(--muted)] leading-relaxed">
          ※
          性格診断やMBTIとは異なり、「会社員・副業・独立」の3方向で、現実的に動ける形に整理することを目的にしています。
        </p>
      </section>

      <section className="px-6 py-12 max-w-3xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">診断の流れ</h2>
        <ol className="space-y-3">
          {[
            "35問の質問に答える（5段階評価＋自由記述3問）",
            "9つのタイプから、あなたのメイン／サブを判定",
            "向いている仕事・向いていない環境・30日アクションプランまで提示",
          ].map((t, i) => (
            <li
              key={t}
              className="flex gap-3 items-start bg-white rounded-2xl border border-[var(--border)] p-4"
            >
              <span className="flex-none w-7 h-7 rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-sm sm:text-base leading-relaxed">{t}</span>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center">
          <Link
            href="/diagnosis"
            className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] px-8 py-4 text-base font-medium shadow-sm transition active:scale-[0.98] hover:opacity-90"
          >
            診断を始める
          </Link>
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} Work DNA
      </footer>
    </main>
  );
}
