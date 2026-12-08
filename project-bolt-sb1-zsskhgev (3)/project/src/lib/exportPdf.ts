import type { Task } from '../types';
import { computeQty, formatQty, floorArea, wallArea } from './calc';

function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function nl(value: number): string {
  return value.toLocaleString('nl-NL', { maximumFractionDigits: 2 });
}

export function exportRoomPdf(roomName: string, tasks: Task[]) {
  const date = new Date().toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const sections = tasks
    .map((task) => {
      const m = {
        length: Number(task.length) || 0,
        width: Number(task.width) || 0,
        height: Number(task.height) || 0,
      };
      const hasDims = m.length > 0 || m.width > 0 || m.height > 0;

      const dims = hasDims
        ? `<p class="dims">Afmetingen: ${m.length > 0 ? `l ${nl(m.length)} m` : ''}${
            m.width > 0 ? ` &times; b ${nl(m.width)} m` : ''
          }${m.height > 0 ? ` &times; h ${nl(m.height)} m` : ''} &mdash; vloer ${nl(
            floorArea(m)
          )} m&sup2;, muren ${nl(wallArea(m))} m&sup2;</p>`
        : '';

      const rows = task.materials
        .map((mat) => {
          const qty = computeQty(mat, m);
          const note =
            mat.perM2 !== null
              ? `${nl(mat.perM2)} per m&sup2;${mat.useWall ? ' (muur)' : ''}`
              : 'vast aantal';
          return `<tr>
            <td class="${mat.purchased ? 'done' : ''}">${esc(mat.name)}</td>
            <td class="qty"><strong>${formatQty(qty, mat.unit)}</strong> ${esc(mat.unit)}</td>
            <td class="note">${note}</td>
          </tr>`;
        })
        .join('');

      const table = rows
        ? `<table>
            <thead><tr><th>Materiaal</th><th>Benodigd</th><th>Basis</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>`
        : '<p class="empty">Geen materialen voor deze klus.</p>';

      return `<section>
        <h2>${esc(task.name)}${task.done ? ' <span class="check">&check;</span>' : ''}</h2>
        ${dims}
        ${table}
      </section>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<title>Boodschappenlijst - ${esc(roomName)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; color: #1e293b; margin: 32px; }
  header { border-bottom: 3px solid #0ea5e9; padding-bottom: 12px; margin-bottom: 24px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0c4a6e; }
  .meta { font-size: 12px; color: #64748b; }
  section { margin-bottom: 28px; page-break-inside: avoid; }
  h2 { font-size: 15px; color: #047857; margin: 0 0 8px; }
  .check { color: #10b981; }
  .dims { font-size: 12px; color: #475569; margin: 0 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; background: #f1f5f9; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
  th, td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; }
  td.qty { text-align: right; white-space: nowrap; }
  td.note { color: #94a3b8; font-size: 11px; white-space: nowrap; }
  td.done { color: #94a3b8; text-decoration: line-through; }
  .empty { font-size: 12px; color: #94a3b8; }
  footer { margin-top: 36px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 11px; color: #94a3b8; }
</style>
</head>
<body>
  <header>
    <h1>Boodschappenlijst &mdash; ${esc(roomName)}</h1>
    <p class="meta">De Digitale Klus- en Verbouwingsplanner &middot; ${date}</p>
  </header>
  ${sections || '<p class="empty">Geen klussen in deze ruimte.</p>'}
  <footer>Voorbereid met De Digitale Klus- en Verbouwingsplanner</footer>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const frameDoc = iframe.contentWindow?.document;
  if (!frameDoc) {
    document.body.removeChild(iframe);
    return;
  }
  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  window.setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => document.body.removeChild(iframe), 1000);
  }, 300);
}
