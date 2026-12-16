# Schedule Check

Find double bookings before a league publishes a schedule. The CLI and library
run offline with Node.js 22 or later. No dependencies, account or API key.

From this folder, run:

```sh
node --test check.test.mjs
node check.mjs example.json
```

The example deliberately exits with 1. Two games in different rinks need the
same referee from 06:00 to 06:30 UTC. One game crosses a daylight saving
transition. Change the second referee to ref-8 and the result becomes [].

## Input

Provide a JSON array via a filename or stdin (`node check.mjs -`). Each game
has a unique string `id`, a `venue` string identifying one playable surface,
a `teams` array of at least two IDs, and an optional `officials` array.
Use stable, case-sensitive IDs without leading or trailing spaces.
Use synthetic IDs in public reports. Results include game and resource IDs.

Both `start` and `end` require YYYY-MM-DDTHH:mm:ss with Z or an explicit
offset such as -05:00. The caller supplies the offset for each instant.
End is exclusive. Adjacent games are allowed. Travel and setup time are
outside the check. Split a venue into court IDs if it hosts concurrent games.

## Output

Each JSON result identifies one conflicting resource, two games and the UTC
interval they share. Exit codes are 0 for no conflicts, 1 for conflicts and
2 for bad input. The module also exports `conflicts(games)`, which throws a
TypeError for invalid schedules. It stores the schedule and results in memory.

## Contributing

Open a pull request with a minimal fictional schedule, the expected result
and a regression test. Run the test command above. Avoid player names,
private league data and credentials. This is a standalone utility.
