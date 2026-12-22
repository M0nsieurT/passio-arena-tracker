import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';

const ROOT = process.cwd();
const EXCEL_FILE =
  fs
    .readdirSync(ROOT)
    .find((f) => f.endsWith('.xlsx') && !f.startsWith('~$')) ??
  'FC Gueux _ Organisation de l’arène.xlsx';

const EXCEL_PATH = path.join(ROOT, EXCEL_FILE);
const MEDIA_OUT_DIR = path.join(ROOT, 'public', 'excel-media');
const JSON_OUT_PATH = path.join(ROOT, 'src', 'data', 'arena-data.json');

const POKEMON_TYPES = [
  'Acier',
  'Combat',
  'Dragon',
  'Eau',
  'Électrik',
  'Fée',
  'Feu',
  'Glace',
  'Insecte',
  'Normal',
  'Plante',
  'Poison',
  'Psy',
  'Roche',
  'Sol',
  'Spectre',
  'Ténèbres',
  'Vol',
];

function parseAttributes(tag) {
  const attrs = {};
  const re = /([\w:]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(tag)) !== null) {
    attrs[m[1]] = m[2];
  }
  return attrs;
}

function parseRelationships(xml) {
  const map = new Map();
  const re = /<Relationship\s+([^>]+?)\/?\s*>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const attrs = parseAttributes(m[1]);
    if (attrs.Id && attrs.Target) {
      map.set(attrs.Id, {
        type: attrs.Type ?? '',
        target: attrs.Target,
      });
    }
  }
  return map;
}

function resolveZipPath(baseDir, target) {
  return path.posix.normalize(path.posix.join(baseDir, target)).replace(/^\/+/, '');
}

async function extractDrawingsAndMedia(zip) {
  fs.mkdirSync(MEDIA_OUT_DIR, { recursive: true });
  for (const existing of fs.readdirSync(MEDIA_OUT_DIR)) {
    fs.unlinkSync(path.join(MEDIA_OUT_DIR, existing));
  }

  for (const mediaPath of Object.keys(zip.files).filter((k) =>
    k.startsWith('xl/media/')
  )) {
    const entry = zip.files[mediaPath];
    if (entry.dir) continue;
    const filename = path.posix.basename(mediaPath);
    fs.writeFileSync(path.join(MEDIA_OUT_DIR, filename), await entry.async('nodebuffer'));
  }

  const workbookXml = await zip.files['xl/workbook.xml']?.async('text');
  const workbookRelsXml =
    await zip.files['xl/_rels/workbook.xml.rels']?.async('text');
  if (!workbookXml || !workbookRelsXml) return new Map();

  const wbRels = parseRelationships(workbookRelsXml);
  const sheetToImages = new Map();

  const sheetRe = /<sheet\s+([^>]+?)\/?\s*>/g;
  let sm;
  while ((sm = sheetRe.exec(workbookXml)) !== null) {
    const attrs = parseAttributes(sm[1]);
    const sheetName = attrs.name;
    const rId = attrs['r:id'];
    if (!sheetName || !rId) continue;

    const wbRel = wbRels.get(rId);
    if (!wbRel) continue;

    const sheetXmlPath = resolveZipPath('xl', wbRel.target);
    const sheetDir = path.posix.dirname(sheetXmlPath);
    const sheetBase = path.posix.basename(sheetXmlPath);
    const sheetRelsPath = path.posix.join(sheetDir, '_rels', `${sheetBase}.rels`);
    const sheetRelsXml = await zip.files[sheetRelsPath]?.async('text');
    if (!sheetRelsXml) continue;

    const sheetRels = parseRelationships(sheetRelsXml);
    const imgMap = new Map();

    for (const rel of sheetRels.values()) {
      if (!rel.type.endsWith('/drawing')) continue;
      const drawingPath = resolveZipPath(sheetDir, rel.target);
      const drawingXml = await zip.files[drawingPath]?.async('text');
      if (!drawingXml) continue;

      const drawingDir = path.posix.dirname(drawingPath);
      const drawingBase = path.posix.basename(drawingPath);
      const drawingRelsPath = path.posix.join(
        drawingDir,
        '_rels',
        `${drawingBase}.rels`
      );
      const drawingRelsXml = await zip.files[drawingRelsPath]?.async('text');
      const drawingRels = drawingRelsXml
        ? parseRelationships(drawingRelsXml)
        : new Map();

      const anchorRe =
        /<xdr:(?:oneCellAnchor|twoCellAnchor)\b[^>]*>([\s\S]*?)<\/xdr:(?:oneCellAnchor|twoCellAnchor)>/g;
      let am;
      while ((am = anchorRe.exec(drawingXml)) !== null) {
        const block = am[1];
        const fromMatch = /<xdr:from>([\s\S]*?)<\/xdr:from>/.exec(block);
        if (!fromMatch) continue;
        const colMatch = /<xdr:col>(\d+)<\/xdr:col>/.exec(fromMatch[1]);
        const rowMatch = /<xdr:row>(\d+)<\/xdr:row>/.exec(fromMatch[1]);
        const blipMatch = /<a:blip[^>]*\br:embed="([^"]+)"/.exec(block);
        if (!colMatch || !rowMatch || !blipMatch) continue;

        const col = Number(colMatch[1]);
        const row = Number(rowMatch[1]);
        const relEntry = drawingRels.get(blipMatch[1]);
        if (!relEntry) continue;

        const filename = path.posix.basename(
          resolveZipPath(drawingDir, relEntry.target)
        );
        const cNvPrMatch = /<xdr:cNvPr\s+([^>]+?)\/?\s*>/.exec(block);
        const cNvAttrs = cNvPrMatch ? parseAttributes(cNvPrMatch[1]) : {};
        const alt = cNvAttrs.descr || cNvAttrs.title || cNvAttrs.name || filename;

        imgMap.set(`${row}:${col}`, {
          src: `excel-media/${filename}`,
          alt,
        });
      }
    }

    sheetToImages.set(sheetName, imgMap);
  }

  return sheetToImages;
}

