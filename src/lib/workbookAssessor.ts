// Pure TypeScript, zero-dependency workbook parser & intelligent assessment engine
// Supports: SpreadsheetML (.xls XML), OOXML (.xlsx ZIP via DecompressionStream), and CSV (.csv)
// Security: Treats all uploaded files as untrusted; never executes macros or embedded scripts.

export type ErrorCategory =
  | "correct"
  | "valid_alternative"
  | "incorrect_function"
  | "incorrect_reference"
  | "incorrect_criteria"
  | "incorrect_logic"
  | "incomplete_coverage"
  | "hardcoded"
  | "formula_error"
  | "correct_formula_bad_data"
  | "missing"
  | "unverified";

export type TaskEvalStatus = "Correct" | "Partially Correct" | "Needs Improvement";

export type PerformanceClass =
  | "Outstanding"
  | "Proficient"
  | "Developing"
  | "Needs Improvement";

export interface RubricDimension {
  key:
    | "formula_accuracy"
    | "output_accuracy"
    | "business_logic"
    | "data_integrity"
    | "task_completion"
    | "reporting_quality";
  label: string;
  weight: number; // sums to 100
  rawScore: number; // 0-100
  weightedScore: number; // rawScore * weight / 100
  summary: string;
}

export interface FormulaAuditItem {
  taskId: string;
  taskLabel: string;
  cellRef: string;
  sheetName: string;
  actualFormula: string;
  cachedValue: string;
  errorCategory: ErrorCategory;
  categoryLabel: string;
  expectedLogic: string;
  issue: string;
  alternativeAccepted: boolean;
  verifiedValue: boolean;
}

export interface TaskEvaluation {
  taskId: string;
  taskLabel: string;
  weight: number;
  status: TaskEvalStatus;
  score: number; // 0-100
  targetLocation: string;
  coveragePct: number;
  formulaCount: number;
  hardcodedCount: number;
  errorCount: number;
  whatIsRight: string;
  whatIsWrong: string;
  rootCause: string;
  impact: string;
}

export interface MistakeCorrection {
  taskId: string;
  taskLabel: string;
  cellRef: string;
  actualSubmission: string;
  errorCategory: ErrorCategory;
  whatWentWrong: string;
  suggestedCorrection: string;
  expectedResult: string;
  businessImpact: string;
  excelVersionNote: string;
}

export interface AssessmentResult {
  assessmentId: string;
  rubricVersion: string;
  assessedAt: string;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  scenarioId: string;
  scenarioTitle: string;
  attemptNumber: number;
  excelVersion: string;
  fileName: string;
  fileFormat: "xls-xml" | "xlsx" | "csv" | "rejected";
  fileSizeBytes: number;
  submissionStatus: "Assessed" | "Assessed with Limitations" | "Rejected";
  overallScore: number; // 0-100 after penalties
  rawWeightedScore: number; // 0-100 before penalties
  pausePenalty: number;
  aiPenalty: number;
  passed: boolean;
  passThreshold: number;
  performanceClass: PerformanceClass;
  completionStatus: string;
  rubric: RubricDimension[];
  tasks: TaskEvaluation[];
  formulaAudit: FormulaAuditItem[];
  mistakes: MistakeCorrection[];
  feedback: {
    didWell: string[];
    improvements: string[];
    nextSteps: string[];
  };
  limitations: string[];
  workbookStats: {
    sheetCount: number;
    sheetNames: string[];
    totalCellsParsed: number;
    formulaCellsFound: number;
    hardcodedOutputCells: number;
    formulaErrorCells: number;
    sourceRowsDetected: number;
    expectedRows: number;
    hasFormattingStyles: boolean;
    hasSummaryOrGuideSheet: boolean;
  };
}

export interface AssessmentTaskSpec {
  id: string;
  label: string;
  weight: number;
  prompt: string;
  prefixes: string[];
  example: string;
  targetType?: "row" | "kpi";
}

export interface AssessmentInput {
  fileName: string;
  fileSizeBytes: number;
  bytes: Uint8Array;
  projectId: string;
  projectCode: string;
  projectTitle: string;
  passThreshold: number;
  scenarioId: string;
  scenarioTitle: string;
  attemptNumber: number;
  excelVersion: string;
  expectedRowCount: number;
  expectedHeaders: string[];
  tasks: AssessmentTaskSpec[];
  formulaInputs?: Record<string, string>;
  pausePenalty?: number;
  aiPenalty?: number;
  sourceIntegritySampleCount?: number;
}

export interface ParsedCell {
  row: number; // 1-based
  col: number; // 1-based
  ref: string; // e.g. O2
  formula?: string; // normalized A1 formula starting with '='
  rawFormula?: string; // original R1C1 or A1
  value: string;
  dataType?: "String" | "Number" | "Boolean" | "DateTime" | "Error" | "Empty";
  styleId?: string;
}

export interface ParsedSheet {
  name: string;
  cells: ParsedCell[];
  cellMap: Record<string, ParsedCell>;
  maxRow: number;
  maxCol: number;
}

export interface ParsedWorkbook {
  format: "xls-xml" | "xlsx" | "csv";
  sheets: ParsedSheet[];
  hasNumberFormats: boolean;
  hasBordersOrColors: boolean;
  parseWarnings: string[];
}

const EXCEL_ERROR_TOKENS = ["#REF!", "#NAME?", "#VALUE!", "#DIV/0!", "#N/A", "#NUM!", "#NULL!"];

const VERSION_RESTRICTED_FUNCTIONS: Record<string, string[]> = {
  "Excel 2016": ["XLOOKUP", "XMATCH", "FILTER", "UNIQUE", "SORT", "SORTBY", "IFS", "TEXTJOIN", "MAXIFS", "MINIFS", "SWITCH", "LET", "LAMBDA", "TEXTSPLIT", "VSTACK", "HSTACK", "GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE"],
  "Excel 2019": ["XLOOKUP", "XMATCH", "FILTER", "UNIQUE", "SORT", "SORTBY", "LET", "LAMBDA", "TEXTSPLIT", "VSTACK", "HSTACK", "GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE"],
  "Excel 2021": ["GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE", "TEXTSPLIT", "VSTACK", "HSTACK", "LAMBDA"],
  "Excel 2024 (Office LTSC 2024)": ["GROUPBY", "PIVOTBY", "REGEXTEST", "REGEXEXTRACT", "REGEXREPLACE"],
  "Microsoft 365": [],
};

// Equivalent function groups accepted as valid alternatives without penalty
const EQUIVALENT_GROUPS: string[][] = [
  ["XLOOKUP", "INDEX", "VLOOKUP", "LOOKUP", "SUMIFS"],
  ["SUMIFS", "SUMIF", "SUMPRODUCT", "FILTER", "SUM"],
  ["COUNTIFS", "COUNTIF", "SUMPRODUCT", "COUNTA"],
  ["AVERAGEIFS", "AVERAGEIF", "AVERAGE", "SUMIFS"],
  ["IFS", "IF", "SWITCH", "CHOOSE"],
  ["UNIQUE", "COUNTIF", "MATCH", "FREQUENCY"],
  ["FILTER", "IF", "INDEX", "AGGREGATE"],
  ["MAXIFS", "MAX", "LARGE", "AGGREGATE"],
  ["MINIFS", "MIN", "SMALL", "AGGREGATE"],
  ["TEXTJOIN", "CONCAT", "CONCATENATE"],
  ["IFERROR", "IFNA", "ISERROR", "ISNA"],
];

const ERROR_CATEGORY_LABELS: Record<ErrorCategory, string> = {
  correct: "Benar (Formula Tepat)",
  valid_alternative: "Valid (Pendekatan Alternatif)",
  incorrect_function: "Incorrect function selection",
  incorrect_reference: "Incorrect cell reference",
  incorrect_criteria: "Incorrect criteria",
  incorrect_logic: "Incorrect calculation logic",
  incomplete_coverage: "Incomplete formula coverage",
  hardcoded: "Hardcoded output",
  formula_error: "Formula error",
  correct_formula_bad_data: "Correct formula with incorrect source data",
  missing: "Belum diisi",
  unverified: "Tidak dapat diverifikasi otomatis",
};

