#!/usr/bin/env node
'use strict';

/**
 * Custom 2-row aligned statusline for Google Antigravity CLI (agy).
 *
 * Layout:
 *   Row 1: <model.display_name> <effort> · 5h [bar] X% used (XhYm) · weekly [bar] Y% used (XdYh) · <cycle_mode>
 *   Row 2: <email>                       · <conversation_title>    · <workspace_folder>          · <git_branch | —>
 */

const BAR_WIDTH = 8;
const RESET = '\x1b[0m';

const fg = (r, g, b) => (text) => `\x1b[38;2;${r};${g};${b}m${text}${RESET}`;
const bg = (r, g, b) => (text) => `\x1b[48;2;${r};${g};${b}m${text}${RESET}`;

// Palette matched to screenshot
const COLORS = {
  model: fg(138, 196, 224),       // soft sky cyan
  effort: fg(155, 178, 196),      // muted ice slate
  email: fg(212, 216, 222),       // clean light silver
  title: fg(220, 224, 230),       // crisp off-white
  folder: fg(138, 180, 224),      // soft periwinkle blue
  branch: fg(148, 197, 184),      // soft mint
  dirty: fg(224, 175, 104),       // warm amber
  sep: fg(110, 116, 126),         // dim gray dot
  dim: fg(120, 126, 136),         // muted gray fallback
  modeAuto: fg(180, 158, 224),    // soft lavender
  modePlan: fg(125, 207, 255),    // soft cyan
  modeEdits: fg(224, 175, 104),   // warm amber
  barEmptyBg: bg(68, 75, 68),     // dark olive-slate bar track
};

// Dynamic quota color tiers (low -> sage green like screenshot, medium -> amber, high -> coral red)
function quotaRgb(usedPct) {
  if (usedPct >= 85) return [247, 118, 142];
  if (usedPct >= 60) return [224, 175, 104];
  return [174, 203, 149];
}

function stripAnsi(str) {
  return String(str).replace(/\x1b\[[0-9;]*m/g, '');
}

function isWideCodePoint(cp) {
  return (
    cp >= 0x1100 &&
    (cp <= 0x115f ||
      cp === 0x2329 ||
      cp === 0x232a ||
      (cp >= 0x2e80 && cp <= 0x3247 && cp !== 0x303f) ||
      (cp >= 0x3250 && cp <= 0x4dbf) ||
      (cp >= 0x4e00 && cp <= 0xa4c6) ||
      (cp >= 0xa960 && cp <= 0xa97c) ||
      (cp >= 0xac00 && cp <= 0xd7a3) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0xfe10 && cp <= 0xfe19) ||
      (cp >= 0xfe30 && cp <= 0xfe6b) ||
      (cp >= 0xff01 && cp <= 0xff60) ||
      (cp >= 0xffe0 && cp <= 0xffe6) ||
      (cp >= 0x1f300 && cp <= 0x1faff) ||
      (cp >= 0x20000 && cp <= 0x3fffd))
  );
}

function isZeroWidth(cp) {
  return (
    (cp >= 0x0300 && cp <= 0x036f) ||
    (cp >= 0x1ab0 && cp <= 0x1aff) ||
    (cp >= 0x1dc0 && cp <= 0x1dff) ||
    (cp >= 0x200b && cp <= 0x200f) ||
    (cp >= 0xfe00 && cp <= 0xfe0f) ||
    cp === 0xfeff
  );
}

function displayWidth(str) {
  const clean = stripAnsi(str).normalize('NFC');
  let width = 0;
  for (const ch of clean) {
    const cp = ch.codePointAt(0);
    if (isZeroWidth(cp)) continue;
    width += isWideCodePoint(cp) ? 2 : 1;
  }
  return width;
}

function padEndVisual(str, targetWidth) {
  const pad = targetWidth - displayWidth(str);
  return pad > 0 ? str + ' '.repeat(pad) : str;
}

function truncateVisual(str, maxWidth) {
  if (maxWidth <= 0) return '';
  const normalized = String(str).normalize('NFC');
  if (displayWidth(normalized) <= maxWidth) return normalized;
  if (maxWidth === 1) return '…';

  let out = '';
  let w = 0;
  for (const ch of normalized) {
    const cp = ch.codePointAt(0);
    const cw = isZeroWidth(cp) ? 0 : isWideCodePoint(cp) ? 2 : 1;
    if (w + cw > maxWidth - 1) break;
    out += ch;
    w += cw;
  }
  return out.trimEnd() + '…';
}