function cellVal(ws, r, c) {
  const addr = XLSX.utils.encode_cell({ r, c });
  const cell = ws[addr];
  if (!cell) return '';
  if (cell.w !== undefined && cell.w !== null) return String(cell.w).trim();
  if (cell.v === undefined || cell.v === null) return '';
  if (cell.v instanceof Date) return cell.v.toLocaleDateString('fr-FR');
  return String(cell.v).trim();
}

function cellRaw(ws, r, c) {
  const addr = XLSX.utils.encode_cell({ r, c });
  const cell = ws[addr];
  return cell ? cell.v : null;
}

function cellLink(ws, r, c) {
  const addr = XLSX.utils.encode_cell({ r, c });
  const cell = ws[addr];
  if (!cell) return '';
  if (cell.l?.Target) return String(cell.l.Target);
  if (typeof cell.f === 'string') {
    const m = /^HYPERLINK\(\s*"([^"]+)"\s*[,;]\s*"([^"]*)"\s*\)$/i.exec(
      cell.f.trim()
    );
    if (m) return m[1];
  }
  return '';
}

function toNumOrNull(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

async function main() {
  const buf = fs.readFileSync(EXCEL_PATH);
  const zip = await JSZip.loadAsync(buf);
  const sheetImages = await extractDrawingsAndMedia(zip);
  const wb = XLSX.read(buf, { type: 'buffer', cellDates: true, cellFormula: true });

  // 1. Duos catalog (from "Duos importants" rows 0 & 1, cols 1..102)
  const duosSheet = wb.Sheets['Duos importants'];
  const duosImgs = sheetImages.get('Duos importants') ?? new Map();
  const duosCatalog = [];
  let currentType = '';
  for (let c = 1; c <= 102; c++) {
    const typeHeader = cellVal(duosSheet, 0, c);
    if (typeHeader) {
      currentType = typeHeader.replace(/^Type\s+/i, '').trim();
    }
    const img = duosImgs.get(`1:${c}`);
    duosCatalog.push({
      index: c - 1,
      type: currentType,
      img: img?.src ?? '',
      alt: img?.alt ?? `Duo ${c}`,
    });
  }

  // 2. Candy types (from "Bonbons" row 0, cols 1..12)
  const bonbonsSheet = wb.Sheets['Bonbons'];
  const bonbonsImgs = sheetImages.get('Bonbons') ?? new Map();
  const candyTypes = [];
  for (let c = 1; c <= 12; c++) {
    const img = bonbonsImgs.get(`0:${c}`);
    candyTypes.push({
      index: c - 1,
      img: img?.src ?? '',
      alt: img?.alt ?? `Bonbon ${c}`,
    });
  }

  // 3. Members (build from Membres + cross-reference all player sheets)
  const membresSheet = wb.Sheets['Membres'];
  const ticketsSheet = wb.Sheets['Tickets'];
  const dispoSheet = wb.Sheets['Disponibilités'];
  const specSheet = wb.Sheets['Spécialisations'];
  const eqSheet = wb.Sheets['Équipements talent'];
  const toursSheet = wb.Sheets['Tours de Passio'];

  // Build lookup by pseudo for sheets where row order might differ
  const indexByPseudo = (ws, startRow = 1, maxRow = 25) => {
    const map = new Map();
    for (let r = startRow; r <= maxRow; r++) {
      const p = cellVal(ws, r, 0);
      if (p) map.set(p, r);
    }
    return map;
  };

  const ticketRowMap = indexByPseudo(ticketsSheet);
  const dispoRowMap = indexByPseudo(dispoSheet);
  const specRowMap = indexByPseudo(specSheet);
  const duoRowMap = indexByPseudo(duosSheet, 2, 25);
  const bonbonRowMap = indexByPseudo(bonbonsSheet);
  const eqRowMap = indexByPseudo(eqSheet);
  const tourRowMap = indexByPseudo(toursSheet);

  const members = [];
  for (let r = 1; r <= 20; r++) {
    const id = cellVal(membresSheet, r, 0) || `J${String(r).padStart(2, '0')}`;
    const pseudo = cellVal(membresSheet, r, 1) || `Joueur ${r}`;

    const tRow = ticketRowMap.get(pseudo);
    const dRow = dispoRowMap.get(pseudo);
    const sRow = specRowMap.get(pseudo);
    const duRow = duoRowMap.get(pseudo);
    const bRow = bonbonRowMap.get(pseudo);
    const eRow = eqRowMap.get(pseudo);
    const toRow = tourRowMap.get(pseudo);

    const duos = {};
    if (duRow !== undefined) {
      for (let c = 1; c <= 102; c++) {
        const v = cellVal(duosSheet, duRow, c);
        if (v) duos[String(c - 1)] = v;
      }
    }

    const candies = [];
    for (let c = 1; c <= 12; c++) {
      candies.push(
        bRow !== undefined ? toNumOrNull(cellRaw(bonbonsSheet, bRow, c)) : null
      );
    }

    const talentsTypes = {};
    const towers = {};
    POKEMON_TYPES.forEach((typeName, idx) => {
      const col = idx + 1;
      talentsTypes[typeName] =
        eRow !== undefined ? cellRaw(eqSheet, eRow, col) === true : false;
      towers[typeName] =
        toRow !== undefined ? toNumOrNull(cellRaw(toursSheet, toRow, col)) : null;
    });

    members.push({
      id,
      pseudo,
      tickets: {
        remaining:
          tRow !== undefined ? toNumOrNull(cellRaw(ticketsSheet, tRow, 1)) : null,
        lastUpdated: tRow !== undefined ? cellVal(ticketsSheet, tRow, 2) : '',
      },
      availability: {
        days: Array.from({ length: 7 }, (_, i) =>
          dRow !== undefined ? cellVal(dispoSheet, dRow, i + 1) : ''
        ),
        notes: dRow !== undefined ? cellVal(dispoSheet, dRow, 8) : '',
      },
      specializations: {
        types: Array.from({ length: 4 }, (_, i) =>
          sRow !== undefined ? cellVal(specSheet, sRow, i + 1) : ''
        ),
        validation:
          sRow !== undefined && cellVal(specSheet, sRow, 5) === 'Validé'
            ? 'Validé'
            : 'À compléter',
      },
      duos,
      candies,
      talents: {
        types: talentsTypes,
        completed: eRow !== undefined ? cellRaw(eqSheet, eRow, 20) === true : false,
        notes: eRow !== undefined ? cellVal(eqSheet, eRow, 21) : '',
      },
      towers,
    });
  }

  // 4. Affectations
  const affSheet = wb.Sheets['Affectations'];
  const assignments = {};
  for (let r = 1; r <= 18; r++) {
    const typeName = cellVal(affSheet, r, 0);
    if (!typeName) continue;
    assignments[typeName] = {
      support: cellVal(affSheet, r, 1),
      attacker1: cellVal(affSheet, r, 2),
      attacker2: cellVal(affSheet, r, 3),
    };
  }

  // 5. Bibliothèque des stratégies (pairs of rows: main row + Plateaux Duo-Gemme row)
  const stratSheet = wb.Sheets['Bibliothèque des stratégies'];
  const stratImgs = sheetImages.get('Bibliothèque des stratégies') ?? new Map();
  const strategies = [];
  let stratType = '';
  for (let r = 1; r <= 108; r += 2) {
    const maybeType = cellVal(stratSheet, r, 0);
    if (maybeType) stratType = maybeType;
    const restriction = cellVal(stratSheet, r, 1);
    if (!restriction) continue;

    const duos = [2, 3, 4].map((c) => ({
      text: cellVal(stratSheet, r, c),
      ...(stratImgs.get(`${r}:${c}`) ? { img: stratImgs.get(`${r}:${c}`).src } : {}),
    }));
    const grids = [2, 3, 4].map((c) => ({
      text: cellVal(stratSheet, r + 1, c),
      ...(stratImgs.get(`${r + 1}:${c}`)
        ? { img: stratImgs.get(`${r + 1}:${c}`).src }
        : {}),
    }));

    strategies.push({
      id: `${stratType}-${restriction}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      type: stratType,
      restriction,
      duos,
      grids,
      videoUrl: cellLink(stratSheet, r, 5),
      videoLabel: cellVal(stratSheet, r, 5),
      validated: cellRaw(stratSheet, r, 6) === true,
      instructions: cellVal(stratSheet, r, 7),
    });
  }

  // 6. Mercato & Scouting
  const mercSheet = wb.Sheets['Mercato & Scouting'];
  const candidates = [];
  const needs = [];
  const departureRows = [];
  const departureNotes = [];
  let impactTitle = 'Impact des départs';

  for (let r = 1; r <= 54; r++) {
    const col0 = cellVal(mercSheet, r, 0);
    const col1 = cellVal(mercSheet, r, 1);
    if (!col0 && !col1) continue;

    if (r >= 1 && r <= 20 && col0 !== 'Besoins du mercato') {
      candidates.push({
        id: `cand-${r}`,
        pseudo: col0,
        accountLevel: col1,
        types: [2, 3, 4, 5].map((c) => cellVal(mercSheet, r, c)),
        boxQuality: cellVal(mercSheet, r, 6),
        arenaExp: cellVal(mercSheet, r, 7),
        availability: cellVal(mercSheet, r, 8),
        implication: cellVal(mercSheet, r, 9),
        recommendation: cellVal(mercSheet, r, 10),
        status: cellVal(mercSheet, r, 11),
        notes: cellVal(mercSheet, r, 12),
      });
    } else if (r >= 24 && r <= 30 && col0 !== 'Besoins du mercato') {
      needs.push({ label: col0, description: col1 });
    } else if (col0 === 'Impact des départs') {
      impactTitle = col1 || col0;
    } else if (r >= 33 && r <= 51 && POKEMON_TYPES.includes(col0)) {
      departureRows.push({
        type: col0,
        lost3_5: toNumOrNull(cellRaw(mercSheet, r, 1)) ?? 0,
        lost4_5: toNumOrNull(cellRaw(mercSheet, r, 3)) ?? 0,
        lost5_5: toNumOrNull(cellRaw(mercSheet, r, 5)) ?? 0,
        lost6_5_plus: toNumOrNull(cellRaw(mercSheet, r, 7)) ?? 0,
        totalLost: toNumOrNull(cellRaw(mercSheet, r, 9)) ?? 0,
        shareLost: cellVal(mercSheet, r, 11),
      });
    } else if (r >= 53 && col0) {
      departureNotes.push(`${col0} : ${col1}`);
    }
  }

  // 7. Annexe (Resources)
  const annexeSheet = wb.Sheets['Annexe'];
  const resources = [];
  for (let r = 1; r <= 20; r++) {
    const category = cellVal(annexeSheet, r, 0);
    const name = cellVal(annexeSheet, r, 1);
    if (!category && !name) continue;
    resources.push({
      id: `res-${r}`,
      category,
      name,
      label: cellVal(annexeSheet, r, 2) || 'Ouvrir',
      url: cellLink(annexeSheet, r, 2),
      description: cellVal(annexeSheet, r, 3),
      language: cellVal(annexeSheet, r, 4),
    });
  }

  const arenaData = {
    meta: {
      guildName: 'FC Gueux',
      sourceFile: EXCEL_FILE,
      extractedAt: new Date().toISOString(),
    },
    pokemonTypes: POKEMON_TYPES,
    duosCatalog,
    candyTypes,
    members,
    assignments,
    strategies,
    mercato: {
      candidates,
      needs,
      departureImpact: {
        title: impactTitle,
        rows: departureRows,
        notes: departureNotes,
      },
    },
    resources,
  };

  fs.mkdirSync(path.dirname(JSON_OUT_PATH), { recursive: true });
  fs.writeFileSync(JSON_OUT_PATH, JSON.stringify(arenaData, null, 2), 'utf8');
  console.log(`arena-data.json généré (${members.length} membres, ${duosCatalog.length} duos, ${strategies.length} stratégies, ${resources.length} ressources).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