export function colToLetter(col: number): string {
  let c = Math.max(1, Math.floor(col));
  let s = "";
  while (c > 0) {
    const rem = (c - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    c = Math.floor((c - 1) / 26);
  }
  return s;
}

export function letterToCol(letters: string): number {
  let col = 0;
  const up = letters.toUpperCase();
  for (let i = 0; i < up.length; i++) {
    col = col * 26 + (up.charCodeAt(i) - 64);
  }
  return col;
}

export function parseA1Ref(ref: string): { row: number; col: number } | null {
  const m = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(ref.trim());
  if (!m) return null;
  return { col: letterToCol(m[1]), row: parseInt(m[2], 10) };
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function getAttr(attrStr: string, name: string): string | undefined {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*"([^"]*)"`, "i");
  const m = re.exec(attrStr);
  return m ? decodeXmlEntities(m[1]) : undefined;
}

/** Converts SpreadsheetML R1C1 formula references into readable A1 notation. */
export function convertR1C1ToA1(formula: string, curRow: number, curCol: number): string {
  if (!formula) return formula;
  const clean = formula.startsWith("=") ? formula : `=${formula}`;
  // Preserve quoted string literals
  const parts = clean.split(/("(?:[^"]|"")*")/g);
  const converted = parts.map((part, idx) => {
    if (idx % 2 === 1) return part;
    // Match full R1C1 cell tokens like R[-1]C, R2C[3], R2C5, RC[-2]
    let out = part.replace(/R(\[-?\d+\]|\d+)?C(\[-?\d+\]|\d+)?(?![A-Za-z0-9_])/gi, (match, rPart, cPart, offset, whole) => {
      // Skip words that accidentally end in RC or contain letters right before R
      if (offset > 0 && /[A-Za-z0-9_]/.test(whole[offset - 1])) return match;
      let r = curRow;
      let rAbs = false;
      if (rPart) {
        if (rPart.startsWith("[")) {
          r = curRow + parseInt(rPart.slice(1, -1), 10);
        } else {
          r = parseInt(rPart, 10);
          rAbs = true;
        }
      }
      let c = curCol;
      let cAbs = false;
      if (cPart) {
        if (cPart.startsWith("[")) {
          c = curCol + parseInt(cPart.slice(1, -1), 10);
        } else {
          c = parseInt(cPart, 10);
          cAbs = true;
        }
      }
      if (r < 1 || c < 1 || !Number.isFinite(r) || !Number.isFinite(c)) return match;
      return `${cAbs ? "$" : ""}${colToLetter(c)}${rAbs ? "$" : ""}${r}`;
    });
    // Match standalone column references like C[-1]:C[-1] or C3
    out = out.replace(/(?<![A-Za-z0-9_])C(\[-?\d+\]|\d+)(?=\s*[:),;+\-*/&]|$)/gi, (match, cPart) => {
      let c = curCol;
      let cAbs = false;
      if (cPart.startsWith("[")) {
        c = curCol + parseInt(cPart.slice(1, -1), 10);
      } else {
        c = parseInt(cPart, 10);
        cAbs = true;
      }
      if (c < 1 || !Number.isFinite(c)) return match;
      return `${cAbs ? "$" : ""}${colToLetter(c)}`;
    });
    return out;
  });
  return converted.join("");
}

/** Parses SpreadsheetML (.xls XML) generated by Excel / FUNCEL. */
export function parseSpreadsheetML(xmlText: string): ParsedWorkbook {
  const sheets: ParsedSheet[] = [];
  const parseWarnings: string[] = [];
  const hasNumberFormats = /<NumberFormat\b[^>]*ss:Format="(?!General")/i.test(xmlText);
  const hasBordersOrColors = /<Interior\b[^>]*ss:Color=/i.test(xmlText) || /<Borders\b/i.test(xmlText);

  const wsRegex = /<Worksheet\b([^>]*)>([\s\S]*?)<\/Worksheet>/gi;
  let wsMatch: RegExpExecArray | null;
  while ((wsMatch = wsRegex.exec(xmlText)) !== null) {
    const wsName = getAttr(wsMatch[1], "ss:Name") || `Sheet${sheets.length + 1}`;
    const wsBody = wsMatch[2];
    const cells: ParsedCell[] = [];
    const cellMap: Record<string, ParsedCell> = {};
    let maxRow = 0;
    let maxCol = 0;

    const rowRegex = /<Row\b([^>]*)>([\s\S]*?)<\/Row>/gi;
    let rowMatch: RegExpExecArray | null;
    let curRow = 0;
    while ((rowMatch = rowRegex.exec(wsBody)) !== null) {
      const rIdxAttr = getAttr(rowMatch[1], "ss:Index");
      curRow = rIdxAttr ? parseInt(rIdxAttr, 10) : curRow + 1;
      const rowBody = rowMatch[2];

      const cellRegex = /<Cell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/Cell>)/gi;
      let cellMatch: RegExpExecArray | null;
      let curCol = 0;
      while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
        const cAttrs = cellMatch[1];
        const cBody = cellMatch[2] || "";
        const cIdxAttr = getAttr(cAttrs, "ss:Index");
        curCol = cIdxAttr ? parseInt(cIdxAttr, 10) : curCol + 1;
        const mergeAcrossAttr = getAttr(cAttrs, "ss:MergeAcross");
        const rawFormula = getAttr(cAttrs, "ss:Formula");
        const styleId = getAttr(cAttrs, "ss:StyleID");

        let value = "";
        let dataType: ParsedCell["dataType"] = "Empty";
        const dataMatch = /<(?:ss:)?Data\b([^>]*)>([\s\S]*?)<\/(?:ss:)?Data>/i.exec(cBody);
        if (dataMatch) {
          const dt = getAttr(dataMatch[1], "ss:Type") || "String";
          if (dt === "Number" || dt === "Boolean" || dt === "DateTime" || dt === "Error" || dt === "String") {
            dataType = dt;
          }
          value = decodeXmlEntities(dataMatch[2].replace(/<[^>]+>/g, "")).trim();
        }
        const formula = rawFormula ? convertR1C1ToA1(rawFormula, curRow, curCol) : undefined;
        if (formula || value) {
          const ref = `${colToLetter(curCol)}${curRow}`;
          const parsedCell: ParsedCell = {
            row: curRow,
            col: curCol,
            ref,
            formula,
            rawFormula,
            value,
            dataType,
            styleId,
          };
          cells.push(parsedCell);
          cellMap[ref] = parsedCell;
          if (curRow > maxRow) maxRow = curRow;
          if (curCol > maxCol) maxCol = curCol;
        }
        if (mergeAcrossAttr) {
          curCol += parseInt(mergeAcrossAttr, 10) || 0;
        }
      }
    }
    sheets.push({ name: wsName, cells, cellMap, maxRow, maxCol });
  }

  if (sheets.length === 0) {
    parseWarnings.push("Tidak ditemukan tag &lt;Worksheet&gt; valid di file SpreadsheetML XML.");
  }

  return { format: "xls-xml", sheets, hasNumberFormats, hasBordersOrColors, parseWarnings };
}