function detectModelFamily(model) {
  const text = `${model?.id || ''} ${model?.display_name || ''}`.toLowerCase();
  if (text.includes('claude') || text.includes('anthropic')) return 'claude';
  if (text.includes('gpt') || text.includes('openai') || text.includes('o1') || text.includes('o3')) return 'gpt';
  return 'gemini';
}

function pickQuotaBucket(data, windowType) {
  const quota = data?.quota;
  const family = detectModelFamily(data?.model);
  const windowRegex = windowType === '5h'
    ? /(5h|five[_-]?hour|short)/i
    : /(weekly|week|7d)/i;

  if (quota && typeof quota === 'object') {
    const directKeys = [
      `${family}-${windowType}`,
      `${family}_${windowType}`,
      windowType,
    ];
    for (const k of directKeys) {
      if (quota[k] && !quota[k].disabled) return quota[k];
    }

    const entries = Object.entries(quota).filter(([, v]) => v && typeof v === 'object');
    const matching = entries.filter(([k]) => windowRegex.test(k));

    const familyMatch = matching.find(([k, v]) => k.toLowerCase().includes(family) && !v.disabled);
    if (familyMatch) return familyMatch[1];

    const activeMatch = matching.find(([, v]) => !v.disabled);
    if (activeMatch) return activeMatch[1];

    if (matching.length > 0) return matching[0][1];
  }

  // Fallback for alternative rate_limits schema if present
  if (data?.rate_limits && typeof data.rate_limits === 'object') {
    return windowType === '5h'
      ? data.rate_limits.five_hour || null
      : data.rate_limits.seven_day || data.rate_limits.weekly || null;
  }

  return null;
}

