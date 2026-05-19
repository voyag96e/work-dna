import Link from "next/link";

const FEATURES: { title: string; body: string }[] = [
  {
    title: "性格を文章で言語化する",
    body: "あなたの性格・思考の癖・働き方の癖を、タイプ名ではなく3〜5段落の文章で出します。",
  },
  {
    title: "世の中の仕事を9つの役割で整理",
    body: "「人に売る」「支える」「作る」「仕組みを整える」「数字から判断する」など9つの役割で、自分との相性が高いカテゴリを見ます。",
  },
  {
    title: "自然な仕事と、意外と合う仕事",
    body: "あなたに近い職種だけでなく、「気づいていなかったけれど性格的に合いそうな仕事」も提示します。",
  },
  {
    title: "多様な働き方の選択肢",
    body: "会社員・副業だけでなく、フリーランス、スタートアップ、専門職、自分の商品作りまで含めて整理します。",
  },
];

const AUDIENCE: string[] = [
  "今の仕事をこのまま続けていいのか、ずっとモヤモヤしている",
  "副業や独立に興味はあるが、自分に合う方向が分からない",
  "MBTIや適職診断はやったが、実際の行動につながらなかった",
  "自分の性格や強みを、自分の言葉でうまく説明できない",
  "世の中にどんな仕事があるか、そもそも知らないだけかもしれない",
];

const FLOW: string[] = [
  "35問の質問に答える（5段階評価 + 自由記述3問・約7分）",
  "あなたの性格と仕事の地図が出る（タイプ名ではなく、文章とカテゴリで）",
  "気になった仕事や働き方を、検索キーワードから次に調べてみる",
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="px-5 sm:px-6 pt-16 sm:pt-24 pb-10 max-w-2xl mx-auto">
        <p className="text-[11px] tracking-[0.24em] text-[var(--muted)] uppercase mb-5">
          Work DNA
        </p>
        <h1 className="text-[30px] sm:text-[44px] font-semibold leading-[1.18] tracking-tight text-[var(--foreground)]">
          性格を言葉にする。
          <br />
          仕事を地図で見る。
        </h1>
        <p className="mt-6 text-[14px] sm:text-[15.5px] leading-[1.9] text-[var(--muted)]">
          Work DNA は、あなたの性格・思考の癖・働き方の癖を文章にして、世の中の仕事と働き方を9つの役割で整理するためのサービスです。タイプを当てる診断ではありません。
        </p>

        <div className="mt-9 flex flex-col sm:flex-row gap-3">
          <Link
            href="/diagnosis"
            className="inline-flex items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)] px-6 py-3 text-[14px] font-medium transition active:scale-[0.98] hover:opacity-90"
          >
            診断を始める（35問・約7分）
          </Link>
          <a
            href="#about"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-white px-6 py-3 text-[14px] font-medium text-[var(--foreground)] transition active:scale-[0.98] hover:bg-zinc-50"
          >
            このサービスについて
          </a>
        </div>

        <p className="mt-5 text-[11.5px] text-[var(--muted)]">
          登録不要 / 回答はこの端末にだけ保存されます
        </p>
      </section>

      {/* What it does */}
      <section
        id="about"
        className="px-5 sm:px-6 mt-10 sm:mt-16 max-w-2xl mx-auto"
      >
        <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-3">
          01 — What it does
        </p>
        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight leading-tight text-[var(--foreground)]">
          Work DNA がやること
        </h2>
        <p className="mt-2.5 text-[13px] sm:text-[14px] leading-[1.8] text-[var(--muted)]">
          タイプ名で終わらせず、自分の性格と仕事の選択肢を「読める文章」と「9つの役割の地図」の2つで整理します。
        </p>
        <div className="mt-6 space-y-2.5">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} title={f.title} body={f.body} />
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="px-5 sm:px-6 mt-12 sm:mt-16 max-w-2xl mx-auto">
        <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-3">
          02 — Who it&apos;s for
        </p>
        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight leading-tight text-[var(--foreground)]">
          こんな人のためのサービスです
        </h2>
        <ul className="mt-5 sm:mt-6 space-y-2.5">
          {AUDIENCE.map((t) => (
            <li
              key={t}
              className="flex gap-3 items-start text-[14px] sm:text-[15px] leading-[1.85] text-[var(--foreground)]"
            >
              <span className="mt-[10px] flex-none w-1.5 h-1.5 rounded-full bg-zinc-400" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section className="px-5 sm:px-6 mt-12 sm:mt-16 max-w-2xl mx-auto">
        <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-3">
          03 — How it works
        </p>
        <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight leading-tight text-[var(--foreground)]">
          診断の流れ
        </h2>
        <ol className="mt-5 sm:mt-6 space-y-2.5">
          {FLOW.map((t, i) => (
            <li
              key={t}
              className="flex gap-3 items-start rounded-xl border border-[var(--border)] bg-white px-4 sm:px-5 py-3.5"
            >
              <span className="flex-none w-6 h-6 rounded-full bg-[var(--foreground)] text-white text-[11px] font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-[14px] sm:text-[15px] leading-[1.75] text-[var(--foreground)]">
                {t}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center">
          <Link
            href="/diagnosis"
            className="inline-flex items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)] px-6 py-3 text-[14px] font-medium transition active:scale-[0.98] hover:opacity-90"
          >
            診断を始める（35問・約7分）
          </Link>
        </div>
        <p className="mt-4 text-[11.5px] leading-[1.7] text-center text-[var(--muted)]">
          結果は占いや断定ではなく、自分の頭の中を地図にするためのたたき台です。
        </p>
      </section>

      <footer className="px-5 sm:px-6 mt-16 py-10 text-center text-[11.5px] text-[var(--muted)]">
        © {new Date().getFullYear()} Work DNA
      </footer>
    </main>
  );
}

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-white p-4 sm:p-5">
      <h3 className="text-[14.5px] sm:text-[15.5px] font-medium text-[var(--foreground)]">
        {title}
      </h3>
      <p className="mt-1.5 text-[13px] sm:text-[13.5px] leading-[1.8] text-[var(--muted)]">
        {body}
      </p>
    </div>
  );
}