/** Parses RFC-4180 CSV into a single-sheet workbook. */
export function parseCsvWorkbook(csvText: string): ParsedWorkbook {
  const clean = csvText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && clean[i + 1] === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const cells: ParsedCell[] = [];
  const cellMap: Record<string, ParsedCell> = {};
  let maxRow = 0;
  let maxCol = 0;

  rows.forEach((cols, rIdx) => {
    cols.forEach((val, cIdx) => {
      const trimmed = val.trim();
      if (!trimmed) return;
      const r = rIdx + 1;
      const c = cIdx + 1;
      const ref = `${colToLetter(c)}${r}`;
      const isFormulaText = trimmed.startsWith("=");
      const isNum = !isFormulaText && /^-?\d+(\.\d+)?$/.test(trimmed.replace(/,/g, ""));
      const cell: ParsedCell = {
        row: r,
        col: c,
        ref,
        formula: isFormulaText ? trimmed : undefined,
        value: trimmed,
        dataType: isNum ? "Number" : "String",
      };
      cells.push(cell);
      cellMap[ref] = cell;
      if (r > maxRow) maxRow = r;
      if (c > maxCol) maxCol = c;
    });
  });

  return {
    format: "csv",
    sheets: [{ name: "CSV_Data", cells, cellMap, maxRow, maxCol }],
    hasNumberFormats: false,
    hasBordersOrColors: false,
    parseWarnings: ["Format CSV hanya menyimpan nilai teks/angka tanpa rumus atau formatting Excel asli."],
  };
}

function readU16(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readU32(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  try {
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    await writer.write(copy);
    await writer.close();
    const resp = new Response(ds.readable);
    const buf = await resp.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

/** Pure-JS OOXML (.xlsx) ZIP extractor reading workbook.xml, sharedStrings.xml, and worksheet XMLs. */
export async function parseXlsxWorkbook(bytes: Uint8Array): Promise&lt;ParsedWorkbook&gt; {
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const entries: Record<string, Uint8Array> = {};
  const parseWarnings: string[] = [];

  // Find End of Central Directory record (0x06054b50)
  let eocdOffset = -1;
  const minPos = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= minPos; i--) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset < 0) {
    parseWarnings.push("Struktur arsip ZIP .xlsx tidak valid atau rusak.");
    return { format: "xlsx", sheets: [], hasNumberFormats: false, hasBordersOrColors: false, parseWarnings };
  }

  const cdCount = readU16(bytes, eocdOffset + 10);
  const cdOffset = readU32(bytes, eocdOffset + 16);
  let pos = cdOffset;

  for (let i = 0; i < cdCount && pos + 46 <= bytes.length; i++) {
    if (readU32(bytes, pos) !== 0x02014b50) break;
    const method = readU16(bytes, pos + 10);
    const compSize = readU32(bytes, pos + 20);
    const nameLen = readU16(bytes, pos + 28);
    const extraLen = readU16(bytes, pos + 30);
    const commentLen = readU16(bytes, pos + 32);
    const lfhOffset = readU32(bytes, pos + 42);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    const needed =
      name === "xl/workbook.xml" ||
      name === "xl/sharedStrings.xml" ||
      name === "xl/styles.xml" ||
      name === "xl/_rels/workbook.xml.rels" ||
      /^xl\/worksheets\/sheet\d+\.xml$/i.test(name);
    if (!needed) continue;
    if (lfhOffset + 30 > bytes.length || readU32(bytes, lfhOffset) !== 0x04034b50) continue;

    const lfhNameLen = readU16(bytes, lfhOffset + 26);
    const lfhExtraLen = readU16(bytes, lfhOffset + 28);
    const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compSize);
    if (method === 0) {
      entries[name] = rawSlice;
    } else if (method === 8) {
      const inflated = await inflateRaw(rawSlice);
      if (inflated) {
        entries[name] = inflated;
      } else {
        parseWarnings.push(`Gagal mendekompresi ${name} pada browser ini.`);
      }
    } else {
      parseWarnings.push(`Metode kompresi tidak didukung untuk ${name}.`);
    }
  }

  // Parse shared strings
  const sharedStrings: string[] = [];
  if (entries["xl/sharedStrings.xml"]) {
    const ssXml = decoder.decode(entries["xl/sharedStrings.xml"]);
    const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/gi;
    let siMatch: RegExpExecArray | null;
    while ((siMatch = siRegex.exec(ssXml)) !== null) {
      const tMatches = siMatch[1].match(/<t\b[^>]*>([\s\S]*?)<\/t>/gi) || [];
      const joined = tMatches
        .map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, "")))
        .join("");
      sharedStrings.push(joined);
    }
  }

  // Parse style hints
  let hasNumberFormats = false;
  let hasBordersOrColors = false;
  if (entries["xl/styles.xml"]) {
    const stXml = decoder.decode(entries["xl/styles.xml"]);
    hasNumberFormats = /<numFmt\b/i.test(stXml);
    hasBordersOrColors = /<fill\b/i.test(stXml) && /fgColor/i.test(stXml);
  }

  // Map sheet names via workbook.xml + rels
  const sheetNamesByPath: Record<string, string> = {};
  if (entries["xl/workbook.xml"] && entries["xl/_rels/workbook.xml.rels"]) {
    const wbXml = decoder.decode(entries["xl/workbook.xml"]);
    const relsXml = decoder.decode(entries["xl/_rels/workbook.xml.rels"]);
    const relMap: Record<string, string> = {};
    const relRe = /<Relationship\b([^>]*)\/?>/gi;
    let rm: RegExpExecArray | null;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const id = getAttr(rm[1], "Id");
      const target = getAttr(rm[1], "Target");
      if (id && target) {
        relMap[id] = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^xl\//, "")}`;
      }
    }
    const shRe = /<sheet\b([^>]*)\/?>/gi;
    let sm: RegExpExecArray | null;
    while ((sm = shRe.exec(wbXml)) !== null) {
      const nm = getAttr(sm[1], "name");
      const rid = getAttr(sm[1], "r:id");
      if (nm && rid && relMap[rid]) {
        sheetNamesByPath[relMap[rid]] = nm;
      }
    }
  }

  // Parse worksheets
  const sheetPaths = Object.keys(entries)
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const sheets: ParsedSheet[] = [];
  for (let sIdx = 0; sIdx < sheetPaths.length; sIdx++) {
    const sp = sheetPaths[sIdx];
    const xml = decoder.decode(entries[sp]);
    const name = sheetNamesByPath[sp] || `Sheet${sIdx + 1}`;
    const cells: ParsedCell[] = [];
    const cellMap: Record<string, ParsedCell> = {};
    let maxRow = 0;
    let maxCol = 0;

    const cRegex = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/gi;
    let cm: RegExpExecArray | null;
    while ((cm = cRegex.exec(xml)) !== null) {
      const attrs = cm[1];
      const body = cm[2] || "";
      const refAttr = getAttr(attrs, "r");
      if (!refAttr) continue;
      const coords = parseA1Ref(refAttr);
      if (!coords) continue;
      const tAttr = getAttr(attrs, "t") || "";
      const sAttr = getAttr(attrs, "s");

      const fMatch = /<f\b[^>]*>([\s\S]*?)<\/f>/i.exec(body);
      const rawF = fMatch ? decodeXmlEntities(fMatch[1]).trim() : "";
      const formula = rawF ? (rawF.startsWith("=") ? rawF : `=${rawF}`) : undefined;

      let value = "";
      let dataType: ParsedCell["dataType"] = "Empty";
      const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(body);
      const isMatch = /<is\b[^>]*>([\s\S]*?)<\/is>/i.exec(body);

      if (tAttr === "s" && vMatch) {
        const idx = parseInt(vMatch[1], 10);
        value = sharedStrings[idx] ?? "";
        dataType = "String";
      } else if (tAttr === "inlineStr" && isMatch) {
        const tMatches = isMatch[1].match(/<t\b[^>]*>([\s\S]*?)<\/t>/gi) || [];
        value = tMatches.map((t) => decodeXmlEntities(t.replace(/<[^>]+>/g, ""))).join("");
        dataType = "String";
      } else if (tAttr === "e" && vMatch) {
        value = decodeXmlEntities(vMatch[1]).trim();
        dataType = "Error";
      } else if (tAttr === "b" && vMatch) {
        value = vMatch[1] === "1" ? "TRUE" : "FALSE";
        dataType = "Boolean";
      } else if (vMatch) {
        value = decodeXmlEntities(vMatch[1]).trim();
        dataType = tAttr === "str" ? "String" : "Number";
      }

      if (formula || value) {
        const ref = `${colToLetter(coords.col)}${coords.row}`;
        const cell: ParsedCell = {
          row: coords.row,
          col: coords.col,
          ref,
          formula,
          rawFormula: rawF || undefined,
          value,
          dataType,
          styleId: sAttr,
        };
        cells.push(cell);
        cellMap[ref] = cell;
        if (coords.row > maxRow) maxRow = coords.row;
        if (coords.col > maxCol) maxCol = coords.col;
      }
    }
    sheets.push({ name, cells, cellMap, maxRow, maxCol });
  }

  if (sheets.length === 0 && parseWarnings.length === 0) {
    parseWarnings.push("Tidak ditemukan worksheet yang dapat dibaca pada file .xlsx.");
  }

  return { format: "xlsx", sheets, hasNumberFormats, hasBordersOrColors, parseWarnings };
}

