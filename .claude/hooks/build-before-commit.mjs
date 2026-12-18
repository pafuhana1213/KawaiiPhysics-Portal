// PreToolUse(Bash) hook: run `npm run build` only when the command really runs `git commit`.
// A settings.json `if: Bash(git commit *)` filter is not used: it matched compound commands
// it could not parse (for loops etc.), starting unwanted builds that failed on or wiped
// build/ during previews, and it missed `git -C <path> commit`.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const COMMIT_RE = /\bgit(?:\s+-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+))*\s+commit\b/;

function main() {
  let command = '';
  try {
    command = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }
  if (!COMMIT_RE.test(command)) process.exit(0);

  const result = spawnSync('npm run build', {
    cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(),
    shell: true,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status === 0) process.exit(0);
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  process.stderr.write(`npm run build failed before commit:\n${output.slice(-8000)}`);
  process.exit(2);
}

main();
