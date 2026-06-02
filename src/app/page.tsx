import { loadPortfolio } from "@/lib/portfolio";

function StarBar({ value }: { value: string }) {
  const filled = (value.match(/★/g) ?? []).length;
  const total = 5;
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={i < filled ? "text-zinc-900" : "text-zinc-300"}>
            ★
          </span>
        ))}
      </div>
      <span className="text-xs text-zinc-500">{value}</span>
    </div>
  );
}

function TableCard({
  title,
  headers,
  rows
}: {
  title: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">{title}</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-y-2">
          <thead>
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-zinc-600"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="rounded-xl bg-zinc-50">
                {r.map((c, i) => {
                  const isStar = /★/.test(c);
                  return (
                    <td key={i} className="whitespace-nowrap px-3 py-2 text-sm text-zinc-800">
                      {isStar ? <StarBar value={c} /> : c}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const data = await loadPortfolio();
  const nameParts = data.name.split(" ");
  const koName = nameParts[0] ?? data.name;
  const enName = nameParts.slice(1).join(" ").trim();

  return (
    <main className="min-h-dvh bg-zinc-50">
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">
        <header className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-500">Portfolio</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
                {koName}
                {enName ? <span className="ml-2 text-zinc-400">/ {enName}</span> : null}
              </h1>
              {data.headline ? (
                <p className="mt-3 max-w-2xl text-base text-zinc-700">{data.headline}</p>
              ) : null}
              {data.profile ? (
                <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-6 text-zinc-700">
                  {data.profile}
                </p>
              ) : null}
            </div>

            <aside className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 md:min-w-[300px]">
              <p className="text-sm font-semibold text-zinc-900">Contact</p>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-sm">
                {Object.entries(data.contact).map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-4">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="text-right font-medium text-zinc-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-5">
          {data.sections.map((s, idx) => {
            if (s.type === "table") {
              return (
                <TableCard
                  key={`${s.title}-${idx}`}
                  title={s.title}
                  headers={s.table.headers}
                  rows={s.table.rows}
                />
              );
            }
            return (
              <section
                key={`${s.title}-${idx}`}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-lg font-semibold tracking-tight text-zinc-900">{s.title}</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-zinc-700">{s.text}</p>
              </section>
            );
          })}
        </div>

        {data.footnote ? (
          <footer className="mx-auto mt-10 max-w-5xl px-1 pb-6">
            <p className="text-xs text-zinc-500">{data.footnote}</p>
          </footer>
        ) : null}
      </div>
    </main>
  );
}

