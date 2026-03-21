const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const readline = require('readline');

const repoRoot = path.resolve(__dirname, '..');
const livenessPkgDir = path.join(repoRoot, 'packages', 'react-liveness');
const livenessPkgJsonPath = path.join(livenessPkgDir, 'package.json');

const { version } = JSON.parse(fs.readFileSync(livenessPkgJsonPath, 'utf8'));
const tarballName = `aws-amplify-ui-react-liveness-custom-v${version}.tgz`;
const tarballSourcePath = path.join(livenessPkgDir, tarballName);

const defaultPatchesDir = '/Users/ashu/dev/Glambu/.yarn/patches';

function parseEnvFile(filepath) {
  if (!fs.existsSync(filepath)) return {};
  const raw = fs.readFileSync(filepath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const env = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key) env[key] = value;
  }

  return env;
}

const localEnv = parseEnvFile(path.join(repoRoot, '.env'));
const glambuPatchesDir =
  process.env.CUSTOM_LIVENESS_PATCHES_DIR ||
  localEnv.CUSTOM_LIVENESS_PATCHES_DIR ||
  defaultPatchesDir;

function run(command, args, cwd = repoRoot) {
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
  });
}

function ask(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function resolveDestinationDir() {
  if (fs.existsSync(glambuPatchesDir)) return glambuPatchesDir;

  const answer = await ask(
    `\n[custom-liveness-build] Destination folder not found:\n` +
      `${glambuPatchesDir}\n` +
      `Create this folder now? (y/N): `
  );

  if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
    fs.mkdirSync(glambuPatchesDir, { recursive: true });
    return glambuPatchesDir;
  }

  throw new Error(
    `Destination folder missing. Create it and re-run the script.\n` +
      `Expected: ${glambuPatchesDir}`
  );
}

async function main() {
  console.log(
    '\n[custom-liveness-build] Building @aws-amplify/ui-react-liveness...'
  );
  run('yarn', ['workspace', '@aws-amplify/ui-react-liveness', 'build']);

  console.log(`\n[custom-liveness-build] Packing ${tarballName}...`);
  run('yarn', ['pack', '--filename', tarballName], livenessPkgDir);

  const destinationDir = await resolveDestinationDir();
  const tarballTargetPath = path.join(destinationDir, tarballName);

  console.log(
    `\n[custom-liveness-build] Copying tarball to ${destinationDir}...`
  );
  fs.copyFileSync(tarballSourcePath, tarballTargetPath);

  console.log('\n[custom-liveness-build] Done.');
  console.log(`[custom-liveness-build] Source: ${tarballSourcePath}`);
  console.log(`[custom-liveness-build] Target: ${tarballTargetPath}\n`);
}

main().catch((error) => {
  console.error(`\n[custom-liveness-build] Failed: ${error.message}\n`);
  process.exit(1);
});
