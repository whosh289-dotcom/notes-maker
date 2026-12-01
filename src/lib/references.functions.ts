import { createServerFn } from "@tanstack/react-start";

export type LibraryHit = {
  title: string;
  detail?: string;
  url?: string;
};

export type LibraryResult = {
  source: string;
  region: "USA" | "EU" | "UK" | "Japan" | "Global";
  hits: LibraryHit[];
  error?: string;
};

async function safeJson(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      "User-Agent": "Notes-Maker/1.0 (education)",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function safeText(url: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Notes-Maker/1.0 (education)" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function tagAll(xml: string, tag: string) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(m[1]);
  return out;
}

function stripTags(s: string) {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

const q = (s: string) => encodeURIComponent(s);

// ---- USA ---------------------------------------------------------------
async function pubchem(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(
    `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${q(
      term
    )}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`
  );
  return (j?.PropertyTable?.Properties ?? []).slice(0, 5).map((p: any) => ({
    title: p.IUPACName || term,
    detail: `CID ${p.CID} · ${p.MolecularFormula} · M = ${p.MolecularWeight} g/mol`,
    url: `https://pubchem.ncbi.nlm.nih.gov/compound/${p.CID}`,
  }));
}

async function pubmed(term: string): Promise<LibraryHit[]> {
  const s = await safeJson(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=5&term=${q(
      term
    )}`
  );
  const ids: string[] = s?.esearchresult?.idlist ?? [];
  if (!ids.length) return [];
  const sum = await safeJson(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(",")}`
  );
  return ids.map((id) => ({
    title: sum?.result?.[id]?.title ?? id,
    detail: sum?.result?.[id]?.source,
    url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
  }));
}

async function arxiv(term: string): Promise<LibraryHit[]> {
  const xml = await safeText(
    `https://export.arxiv.org/api/query?search_query=all:${q(term)}&max_results=5`
  );
  return tagAll(xml, "entry")
    .slice(0, 5)
    .map((e) => ({
      title: stripTags(tagAll(e, "title")[0] ?? "Untitled"),
      detail: stripTags(tagAll(e, "summary")[0] ?? "").slice(0, 180),
      url: (e.match(/<id>([\s\S]*?)<\/id>/) ?? [])[1]?.trim(),
    }));
}

// ---- UK ----------------------------------------------------------------
async function europepmc(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(
    `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q(
      term
    )}&format=json&pageSize=5`
  );
  return (j?.resultList?.result ?? []).map((r: any) => ({
    title: r.title,
    detail: [r.journalTitle, r.pubYear].filter(Boolean).join(" · "),
    url: r.doi ? `https://doi.org/${r.doi}` : undefined,
  }));
}

async function chembl(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(
    `https://www.ebi.ac.uk/chembl/api/data/molecule/search?q=${q(term)}&format=json&limit=5`
  );
  return (j?.molecules ?? []).slice(0, 5).map((m: any) => ({
    title: m.pref_name || m.molecule_chembl_id,
    detail: m.molecule_properties?.full_molformula
      ? `${m.molecule_chembl_id} · ${m.molecule_properties.full_molformula}`
      : m.molecule_chembl_id,
    url: `https://www.ebi.ac.uk/chembl/compound_report_card/${m.molecule_chembl_id}/`,
  }));
}

async function crossref(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(`https://api.crossref.org/works?rows=5&query=${q(term)}`);
  return (j?.message?.items ?? []).map((i: any) => ({
    title: i.title?.[0] ?? "Untitled",
    detail: [i["container-title"]?.[0], i.publisher].filter(Boolean).join(" · "),
    url: i.URL,
  }));
}

// ---- EU ----------------------------------------------------------------
async function openalex(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(
    `https://api.openalex.org/works?per-page=5&search=${q(term)}&mailto=support@lovable.dev`
  );
  return (j?.results ?? []).map((w: any) => ({
    title: w.display_name,
    detail: [w.publication_year, w.type].filter(Boolean).join(" · "),
    url: w.doi ?? w.id,
  }));
}

async function zenodo(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(`https://zenodo.org/api/records?size=5&q=${q(term)}`);
  return (j?.hits?.hits ?? []).map((h: any) => ({
    title: h.metadata?.title ?? h.title,
    detail: h.metadata?.resource_type?.title,
    url: h.links?.self_html ?? h.doi_url,
  }));
}

async function doaj(term: string): Promise<LibraryHit[]> {
  const j = await safeJson(`https://doaj.org/api/search/articles/${q(term)}?pageSize=5`);
  return (j?.results ?? []).map((r: any) => ({
    title: r.bibjson?.title ?? "Untitled",
    detail: r.bibjson?.journal?.title,
    url: r.bibjson?.link?.[0]?.url,
  }));
}

// ---- Japan -------------------------------------------------------------
async function jstage(term: string): Promise<LibraryHit[]> {
  const xml = await safeText(
    `https://api.jstage.jst.go.jp/searchapi/do?service=3&text=${q(term)}&count=5`
  );
  return tagAll(xml, "entry")
    .slice(0, 5)
    .map((e) => ({
      title: stripTags(tagAll(e, "article_title")[0] ?? "Untitled").slice(0, 200),
      detail: stripTags(tagAll(e, "material_title")[0] ?? ""),
      url: stripTags(tagAll(e, "article_link")[0] ?? "") || undefined,
    }));
}

async function ndlSearch(term: string): Promise<LibraryHit[]> {
  const xml = await safeText(
    `https://ndlsearch.ndl.go.jp/api/opensearch?any=${q(term)}&cnt=5`
  );
  return tagAll(xml, "item")
    .slice(0, 5)
    .map((e) => ({
      title: stripTags(tagAll(e, "title")[0] ?? "Untitled"),
      detail: stripTags(tagAll(e, "author")[0] ?? ""),
      url: stripTags(tagAll(e, "link")[0] ?? "") || undefined,
    }));
}

const SOURCES: {
  source: string;
  region: LibraryResult["region"];
  run: (t: string) => Promise<LibraryHit[]>;
}[] = [
  { source: "PubChem (NIH)", region: "USA", run: pubchem },
  { source: "PubMed (NCBI)", region: "USA", run: pubmed },
  { source: "arXiv (Cornell)", region: "USA", run: arxiv },
  { source: "Europe PMC (EMBL-EBI)", region: "UK", run: europepmc },
  { source: "ChEMBL (EMBL-EBI)", region: "UK", run: chembl },
  { source: "Crossref", region: "UK", run: crossref },
  { source: "OpenAlex", region: "EU", run: openalex },
  { source: "Zenodo (CERN)", region: "EU", run: zenodo },
  { source: "DOAJ", region: "EU", run: doaj },
  { source: "J-STAGE (JST)", region: "Japan", run: jstage },
  { source: "NDL Search", region: "Japan", run: ndlSearch },
];

export const searchLibraries = createServerFn({ method: "POST" })
  .validator((data: { query: string }) => {
    if (!data || typeof data.query !== "string") {
      throw new Error("Invalid query input");
    }
    const clean = data.query.replace(/[\x00-\x1F\x7F]/g, "").slice(0, 200).trim();
    return { query: clean };
  })
  .handler(async ({ data }): Promise<{ results: LibraryResult[] }> => {
    const term = data.query;
    if (!term) return { results: [] };

    // Query external databases directly (PubChem, PubMed, arXiv, Crossref, OpenAlex, etc.)
    const results = await Promise.all(
      SOURCES.map(async ({ source, region, run }): Promise<LibraryResult> => {
        try {
          const hits = await Promise.race([
            run(term),
            new Promise<LibraryHit[]>((_, rej) =>
              setTimeout(() => rej(new Error("timeout")), 6000)
            ),
          ]);
          return { source, region, hits: (hits || []).filter((h) => h && h.title) };
        } catch (e: any) {
          return { source, region, hits: [], error: e?.message ?? "unavailable" };
        }
      })
    );

    return { results };
  });