/** Extract uppercase Excel function names used inside a formula string. */
export function extractFunctions(formula: string): string[] {
  if (!formula) return [];
  const noStrings = formula.replace(/"(?:[^"]|"")*"/g, "");
  const matches = noStrings.match(/\b([A-Z][A-Z0-9_.]+)\s*\(/gi) || [];
  const unique: string[] = [];
  for (const m of matches) {
    const fn = m.replace(/\s*\($/, "").toUpperCase();
    if (!unique.includes(fn)) unique.push(fn);
  }
  return unique;
}

function areFunctionsEquivalent(usedFuncs: string[], expectedPrefixes: string[]): boolean {
  const expectedNorm = expectedPrefixes
    .map((p) => p.replace(/[^A-Za-z0-9_.]/g, "").toUpperCase())
    .filter(Boolean);
  if (usedFuncs.some((fn) => expectedNorm.includes(fn))) return false; // exact match, not alt
  for (const grp of EQUIVALENT_GROUPS) {
    const expInGrp = expectedNorm.some((e) => grp.includes(e));
    const usedInGrp = usedFuncs.some((u) => grp.includes(u));
    if (expInGrp && usedInGrp) return true;
  }
  return false;
}

function hasExcelError(cell: ParsedCell): string | null {
  const valUp = (cell.value || "").toUpperCase();
  for (const tok of EXCEL_ERROR_TOKENS) {
    if (valUp.includes(tok)) return tok;
  }
  const fUp = (cell.formula || "").toUpperCase();
  for (const tok of EXCEL_ERROR_TOKENS) {
    if (fUp.includes(tok)) return tok;
  }
  return null;
}

function buildRubricWeights(projectId: string): Record<RubricDimension["key"], number> {
  // Sums strictly to 100
  if (projectId.includes("ACC") || projectId.includes("FIN") || projectId.includes("BANK")) {
    return {
      formula_accuracy: 25,
      output_accuracy: 30,
      business_logic: 20,
      data_integrity: 10,
      task_completion: 10,
      reporting_quality: 5,
    };
  }
  if (projectId.includes("ARAP") || projectId.includes("BUDGET") || projectId.includes("SAAS")) {
    return {
      formula_accuracy: 30,
      output_accuracy: 25,
      business_logic: 20,
      data_integrity: 10,
      task_completion: 10,
      reporting_quality: 5,
    };
  }
  return {
    formula_accuracy: 30,
    output_accuracy: 25,
    business_logic: 20,
    data_integrity: 10,
    task_completion: 10,
    reporting_quality: 5,
  };
}

function classifyScore(score: number): PerformanceClass {
  if (score >= 90) return "Outstanding";
  if (score >= 75) return "Proficient";
  if (score >= 60) return "Developing";
  return "Needs Improvement";
}

function makeRejectedResult(input: AssessmentInput, reason: string): AssessmentResult {
  return {
    assessmentId: `ASM-${Date.now().toString(36).toUpperCase()}`,
    rubricVersion: "v1.0-mod8",
    assessedAt: new Date().toISOString(),
    projectId: input.projectId,
    projectCode: input.projectCode,
    projectTitle: input.projectTitle,
    scenarioId: input.scenarioId,
    scenarioTitle: input.scenarioTitle,
    attemptNumber: input.attemptNumber,
    excelVersion: input.excelVersion,
    fileName: input.fileName,
    fileFormat: "rejected",
    fileSizeBytes: input.fileSizeBytes,
    submissionStatus: "Rejected",
    overallScore: 0,
    rawWeightedScore: 0,
    pausePenalty: 0,
    aiPenalty: 0,
    passed: false,
    passThreshold: input.passThreshold,
    performanceClass: "Needs Improvement",
    completionStatus: "Ditolak — Format Tidak Aman / Tidak Didukung",
    rubric: [],
    tasks: [],
    formulaAudit: [],
    mistakes: [],
    feedback: {
      didWell: [],
      improvements: [reason],
      nextSteps: ["Simpan ulang workbook dalam format .xlsx atau .xls (tanpa macro) lalu upload kembali."],
    },
    limitations: [reason],
    workbookStats: {
      sheetCount: 0,
      sheetNames: [],
      totalCellsParsed: 0,
      formulaCellsFound: 0,
      hardcodedOutputCells: 0,
      formulaErrorCells: 0,
      sourceRowsDetected: 0,
      expectedRows: input.expectedRowCount,
      hasFormattingStyles: false,
      hasSummaryOrGuideSheet: false,
    },
  };
}

function detectFormat(fileName: string, bytes: Uint8Array): "xls-xml" | "xlsx" | "csv" | "rejected" {
  const lower = fileName.toLowerCase();
  if (/\.(xlsm|xlsb|xltm|xlam|exe|bat|cmd|sh|js|vbs|ps1)$/.test(lower)) {
    return "rejected";
  }
  // Check ZIP magic bytes (PK\x03\x04) for .xlsx
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  ) {
    return "xlsx";
  }
  // Check SpreadsheetML XML text
  const head = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(0, Math.min(2048, bytes.length)));
  if (/<Workbook\b/i.test(head) || /urn:schemas-microsoft-com:office:spreadsheet/i.test(head) || /<\?mso-application/i.test(head)) {
    return "xls-xml";
  }
  if (lower.endsWith(".csv")) {
    return "csv";
  }
  // Legacy binary .xls (OLE2 CFBF D0 CF 11 E0) is unsupported without external binary parser
  if (
    bytes.length >= 4 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0
  ) {
    return "rejected";
  }
  if (lower.endsWith(".xls") && head.includes("<")) {
    return "xls-xml";
  }
  return "rejected";
}

function sanitizeFormulaForExcelVersion(example: string, excelVer: string): { text: string; note: string } {
  const restricted = VERSION_RESTRICTED_FUNCTIONS[excelVer] || [];
  const used = extractFunctions(example);
  const bad = used.filter((fn) => restricted.includes(fn));
  if (bad.length === 0) {
    return { text: example, note: `Kompatibel dengan ${excelVer}.` };
  }
  if (bad.includes("XLOOKUP")) {
    return {
      text: "Gunakan INDEX(range_hasil; MATCH(lookup_value; range_kunci; 0)) atau VLOOKUP(..., FALSE) sebagai alternatif.",
      note: `XLOOKUP tidak tersedia di ${excelVer}; alternatif INDEX/MATCH direkomendasikan.`,
    };
  }
  if (bad.includes("IFS")) {
    return {
      text: "Gunakan IF bersarang: =IF(kondisi1; hasil1; IF(kondisi2; hasil2; hasil_lain)).",
      note: `IFS tidak tersedia di ${excelVer}; gunakan IF bersarang.`,
    };
  }
  if (bad.includes("FILTER") || bad.includes("UNIQUE") || bad.includes("SORT")) {
    return {
      text: "Gunakan kombinasi SUMIFS / COUNTIFS / IFERROR atau PivotTable standar untuk rekap dinamis.",
      note: `${bad.join(", ")} tidak tersedia di ${excelVer}; gunakan agregasi klasik.`,
    };
  }
  return {
    text: `Sesuaikan fungsi (${bad.join(", ")}) dengan alternatif klasik yang didukung ${excelVer}.`,
    note: `${bad.join(", ")} tidak tersedia di ${excelVer}.`,
  };
}

