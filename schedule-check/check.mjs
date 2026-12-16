import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const timestamp = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

function parseTime(value, field) {
  const date = typeof value === 'string' && timestamp.exec(value);
  const instant = Date.parse(typeof value === 'string' ? value : '');
  if (!date || !Number.isFinite(instant) ||
      new Date(date[1]).toISOString().slice(0, 10) !== date[1]) {
    throw new TypeError(field + ' needs a valid timestamp with a UTC offset');
  }
  return instant;
}

function validId(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

export function conflicts(games) {
  if (!Array.isArray(games)) throw new TypeError('Expected an array of games');
  const ids = new Set();
  const groups = new Map();
  for (const [index, game] of games.entries()) {
    const path = 'games[' + index + ']';
    if (!validId(game?.id) || ids.has(game.id)) throw new TypeError(path + ' needs a unique id');
    ids.add(game.id);
    const start = parseTime(game.start, path + '.start');
    const end = parseTime(game.end, path + '.end');
    if (end <= start) throw new TypeError(path + ' must end after it starts');
    if (!validId(game.venue) || !Array.isArray(game.teams) || game.teams.length < 2 ||
        (Object.hasOwn(game, 'officials') && !Array.isArray(game.officials))) {
      throw new TypeError(path + ' needs a venue, at least two teams and optional officials');
    }
    for (const [kind, resources] of [['venue', [game.venue]], ['team', game.teams],
                                    ['official', game.officials ?? []]]) {
      if (!resources.every(validId) || new Set(resources).size !== resources.length) {
        throw new TypeError(path + ' has invalid or repeated ' + kind + ' IDs');
      }
      for (const resource of resources) {
        const key = kind + ':' + resource;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push({ id: game.id, start, end });
      }
    }
  }

  const result = [];
  for (const [resource, slots] of groups) {
    slots.sort((a, b) => a.start - b.start);
    let active = [];
    for (const slot of slots) {
      // Endpoints are exclusive. Keep earlier long games even after a short one ends.
      active = active.filter(other => other.end > slot.start);
      for (const other of active) {
        result.push({
          resource, games: [other.id, slot.id],
          from: new Date(slot.start).toISOString(),
          until: new Date(Math.min(slot.end, other.end)).toISOString()
        });
      }
      active.push(slot);
    }
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) throw new TypeError('Usage: node check.mjs FILE.json or -');
    const input = readFileSync(process.argv[2] === '-' ? 0 : process.argv[2], 'utf8');
    const issues = conflicts(JSON.parse(input));
    console.log(JSON.stringify(issues, null, 2));
    process.exitCode = issues.length ? 1 : 0;
  } catch (err) {
    console.error(err instanceof TypeError ? err.message : 'Cannot read schedule JSON');
    process.exitCode = 2;
  }
}
