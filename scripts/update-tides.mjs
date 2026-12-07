import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(root, 'public', 'tides.json');
const stations = [
  { id: 'geelong', name: 'Geelong', tableId: 'TP005' },
  { id: 'lakes-entrance', name: 'Lakes Entrance (Outer)', tableId: 'TP001' },
  { id: 'williamstown', name: 'Melbourne (Williamstown)', tableId: 'TP003' },
  { id: 'portland', name: 'Portland', tableId: 'TP011' },
  { id: 'point-lonsdale', name: 'Port Phillip Heads (Point Lonsdale)', tableId: 'TP009' },
  { id: 'port-welshpool', name: 'Port Welshpool Pier', tableId: 'TP010' },
  { id: 'stony-point', name: 'Western Port (Stony Point)', tableId: 'TP013' },
];
const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const dateParts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
const getPart = (type) => Number(dateParts.find((part) => part.type === type)?.value);
const melbourneToday = new Date(Date.UTC(getPart('year'), getPart('month') - 1, getPart('day')));
const startDate = new Date(melbourneToday.getTime() - 86400000);
const dateParam = `${startDate.getUTCDate()}-${startDate.getUTCMonth() + 1}-${startDate.getUTCFullYear()}`;
const zoneLabel = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', timeZoneName: 'short' }).format(new Date());
const tzShort = zoneLabel.includes('AEDT') ? 'AEDT' : 'AEST';

function parseEvents(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ');
  const headers = [...text.matchAll(/\b(?:MON|TUE|WED|THU|FRI|SAT|SUN)\s+(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/gi)];
  const events = [];
  let year = startDate.getUTCFullYear();
  let previousMonth = startDate.getUTCMonth();
  for (let i = 0; i < headers.length; i += 1) {
    const header = headers[i];
    const day = Number(header[1]);
    const month = months.indexOf(header[2].toUpperCase());
    if (month < 0) continue;
    if (month < previousMonth && previousMonth === 11 && month === 0) year += 1;
    previousMonth = month;
    const end = headers[i + 1]?.index ?? text.length;
    const section = text.slice(header.index + header[0].length, end);
    const eventPattern = /\b(HIGH|LOW)\s+(\d{1,2}):(\d{2})\s*(am|pm)\s+([0-9]+(?:\.[0-9]+)?)\s*m\b/gi;
    for (const match of section.matchAll(eventPattern)) {
      let hour = Number(match[2]) % 12;
      if (match[4].toLowerCase() === 'pm') hour += 12;
      const localIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${match[3]}:00`;
      // Convert Melbourne local civil time to UTC, including daylight saving.
      const approximateUtc = new Date(`${localIso}Z`);
      const localParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(approximateUtc);
      const localAtApprox = `${localParts.find(p => p.type === 'year').value}-${localParts.find(p => p.type === 'month').value}-${localParts.find(p => p.type === 'day').value}T${localParts.find(p => p.type === 'hour').value}:${localParts.find(p => p.type === 'minute').value}:00`;
      const offsetMinutes = (Date.parse(localAtApprox + 'Z') - approximateUtc.getTime()) / 60000;
      const utc = new Date(approximateUtc.getTime() - offsetMinutes * 60000);
      events.push({ time: utc.toISOString(), height: Number(match[5]), type: match[1].toLowerCase() });
    }
  }
  return events.sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
}

let existing = { updatedAt: null, stations: {} };
try { existing = JSON.parse(await fs.readFile(outputPath, 'utf8')); } catch { /* first run */ }
const result = { updatedAt: new Date().toISOString(), stations: { ...(existing.stations || {}) } };
let successes = 0;
for (const station of stations) {
  const params = new URLSearchParams({
    aac: `VIC_${station.tableId}`,
    type: 'tide',
    date: dateParam,
    region: 'VIC',
    tz: 'Australia/Melbourne',
    tz_js: tzShort,
    days: '7',
  });
  const url = `https://www.bom.gov.au/australia/tides/print.php?${params}`;
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'TideLog tide display (personal fishing log)' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    const events = parseEvents(html);
    if (events.length < 4) throw new Error(`Only ${events.length} tide events parsed`);
    result.stations[station.id] = { name: station.name, tableId: station.tableId, events, fetchedAt: new Date().toISOString() };
    successes += 1;
    console.log(`${station.name}: ${events.length} high/low predictions`);
  } catch (error) {
    console.warn(`${station.name}: update failed (${error.message}); retaining any previous cached data.`);
  }
}
await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(result, null, 2));
if (successes === 0) console.warn('No new BoM tide data retrieved. Existing public/tides.json data, if any, has been retained.');
else console.log(`Saved tide data for ${successes} of ${stations.length} stations to public/tides.json.`);