function buildBusinessImpact(taskLabel: string): string {
  const low = taskLabel.toLowerCase();
  if (/revenue|omset|penjualan|sales|margin|laba|profit/.test(low)) {
    return "Kesalahan pada metrik ini dapat mendistorsi laporan kinerja pendapatan dan keputusan target penjualan manajemen.";
  }
  if (/aging|ar |ap |overdue|piutang|hutang|invoice|cash/.test(low)) {
    return "Kesalahan pengelompokan atau saldo dapat menghambat prioritas penagihan dan mengganggu proyeksi arus kas.";
  }
  if (/stok|inventory|rop|eoq|safety|buffer/.test(low)) {
    return "Kesalahan kalkulasi berisiko memicu kehabisan stok (stockout) atau penumpukan modal kerja di gudang.";
  }
  if (/gaji|payroll|hr|lembur|turnover|headcount|absen/.test(low)) {
    return "Kesalahan angka SDM dapat menimbulkan ketidaksesuaian biaya tenaga kerja dan keluhan akurasi kompensasi.";
  }
  if (/budget|variance|anggaran|forecast|aktual/.test(low)) {
    return "Analisis varians yang kurang akurat dapat menyesatkan pengambilan keputusan realokasi anggaran periode berikutnya.";
  }
  return "Output yang kurang tepat atau tidak dinamis dapat menurunkan keandalan laporan saat data sumber diperbarui oleh stakeholder.";
}

