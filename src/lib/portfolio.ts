import { readFile } from "node:fs/promises";
import path from "node:path";

export type MarkdownTable = {
  headers: string[];
  rows: string[][];
};

export type PortfolioData = {
  name: string;
  headline?: string;
  contact: Record<string, string>;
  profile?: string;
  sections: Array<
    | { type: "table"; title: string; table: MarkdownTable }
    | { type: "text"; title: string; text: string }
  >;
  footnote?: string;
};

function normalizeLine(line: string) {
  return line.replace(/\r/g, "").trimEnd();
}

function parseTable(lines: string[], startIdx: number): { table: MarkdownTable; nextIdx: number } | null {
  const headerLine = normalizeLine(lines[startIdx] ?? "");
  const sepLine = normalizeLine(lines[startIdx + 1] ?? "");
  if (!headerLine.includes("|") || !sepLine.includes("|")) return null;
  if (!/^\|?[\s:-]+\|/.test(sepLine)) return null;

  const splitRow = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const headers = splitRow(headerLine);
  const rows: string[][] = [];

  let i = startIdx + 2;
  for (; i < lines.length; i++) {
    const l = normalizeLine(lines[i]);
    if (!l.trim()) break;
    if (!l.includes("|")) break;
    if (/^---+$/.test(l.replace(/\s/g, ""))) break;
    rows.push(splitRow(l));
  }

  return { table: { headers, rows }, nextIdx: i };
}

function stripMdBold(s: string) {
  return s.replace(/\*\*(.*?)\*\*/g, "$1");
}

export async function loadPortfolio(): Promise<PortfolioData> {
  const mdPath = path.join(process.cwd(), "docs", "Porfolio.md");
  const raw = await readFile(mdPath, "utf8");
  const lines = raw.split("\n").map(normalizeLine);

  let name = "Portfolio";
  let headline: string | undefined;
  const contact: Record<string, string> = {};
  let profile: string | undefined;
  const sections: PortfolioData["sections"] = [];
  let footnote: string | undefined;

  let currentH2: string | null = null;
  let currentH3: string | null = null;

  const findLastTextSection = (title: string) => {
    for (let j = sections.length - 1; j >= 0; j--) {
      const s = sections[j];
      if (s.type === "text" && s.title === title) return s;
    }
    return undefined;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("# ")) {
      name = trimmed.slice(2).trim();
      continue;
    }
    if (trimmed.startsWith("## ")) {
      currentH2 = trimmed.slice(3).trim();
      currentH3 = null;
      if (!headline && currentH2 && !currentH2.toLowerCase().includes("profile")) {
        // 헤드라인으로 쓰기 좋은 첫 H2를 잡되, Profile은 제외
        headline = currentH2;
      }
      continue;
    }
    if (trimmed.startsWith("### ")) {
      currentH3 = trimmed.slice(4).trim();
      continue;
    }

    if (trimmed === "---") {
      continue;
    }

    if (trimmed.startsWith("*") && trimmed.endsWith("*")) {
      footnote = trimmed.replace(/^\*/, "").replace(/\*$/, "");
      continue;
    }

    if (currentH3 === "Contact" && trimmed.startsWith("- ")) {
      const item = stripMdBold(trimmed.slice(2).trim());
      const idx = item.indexOf(":");
      if (idx !== -1) {
        const k = item.slice(0, idx).trim();
        const v = item.slice(idx + 1).trim();
        contact[k] = v;
      }
      continue;
    }

    if (currentH2 === "Profile") {
      profile = profile ? `${profile}\n${trimmed}` : trimmed;
      continue;
    }

    // Table sections under an H2
    if (currentH2) {
      const t = parseTable(lines, i);
      if (t) {
        sections.push({ type: "table", title: currentH2, table: t.table });
        i = t.nextIdx - 1;
        continue;
      }
    }

    // 기타 텍스트 섹션 (예: Available Schedule의 주석 등)
    if (currentH2) {
      const existingText = findLastTextSection(currentH2);
      if (existingText) {
        existingText.text += `\n${trimmed}`;
      } else {
        sections.push({ type: "text", title: currentH2, text: trimmed });
      }
      continue;
    }
  }

  return { name, headline, contact, profile, sections, footnote };
}

