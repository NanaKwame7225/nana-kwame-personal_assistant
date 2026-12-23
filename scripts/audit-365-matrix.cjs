#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MATRIX = path.join(ROOT, 'NANAAI_365_ITEM_MATRIX.csv');
const LOCAL = path.join(ROOT, 'NANAAI_365_LOCAL_AUDIT_SNAPSHOT.csv');
const OUTPUT = path.join(ROOT, 'NANAAI_365_EVIDENCE_CROSSWALK.csv');
const EXPECTED = 365;

function parseCsv(source) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        value += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(value);
      value = '';
    } else if (ch === '\n') {
      row.push(value.replace(/\r$/, ''));
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = '';
    } else {
      value += ch;
    }
  }
  if (quoted) throw new Error('CSV contains an unterminated quoted field.');
  if (value.length || row.length) {
    row.push(value.replace(/\r$/, ''));
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }
  if (!rows.length) throw new Error('CSV is empty.');
  const headers = rows.shift().map((h) => h.replace(/^\uFEFF/, '').trim());
  return rows.map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error('CSV row ' + (index + 2) + ' has ' + cells.length +
        ' fields; expected ' + headers.length + '.');
    }
    return Object.fromEntries(headers.map((header, i) => [header, cells[i]]));
  });
}

function csvCell(value) {
  return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
}

function normaliseTitle(value) {
  return String(value || '')
    .normalize('NFKC')
    .replace(/[\uFFFD\u00e2\u20ac\u2013\u2014\u0096\u0097]/g, ' ')
    .toLocaleLowerCase('en')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function countBy(rows, selector) {
  const counts = new Map();
  for (const row of rows) {
    const key = selector(row) || '(empty)';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Object.fromEntries([...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])));
}

function main() {
  const repositoryRows = parseCsv(fs.readFileSync(MATRIX, 'utf8'));
  const localRows = parseCsv(fs.readFileSync(LOCAL, 'utf8'));
  if (repositoryRows.length !== EXPECTED || localRows.length !== EXPECTED) {
    throw new Error('Expected exactly 365 rows in both matrices; repository=' +
      repositoryRows.length + ', local=' + localRows.length + '.');
  }

  const localById = new Map();
  for (const row of localRows) {
    if (!/^OBJ-\d{3}$/.test(row.objective_id || '')) {
      throw new Error('Invalid local objective ID: ' + row.objective_id);
    }
    if (localById.has(row.objective_id)) throw new Error('Duplicate local ID: ' + row.objective_id);
    if (!['Verified', 'Partial', 'Blocked'].includes(row.status)) {
      throw new Error('Invalid local status for ' + row.objective_id + ': ' + row.status);
    }
    localById.set(row.objective_id, row);
  }

  const seenNumbers = new Set();
  const outputRows = [];
  let titleMismatches = 0;
  for (const row of repositoryRows) {
    const number = Number(row.number);
    if (!Number.isInteger(number) || number < 1 || number > EXPECTED) {
      throw new Error('Invalid repository matrix number: ' + row.number);
    }
    if (seenNumbers.has(number)) throw new Error('Duplicate repository matrix number: ' + number);
    seenNumbers.add(number);

    const id = 'OBJ-' + String(number).padStart(3, '0');
    const local = localById.get(id);
    if (!local) throw new Error('Missing local audit entry for ' + id);
    const titleMatch = normaliseTitle(row.upgrade) === normaliseTitle(local.source_objective);
    if (!titleMatch) {
      titleMismatches += 1;
      throw new Error('Objective title mismatch for ' + id + ': repository="' +
        row.upgrade + '", local="' + local.source_objective + '".');
    }

    let gap;
    if (row.status === 'Verified') {
      gap = 'Repository item-specific acceptance evidence is recorded; retain and re-run it on changes.';
    } else if (local.status === 'Blocked') {
      gap = 'Blocked in local register: ' + local.next_action;
    } else if (local.status === 'Partial') {
      gap = 'Partial in local register: ' + local.next_action;
    } else {
      gap = 'Local register marks implementation verified, but repository item-specific acceptance remains ' +
        row.status + '; add a named test, passing result, date and limitations before changing this status.';
    }

    outputRows.push({
      number: String(number),
      phase: row.phase,
      upgrade: row.upgrade,
      repository_acceptance_status: row.status,
      repository_evidence: row.evidence_or_limitation,
      local_implementation_status: local.status,
      local_evidence: local.evidence,
      local_next_action: local.next_action,
      title_match: 'true',
      acceptance_gap: gap
    });
  }

  if (seenNumbers.size !== EXPECTED) throw new Error('Repository matrix does not cover all 365 numbers.');
  const headers = Object.keys(outputRows[0]);
  const rendered = [headers.map(csvCell).join(','),
    ...outputRows.map((row) => headers.map((key) => csvCell(row[key])).join(','))].join('\n') + '\n';

  const isCheck = process.argv.includes('--check');
  if (isCheck) {
    if (!fs.existsSync(OUTPUT)) throw new Error('Evidence crosswalk is missing. Run node scripts/audit-365-matrix.cjs.');
    const existing = fs.readFileSync(OUTPUT, 'utf8').replace(/\r\n/g, '\n');
    if (existing !== rendered) throw new Error('Evidence crosswalk is stale. Regenerate and commit it.');
  } else {
    fs.writeFileSync(OUTPUT, rendered, 'utf8');
  }

  console.log(JSON.stringify({
    result: 'PASS',
    mode: isCheck ? 'check' : 'write',
    objectives: EXPECTED,
    titleMismatches: titleMismatches,
    repositoryAcceptanceStatus: countBy(repositoryRows, (r) => r.status),
    localImplementationStatus: countBy(localRows, (r) => r.status),
    crosswalk: path.basename(OUTPUT)
  }, null, 2));
}

try {
  main();
} catch (error) {
  console.error('365-item audit failed: ' + error.message);
  process.exitCode = 1;
}