/** Main entry point: parses uploaded workbook bytes and returns a full AssessmentResult. */
export async function assessSubmittedWorkbook(input: AssessmentInput): Promise&lt;AssessmentResult&gt; {
  if (input.fileSizeBytes > 15 * 1024 * 1024) {
    return makeRejectedResult(input, "Ukuran file melebihi batas keamanan 15 MB.");
  }

  const fmt = detectFormat(input.fileName, input.bytes);
  if (fmt === "rejected") {
    const isMacro = /\.(xlsm|xlsb|xltm|xlam)$/i.test(input.fileName);
    const reason = isMacro
      ? "File ber-macro (.xlsm / .xlsb) ditolak demi keamanan karena sistem tidak mengeksekusi macro/kode."
      : "Format file tidak didukung atau merupakan binary .xls lama (BIFF8). Gunakan template .xls (SpreadsheetML XML) dari FUNCEL, atau simpan sebagai .xlsx.";
    return makeRejectedResult(input, reason);
  }

  let workbook: ParsedWorkbook;
  if (fmt === "xls-xml") {
    const txt = new TextDecoder("utf-8", { fatal: false }).decode(input.bytes);
    workbook = parseSpreadsheetML(txt);
  } else if (fmt === "xlsx") {
    workbook = await parseXlsxWorkbook(input.bytes);
  } else {
    const txt = new TextDecoder("utf-8", { fatal: false }).decode(input.bytes);
    workbook = parseCsvWorkbook(txt);
  }

  const limitations: string[] = [...workbook.parseWarnings];
  if (fmt === "xlsx") {
    limitations.push(
      "Pemeriksaan .xlsx di browser membaca rumus asli (&lt;f&gt;) dan nilai cache (&lt;v&gt;) langsung dari XML tanpa menjalankan ulang engine Excel."
    );
  } else if (fmt === "xls-xml") {
    limitations.push(
      "Pemeriksaan SpreadsheetML (.xls XML) membaca rumus R1C1 (dikonversi ke A1), nilai tersimpan, dan styling langsung dari file tanpa mengeksekusi macro."
    );
  } else {
    limitations.push(
      "Format CSV tidak menyimpan rumus Excel asli, sehingga aspek implementasi rumus ditandai sebagai hardcoded atau tidak dapat diverifikasi."
    );
  }

  const dataSheet =
    workbook.sheets.find((s) => !/panduan|guide|referensi|ref_|petunjuk/i.test(s.name)) ||
    workbook.sheets[0];

  const hasSummaryOrGuideSheet = workbook.sheets.some((s) =>
    /panduan|guide|summary|ringkasan|dashboard|laporan|report/i.test(s.name)
  );

  if (!dataSheet) {
    return makeRejectedResult(input, "Workbook tidak memiliki worksheet data yang dapat dianalisis.");
  }

  // Locate source data row count (rows with content in columns A..expectedHeaders.length)
  const srcHeaderCount = Math.max(1, input.expectedHeaders.length);
  let sourceRowsDetected = 0;
  let maxDataRow = 1;
  for (let r = 2; r <= dataSheet.maxRow; r++) {
    let filledSrc = 0;
    for (let c = 1; c <= Math.min(srcHeaderCount, 6); c++) {
      const cell = dataSheet.cellMap[`${colToLetter(c)}${r}`];
      if (cell && (cell.value !== "" || cell.formula)) filledSrc++;
    }
    if (filledSrc >= 2) {
      sourceRowsDetected++;
      maxDataRow = r;
    }
  }
  const expectedRows = Math.max(1, input.expectedRowCount || sourceRowsDetected || 1);
  const sourceRowRatio = expectedRows > 0 ? Math.min(1, sourceRowsDetected / expectedRows) : 1;
  const sourceDataLooksIntact = sourceRowRatio >= 0.9;

  // Detect any global formula error cells in dataSheet
  let formulaCellsFound = 0;
  let hardcodedOutputCells = 0;
  let formulaErrorCells = 0;
  for (const c of dataSheet.cells) {
    if (c.formula) formulaCellsFound++;
    if (hasExcelError(c)) formulaErrorCells++;
  }

  const restrictedForVer = VERSION_RESTRICTED_FUNCTIONS[input.excelVersion] || [];

  // Helper: scan row 1 headers for [T1], [T2], etc. and KPI rows for [T2] etc.
  const findTaskTarget = (task: AssessmentTaskSpec): { mode: "row" | "kpi" | "unmapped"; col?: number; row?: number; locationLabel: string; cells: ParsedCell[] } => {
    const tag = `[${task.id.toUpperCase()}]`;
    // 1. Check row 1 headers for row-level task column
    for (let c = 1; c <= dataSheet.maxCol; c++) {
      const hdr = dataSheet.cellMap[`${colToLetter(c)}1`];
      if (hdr && hdr.value.toUpperCase().includes(tag)) {
        const colCells: ParsedCell[] = [];
        for (let r = 2; r <= Math.max(maxDataRow, 2); r++) {
          const cell = dataSheet.cellMap[`${colToLetter(c)}${r}`];
          if (cell) colCells.push(cell);
        }
        return {
          mode: "row",
          col: c,
          locationLabel: `Kolom ${colToLetter(c)} (${colToLetter(c)}2:${colToLetter(c)}${Math.max(maxDataRow, 2)})`,
          cells: colCells,
        };
      }
    }
    // 2. Check KPI / summary label cells anywhere in sheet
    for (const cell of dataSheet.cells) {
      if (cell.row >= 2 && cell.value.toUpperCase().includes(tag)) {
        const rightCell = dataSheet.cellMap[`${colToLetter(cell.col + 1)}${cell.row}`];
        const belowCell = dataSheet.cellMap[`${colToLetter(cell.col)}${cell.row + 1}`];
        const kpiCells: ParsedCell[] = [];
        if (rightCell && !rightCell.value.toUpperCase().startsWith("[T")) kpiCells.push(rightCell);
        else if (belowCell) kpiCells.push(belowCell);
        return {
          mode: "kpi",
          col: rightCell ? cell.col + 1 : cell.col,
          row: rightCell ? cell.row : cell.row + 1,
          locationLabel: `Sel ${colToLetter(rightCell ? cell.col + 1 : cell.col)}${rightCell ? cell.row : cell.row + 1}`,
          cells: kpiCells,
        };
      }
    }
    // 3. Fallback: try secondary sheets for [T#] label
    for (const sh of workbook.sheets) {
      if (sh === dataSheet) continue;
      for (const cell of sh.cells) {
        if (cell.value.toUpperCase().includes(tag)) {
          const right = sh.cellMap[`${colToLetter(cell.col + 1)}${cell.row}`];
          if (right && (right.formula || right.value)) {
            return {
              mode: "kpi",
              col: right.col,
              row: right.row,
              locationLabel: `${sh.name}!${right.ref}`,
              cells: [right],
            };
          }
        }
      }
    }
    return {
      mode: "unmapped",
      locationLabel: `Target ${tag} tidak ditemukan otomatis`,
      cells: [],
    };
  };

  const taskEvals: TaskEvaluation[] = [];
  const formulaAudit: FormulaAuditItem[] = [];
  const mistakes: MistakeCorrection[] = [];

  let formulaAccSum = 0;
  let outputAccSum = 0;
  let logicAccSum = 0;
  let completionSum = 0;
  let totalWeight = 0;

  for (const task of input.tasks) {
    const w = Math.max(1, task.weight);
    totalWeight += w;
    const target = findTaskTarget(task);
    const expectedPrefixes = task.prefixes.map((p) => p.replace(/^=/, "").replace(/\($/, "").toUpperCase()).filter(Boolean);
    const versionFix = sanitizeFormulaForExcelVersion(task.example, input.excelVersion);

    // Fallback check: user's typed formula input from platform session (secondary signal only)
    const typedInput = (input.formulaInputs?.[task.id] || "").trim();

    if (target.mode === "unmapped" || target.cells.length === 0) {
      const hasTyped = typedInput.startsWith("=") && typedInput.length > 3;
      const errCat: ErrorCategory = target.mode === "unmapped" ? "unverified" : "missing";
      const tScore = hasTyped ? 20 : 0;
      taskEvals.push({
        taskId: task.id,
        taskLabel: task.label,
        weight: w,
        status: "Needs Improvement",
        score: tScore,
        targetLocation: target.locationLabel,
        coveragePct: 0,
        formulaCount: 0,
        hardcodedCount: 0,
        errorCount: 0,
        whatIsRight: hasTyped ? "Draf formula sempat diinput di platform." : "Belum ada output yang terdeteksi di sel target.",
        whatIsWrong:
          target.mode === "unmapped"
            ? `Lokasi header/label [${task.id.toUpperCase()}] tidak ditemukan pada workbook yang diunggah.`
            : `Sel target ${target.locationLabel} masih kosong.`,
        rootCause: target.mode === "unmapped" ? "Struktur header berubah atau file berbeda dari template." : "Task belum dikerjakan di file Excel.",
        impact: buildBusinessImpact(task.label),
      });
      formulaAudit.push({
        taskId: task.id,
        taskLabel: task.label,
        cellRef: target.locationLabel,
        sheetName: dataSheet.name,
        actualFormula: hasTyped ? `(Input web: ${typedInput})` : "(kosong)",
        cachedValue: "",
        errorCategory: errCat,
        categoryLabel: ERROR_CATEGORY_LABELS[errCat],
        expectedLogic: task.prompt,
        issue:
          target.mode === "unmapped"
            ? `Header [${task.id.toUpperCase()}] tidak terdeteksi untuk audit otomatis.`
            : "Belum ditemukan formula atau nilai pada sel target.",
        alternativeAccepted: false,
        verifiedValue: false,
      });
      mistakes.push({
        taskId: task.id,
        taskLabel: task.label,
        cellRef: target.locationLabel,
        actualSubmission: hasTyped ? `Belum diisi di Excel (draft web: ${typedInput})` : "(Sel kosong)",
        errorCategory: errCat,
        whatWentWrong: `Task ${task.id.toUpperCase()} belum diselesaikan pada workbook yang diunggah.`,
        suggestedCorrection: versionFix.text,
        expectedResult: task.prompt,
        businessImpact: buildBusinessImpact(task.label),
        excelVersionNote: versionFix.note,
      });
      continue;
    }

    const totalExpectedCells = target.mode === "row" ? Math.max(1, maxDataRow - 1) : 1;
    const fCells = target.cells.filter((c) => Boolean(c.formula));
    const hCells = target.cells.filter((c) => !c.formula && c.value !== "");
    const eCells = target.cells.filter((c) => Boolean(hasExcelError(c)));
    hardcodedOutputCells += hCells.length;

    const filledRatio = Math.min(1, target.cells.length / totalExpectedCells);
    const formulaRatio = Math.min(1, fCells.length / totalExpectedCells);
    const coveragePct = Math.round(filledRatio * 100);

    const sampleCell = fCells[0] || hCells[0] || target.cells[0];
    const sampleFormula = sampleCell.formula || "";
    const usedFuncs = extractFunctions(sampleFormula);
    const hasExactFunc = expectedPrefixes.length === 0 || usedFuncs.some((fn) => expectedPrefixes.includes(fn));
    const isValidAlt = !hasExactFunc && usedFuncs.length > 0 && areFunctionsEquivalent(usedFuncs, expectedPrefixes);
    const hasArithmeticOnly = expectedPrefixes.length === 0 && /[+\-*/]/.test(sampleFormula);
    const hasErr = eCells.length > 0;
    const unsupportedUsed = usedFuncs.filter((fn) => restrictedForVer.includes(fn));

    // Decide audit classification
    let category: ErrorCategory = "correct";
    let issue = "Formula diterapkan dengan baik dan konsisten.";
    let tFormulaScore = 100;
    let tOutputScore = 100;
    let tLogicScore = 100;
    let tCompleteScore = Math.round(filledRatio * 100);
    let rootCause = "-";

    if (hasErr) {
      const errTok = hasExcelError(eCells[0]) || "#ERROR!";
      category = "formula_error";
      issue = `Ditemukan ${eCells.length} sel dengan error Excel (${errTok}), contoh di ${eCells[0].ref}.`;
      rootCause = `Formula menghasilkan error ${errTok} (kemungkinan salah referensi, tipe data, atau pembagian nol).`;
      tFormulaScore = 35;
      tOutputScore = Math.max(0, Math.round((1 - eCells.length / Math.max(1, target.cells.length)) * 50));
      tLogicScore = 40;
    } else if (fCells.length === 0 && hCells.length > 0) {
      category = "hardcoded";
      issue = `Sel target berisi nilai statis/hardcoded (${hCells.length} sel) tanpa formula dinamis (=...).`;
      rootCause = "Hasil diketik manual atau di-paste sebagai values sehingga tidak otomatis berubah saat data sumber diperbarui.";
      tFormulaScore = 20;
      tOutputScore = 75; // partial credit for output presence
      tLogicScore = 45;
    } else if (unsupportedUsed.length > 0) {
      category = "incorrect_function";
      issue = `Formula memakai fungsi ${unsupportedUsed.join(", ")} yang tidak didukung target versi ${input.excelVersion}.`;
      rootCause = `Ketidakcocokan versi Excel target (${input.excelVersion}).`;
      tFormulaScore = 55;
      tOutputScore = 60;
      tLogicScore = 75;
    } else if (expectedPrefixes.length > 0 && !hasExactFunc && !isValidAlt && !hasArithmeticOnly) {
      // Check if simple arithmetic formula was used for an aggregation/lookup task
      category = "incorrect_function";
      const usedLabel = usedFuncs.length > 0 ? usedFuncs.join(", ") : "operator aritmatika dasar";
      issue = `Menggunakan ${usedLabel}, padahal task ini membutuhkan pendekatan seperti ${expectedPrefixes.slice(0, 3).join(" / ")}.`;
      rootCause = "Pemilihan fungsi Excel belum sesuai dengan kebutuhan logika bisnis task.";
      tFormulaScore = 45;
      tOutputScore = 55;
      tLogicScore = 45;
    } else if (filledRatio < 0.85 || formulaRatio < 0.85) {
      category = "incomplete_coverage";
      issue = `Cakupan formula belum penuh: ${fCells.length}/${totalExpectedCells} sel terisi rumus (${Math.round(formulaRatio * 100)}%).`;
      rootCause = hCells.length > 0 ? "Sebagian baris masih berupa angka statis/hardcoded." : "Formula belum di-copy/drag ke seluruh baris data.";
      tFormulaScore = Math.max(40, Math.round(formulaRatio * 100));
      tOutputScore = Math.max(40, Math.round(filledRatio * 90));
      tLogicScore = 80;
    } else if (!sourceDataLooksIntact && (hasExactFunc || isValidAlt)) {
      // Guard against double-penalizing correct formula when source data rows are missing
      category = "correct_formula_bad_data";
      issue = `Formula sudah tepat, tetapi jumlah baris data sumber terdeteksi ${sourceRowsDetected}/${expectedRows}.`;
      rootCause = "Sebagian baris data sumber berubah atau terhapus.";
      tFormulaScore = 95;
      tOutputScore = Math.round(sourceRowRatio * 100);
      tLogicScore = 95;
    } else if (isValidAlt) {
      category = "valid_alternative";
      issue = `Pendekatan alternatif (${usedFuncs.join(", ")}) valid dan diterima tanpa pengurangan nilai.`;
      tFormulaScore = 100;
      tOutputScore = sampleCell.value !== "" ? 95 : 85;
      tLogicScore = 100;
    } else {
      // Check simple suspicious logic: e.g. task mentions "IFERROR" or division without guard or very short formula
      const isSimpleRefOnly = /^=\$?[A-Z]+\$?\d+$/.test(sampleFormula.replace(/\s+/g, ""));
      if (isSimpleRefOnly && expectedPrefixes.length > 0) {
        category = "incorrect_logic";
        issue = `Sel hanya merujuk ke satu sel (${sampleFormula}) tanpa menerapkan perhitungan yang diminta.`;
        rootCause = "Rumus belum mengimplementasikan logika perhitungan/kriteria task.";
        tFormulaScore = 30;
        tOutputScore = 40;
        tLogicScore = 30;
      } else {
        category = "correct";
        tFormulaScore = 100;
        tOutputScore = sampleCell.value !== "" ? 96 : 84;
        tLogicScore = 95;
        issue = sampleCell.value !== ""
          ? "Formula tepat, konsisten di seluruh baris, dan nilai cache tersimpan."
          : "Formula tepat & konsisten; nilai cache belum tersimpan di XML sehingga ditandai parsial untuk verifikasi nilai.";
      }
    }

    const taskScore = Math.round(
      tFormulaScore * 0.4 + tOutputScore * 0.25 + tLogicScore * 0.2 + tCompleteScore * 0.15
    );
    const status: TaskEvalStatus =
      taskScore >= 85 ? "Correct" : taskScore >= 55 ? "Partially Correct" : "Needs Improvement";

    formulaAccSum += tFormulaScore * w;
    outputAccSum += tOutputScore * w;
    logicAccSum += tLogicScore * w;
    completionSum += tCompleteScore * w;

    taskEvals.push({
      taskId: task.id,
      taskLabel: task.label,
      weight: w,
      status,
      score: taskScore,
      targetLocation: target.locationLabel,
      coveragePct,
      formulaCount: fCells.length,
      hardcodedCount: hCells.length,
      errorCount: eCells.length,
      whatIsRight:
        category === "correct" || category === "valid_alternative"
          ? `Formula diterapkan konsisten (${fCells.length}/${totalExpectedCells} sel) dengan pendekatan yang sesuai.`
          : fCells.length > 0
            ? `${fCells.length} sel sudah menggunakan formula dinamis.`
            : hCells.length > 0
              ? `Tersedia output nilai di ${hCells.length} sel.`
              : "Belum ada implementasi yang dapat diapresiasi.",
      whatIsWrong: category === "correct" || category === "valid_alternative" ? "Tidak ada kesalahan utama." : issue,
      rootCause,
      impact: category === "correct" || category === "valid_alternative" ? "Mendukung akurasi dan otomatisasi laporan." : buildBusinessImpact(task.label),
    });

    formulaAudit.push({
      taskId: task.id,
      taskLabel: task.label,
      cellRef: sampleCell.ref,
      sheetName: dataSheet.name,
      actualFormula: sampleFormula || `(Hardcoded: ${sampleCell.value || "kosong"})`,
      cachedValue: sampleCell.value || "(tidak ada cache)",
      errorCategory: category,
      categoryLabel: ERROR_CATEGORY_LABELS[category],
      expectedLogic: task.prompt,
      issue,
      alternativeAccepted: category === "valid_alternative",
      verifiedValue: sampleCell.value !== "" && !hasErr,
    });

    if (category !== "correct" && category !== "valid_alternative") {
      mistakes.push({
        taskId: task.id,
        taskLabel: task.label,
        cellRef: sampleCell.ref,
        actualSubmission: sampleFormula || `(Nilai statis: ${sampleCell.value})`,
        errorCategory: category,
        whatWentWrong: issue,
        suggestedCorrection: versionFix.text,
        expectedResult: task.prompt,
        businessImpact: buildBusinessImpact(task.label),
        excelVersionNote: versionFix.note,
      });
    }
  }

  const denom = Math.max(1, totalWeight);
  const formulaAccRaw = Math.round(formulaAccSum / denom);
  const outputAccRaw = Math.round(outputAccSum / denom);
  const businessLogicRaw = Math.round(logicAccSum / denom);
  const taskCompletionRaw = Math.round(completionSum / denom);

  // Data integrity score (10% weight)
  const integrityScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(sourceRowRatio * 70 + (formulaErrorCells === 0 ? 30 : Math.max(0, 30 - formulaErrorCells * 5)))
    )
  );

  // Reporting & presentation quality score (5% weight)
  let reportingScore = 40;
  if (hasSummaryOrGuideSheet) reportingScore += 25;
  if (workbook.hasNumberFormats) reportingScore += 20;
  if (workbook.hasBordersOrColors) reportingScore += 15;
  reportingScore = Math.min(100, reportingScore);

  const weights = buildRubricWeights(input.projectId);
  const rubric: RubricDimension[] = [
    {
      key: "formula_accuracy",
      label: "Formula Accuracy & Appropriateness",
      weight: weights.formula_accuracy,
      rawScore: formulaAccRaw,
      weightedScore: Number(((formulaAccRaw * weights.formula_accuracy) / 100).toFixed(1)),
      summary:
        formulaAccRaw >= 85
          ? "Pemilihan dan konsistensi rumus sudah sangat tepat."
          : "Masih terdapat rumus yang belum tepat, hardcoded, atau belum sesuai versi Excel.",
    },
    {
      key: "output_accuracy",
      label: "Output Accuracy",
      weight: weights.output_accuracy,
      rawScore: outputAccRaw,
      weightedScore: Number(((outputAccRaw * weights.output_accuracy) / 100).toFixed(1)),
      summary:
        outputAccRaw >= 85
          ? "Nilai keluaran/cache terdeteksi konsisten dan bebas error."
          : "Sebagian output mengandung error, kosong, atau belum dapat diverifikasi nilainya.",
    },
    {
      key: "business_logic",
      label: "Business Logic & Analytical Accuracy",
      weight: weights.business_logic,
      rawScore: businessLogicRaw,
      weightedScore: Number(((businessLogicRaw * weights.business_logic) / 100).toFixed(1)),
      summary:
        businessLogicRaw >= 85
          ? "Logika perhitungan memenuhi kebutuhan kasus bisnis & aturan KPI."
          : "Perlu penyesuaian logika atau kriteria agar selaras dengan aturan bisnis.",
    },
    {
      key: "data_integrity",
      label: "Data Integrity & Processing",
      weight: weights.data_integrity,
      rawScore: integrityScore,
      weightedScore: Number(((integrityScore * weights.data_integrity) / 100).toFixed(1)),
      summary: `Terdeteksi ${sourceRowsDetected}/${expectedRows} baris data sumber (${formulaErrorCells} sel error).`,
    },
    {
      key: "task_completion",
      label: "Task Completion & Deliverables",
      weight: weights.task_completion,
      rawScore: taskCompletionRaw,
      weightedScore: Number(((taskCompletionRaw * weights.task_completion) / 100).toFixed(1)),
      summary: `${taskEvals.filter((t) => t.status === "Correct").length}/${taskEvals.length} task berstatus Correct.`,
    },
    {
      key: "reporting_quality",
      label: "Reporting & Presentation Quality",
      weight: weights.reporting_quality,
      rawScore: reportingScore,
      weightedScore: Number(((reportingScore * weights.reporting_quality) / 100).toFixed(1)),
      summary: hasSummaryOrGuideSheet
        ? "Struktur sheet rapi dan dilengkapi panduan/ringkasan serta formatting."
        : "Pertimbangkan menambahkan formatting angka dan tab ringkasan untuk stakeholder.",
    },
  ];

  const rawWeightedScore = Math.round(rubric.reduce((s, d) => s + d.weightedScore, 0));
  const pausePenalty = Math.max(0, input.pausePenalty || 0);
  const aiPenalty = Math.max(0, input.aiPenalty || 0);
  const overallScore = Math.max(0, Math.min(100, rawWeightedScore - pausePenalty - aiPenalty));
  const passed = overallScore >= input.passThreshold;

  // Build specific non-generic reviewer feedback
  const didWell: string[] = [];
  const improvements: string[] = [];
  const nextSteps: string[] = [];

  const correctTasks = taskEvals.filter((t) => t.status === "Correct");
  if (correctTasks.length > 0) {
    didWell.push(
      `Berhasil menyelesaikan ${correctTasks.map((t) => `${t.taskId.toUpperCase()} (${t.targetLocation})`).join(", ")} dengan formula yang konsisten.`
    );
  }
  const altTasks = formulaAudit.filter((f) => f.alternativeAccepted);
  if (altTasks.length > 0) {
    didWell.push(
      `Menggunakan pendekatan formula alternatif yang valid pada ${altTasks.map((a) => a.taskId.toUpperCase()).join(", ")} tanpa penalti.`
    );
  }
  if (sourceDataLooksIntact) {
    didWell.push(`Integritas data sumber terjaga dengan baik (${sourceRowsDetected}/${expectedRows} baris terdeteksi).`);
  }
  if (formulaErrorCells === 0 && formulaCellsFound > 0) {
    didWell.push("Tidak ditemukan error formula (#REF!, #NAME?, #VALUE!, #DIV/0!, #N/A) pada workbook.");
  }
  if (didWell.length === 0) {
    didWell.push("Workbook berhasil diunggah dan dapat dibaca untuk evaluasi awal.");
  }

  const hardcodedTasks = formulaAudit.filter((f) => f.errorCategory === "hardcoded");
  if (hardcodedTasks.length > 0) {
    improvements.push(
      `Ganti nilai statis (hardcoded) pada ${hardcodedTasks.map((h) => `${h.taskId.toUpperCase()} (${h.cellRef})`).join(", ")} dengan formula dinamis agar otomatis diperbarui.`
    );
  }
  const errTasks = formulaAudit.filter((f) => f.errorCategory === "formula_error");
  if (errTasks.length > 0) {
    improvements.push(
      `Perbaiki sel yang menghasilkan error formula di ${errTasks.map((e) => `${e.taskId.toUpperCase()} (${e.cellRef})`).join(", ")}.`
    );
  }
  const incTasks = formulaAudit.filter((f) => f.errorCategory === "incomplete_coverage");
  if (incTasks.length > 0) {
    improvements.push(
      `Lengkapi drag-down/copy formula ke seluruh baris untuk ${incTasks.map((x) => x.taskId.toUpperCase()).join(", ")}.`
    );
  }
  const fnTasks = formulaAudit.filter((f) => f.errorCategory === "incorrect_function" || f.errorCategory === "incorrect_logic");
  if (fnTasks.length > 0) {
    improvements.push(
      `Tinjau kembali pemilihan fungsi/logika bisnis pada ${fnTasks.map((x) => `${x.taskId.toUpperCase()} (${x.cellRef})`).join(", ")}.`
    );
  }
  if (reportingScore < 75) {
    improvements.push("Tambahkan formatting angka (mata uang/persen), border rapi, dan pastikan sheet ringkasan mudah dipindai stakeholder.");
  }
  if (improvements.length === 0) {
    improvements.push("Pertahankan konsistensi ini dan coba tantangan proyek Advanced dengan skenario berbeda.");
  }

  if (mistakes.length > 0) {
    nextSteps.push(`Pelajari bagian "Learn from Your Mistakes" untuk ${mistakes.length} temuan utama di bawah.`);
  }
  if (!passed) {
    nextSteps.push(`Lakukan resubmisi setelah memperbaiki ${mistakes[0]?.taskId.toUpperCase() || "task yang belum tepat"} agar mencapai passing grade ${input.passThreshold}.`);
  } else {
    nextSteps.push("Unduh skenario baru (Archetype berbeda) atau lanjutkan ke proyek bisnis berikutnya untuk mengasah konsistensi.");
  }

  const completedCount = taskEvals.filter((t) => t.coveragePct >= 85).length;
  const completionStatus =
    completedCount === taskEvals.length
      ? `Selesai Lengkap (${completedCount}/${taskEvals.length} task)`
      : `Selesai Sebagian (${completedCount}/${taskEvals.length} task lengkap)`;

  return {
    assessmentId: `ASM-${input.projectCode}-${Date.now().toString(36).toUpperCase()}`,
    rubricVersion: "v1.0-mod8",
    assessedAt: new Date().toISOString(),
    projectId: input.projectId,
    projectCode: input.projectCode,
    projectTitle: input.projectTitle,
    scenarioId: input.scenarioId,
    scenarioTitle: input.scenarioTitle,
    attemptNumber: input.attemptNumber,
    excelVersion: input.excelVersion,
    fileName: input.fileName,
    fileFormat: fmt,
    fileSizeBytes: input.fileSizeBytes,
    submissionStatus: limitations.length > 0 ? "Assessed with Limitations" : "Assessed",
    overallScore,
    rawWeightedScore,
    pausePenalty,
    aiPenalty,
    passed,
    passThreshold: input.passThreshold,
    performanceClass: classifyScore(overallScore),
    completionStatus,
    rubric,
    tasks: taskEvals,
    formulaAudit,
    mistakes,
    feedback: { didWell, improvements, nextSteps },
    limitations,
    workbookStats: {
      sheetCount: workbook.sheets.length,
      sheetNames: workbook.sheets.map((s) => s.name),
      totalCellsParsed: workbook.sheets.reduce((s, sh) => s + sh.cells.length, 0),
      formulaCellsFound,
      hardcodedOutputCells,
      formulaErrorCells,
      sourceRowsDetected,
      expectedRows,
      hasFormattingStyles: workbook.hasBordersOrColors || workbook.hasNumberFormats,
      hasSummaryOrGuideSheet,
    },
  };
}