function formatResetDuration(bucket) {
  let secs = null;
  if (typeof bucket?.reset_in_seconds === 'number' && Number.isFinite(bucket.reset_in_seconds)) {
    secs = bucket.reset_in_seconds;
  } else if (typeof bucket?.reset_time === 'string') {
    const targetMs = Date.parse(bucket.reset_time);
    if (Number.isFinite(targetMs)) {
      secs = Math.floor((targetMs - Date.now()) / 1000);
    }
  }

  if (secs === null || secs <= 0) return '';

  const totalSec = Math.floor(secs);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);

  if (days > 0) {
    return hours > 0 ? `${days}d${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return mins > 0 ? `${hours}h${mins}m` : `${hours}h`;
  }
  if (mins > 0) {
    return `${mins}m`;
  }
  return '<1m';
}

function renderQuota(label, bucket) {
  if (!bucket) {
    return COLORS.dim(`${label} —`);
  }

  let usedPct = null;
  if (typeof bucket.remaining_fraction === 'number' && Number.isFinite(bucket.remaining_fraction)) {
    usedPct = Math.round((1 - bucket.remaining_fraction) * 100);
  } else if (typeof bucket.used_percentage === 'number' && Number.isFinite(bucket.used_percentage)) {
    usedPct = Math.round(bucket.used_percentage);
  }

  if (usedPct === null) {
    return COLORS.dim(`${label} —`);
  }

  usedPct = Math.max(0, Math.min(100, usedPct));
  const filled = Math.max(0, Math.min(BAR_WIDTH, Math.round((usedPct / 100) * BAR_WIDTH)));
  const empty = BAR_WIDTH - filled;

  const [r, g, b] = quotaRgb(usedPct);
  const colorText = fg(r, g, b);
  const bar =
    (filled > 0 ? bg(r, g, b)(' '.repeat(filled)) : '') +
    (empty > 0 ? COLORS.barEmptyBg(' '.repeat(empty)) : '');

  const resetStr = formatResetDuration(bucket);
  const suffix = resetStr ? `${usedPct}% used (${resetStr})` : `${usedPct}% used`;

  return `${colorText(label)} ${bar} ${colorText(suffix)}`;
}

function renderModel(model) {
  const name = model?.display_name || model?.id || '';
  if (!name) return COLORS.dim('—');
  const effort = model?.effort ? String(model.effort).toLowerCase() : '';
  return effort
    ? `${COLORS.model(name)} ${COLORS.effort(effort)}`
    : COLORS.model(name);
}

function renderMode(cycleMode) {
  const mode = cycleMode ? String(cycleMode).trim() : '';
  if (!mode) return COLORS.dim('default');
  const lower = mode.toLowerCase();
  if (lower === 'auto') return COLORS.modeAuto(mode);
  if (lower === 'plan') return COLORS.modePlan(mode);
  if (lower.includes('edit')) return COLORS.modeEdits(mode);
  return COLORS.modeAuto(mode);
}

function getWorkspaceFolder(data) {
  const rawDir = data?.workspace?.current_dir || data?.workspace?.project_dir || data?.cwd || '';
  const cleaned = String(rawDir).replace(/[\\/]+$/, '');
  if (!cleaned) return '';
  const parts = cleaned.split(/[\\/]/);
  return parts[parts.length - 1] || cleaned;
}

function renderBranch(vcs) {
  if (!vcs?.branch) return COLORS.dim('—');
  return vcs.dirty
    ? `${COLORS.branch(vcs.branch)}${COLORS.dirty('*')}`
    : COLORS.branch(vcs.branch);
}

function render(data) {
  const termWidth = Number(data?.terminal_width) > 0 ? Number(data.terminal_width) : 120;

  // Row 1 cells
  const r1c1 = renderModel(data?.model);
  const r1c2 = renderQuota('5h', pickQuotaBucket(data, '5h'));
  const r1c3 = renderQuota('weekly', pickQuotaBucket(data, 'weekly'));
  const r1c4 = renderMode(data?.cycle_mode);

  // Row 2 raw values
  const rawEmail = data?.email ? String(data.email) : '';
  const rawTitle = (data?.conversation_title || data?.title || '').toString().trim();
  const rawFolder = getWorkspaceFolder(data);

  const r2c1 = rawEmail ? COLORS.email(rawEmail) : COLORS.dim('—');
  let titleText = rawTitle || '';
  let folderText = rawFolder || '';
  const r2c4 = renderBranch(data?.vcs);

  // Keep layout within terminal width by truncating long conversation title / folder if needed
  const sepTotalWidth = 9; // three " · " separators
  const maxAllowed = Math.max(40, termWidth - 2);

  const c1W = Math.max(displayWidth(r1c1), displayWidth(r2c1));
  const c4W = Math.max(displayWidth(r1c4), displayWidth(r2c4));
  const r1c2W = displayWidth(r1c2);
  const r1c3W = displayWidth(r1c3);

  const availableForC2 = maxAllowed - c1W - Math.max(r1c3W, displayWidth(folderText || '—')) - c4W - sepTotalWidth;
  const maxC2 = Math.min(48, Math.max(r1c2W, availableForC2));
  if (titleText && displayWidth(titleText) > maxC2) {
    titleText = truncateVisual(titleText, maxC2);
  }

  const availableForC3 = maxAllowed - c1W - Math.max(r1c2W, displayWidth(titleText || '—')) - c4W - sepTotalWidth;
  const maxC3 = Math.min(36, Math.max(r1c3W, availableForC3));
  if (folderText && displayWidth(folderText) > maxC3) {
    folderText = truncateVisual(folderText, maxC3);
  }

  const r2c2 = titleText ? COLORS.title(titleText) : COLORS.dim('—');
  const r2c3 = folderText ? COLORS.folder(folderText) : COLORS.dim('—');

  const row1 = [r1c1, r1c2, r1c3, r1c4];
  const row2 = [r2c1, r2c2, r2c3, r2c4];

  const colWidths = row1.map((cell, i) => Math.max(displayWidth(cell), displayWidth(row2[i])));
  const sep = ` ${COLORS.sep('·')} `;

  const formatRow = (cells) =>
    cells
      .map((cell, i) => (i < cells.length - 1 ? padEndVisual(cell, colWidths[i]) : cell))
      .join(sep);

  return `${formatRow(row1)}\n${formatRow(row2)}\n`;
}

function main() {
  process.stdout.on('error', () => {});
  process.stdin.on('error', () => {});

  let raw = '';
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try {
      let data = {};
      if (raw.trim()) {
        try {
          data = JSON.parse(raw);
        } catch {
          data = {};
        }
      }
      process.stdout.write(render(data));
    } catch {
      process.stdout.write(render({}));
    }
  };

  const timer = setTimeout(finish, 1000);
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    raw += chunk;
  });
  process.stdin.on('end', finish);
  process.stdin.resume();
}

main();
