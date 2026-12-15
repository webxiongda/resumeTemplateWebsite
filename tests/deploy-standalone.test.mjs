import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("ECS deployment starts the Next.js standalone server with static assets", async () => {
  const source = await readFile(
    new URL("../deploy/ecs-deploy.sh", import.meta.url),
    "utf8",
  );

  assert.match(source, /cp -r public \.next\/standalone\//);
  assert.match(source, /cp -r \.next\/static \.next\/standalone\/\.next\//);
  assert.match(
    source,
    /cp -rn \$\{SITE_DIR\}-bak\/\.next\/static\/\. \.next\/standalone\/\.next\/static\//,
  );
  assert.match(
    source,
    /pm2 start 'node --env-file=\$\{SITE_DIR\}\/\.env \.next\/standalone\/server\.js' --name \$\{PM2_NAME\}/,
  );
  // 反例：standalone 不会自动读 .env，直接 node 起会丢掉 DEEPSEEK_API_KEY 等服务端变量
  assert.doesNotMatch(source, /pm2 start 'node \.next\/standalone\/server\.js'/);
  assert.doesNotMatch(source, /pm2 start 'npm run start'/);
});

test("ECS redeployment preserves the server environment file", async () => {
  const source = await readFile(
    new URL("../deploy/ecs-deploy.sh", import.meta.url),
    "utf8",
  );

  assert.match(source, /--exclude='.\/\.env'/);
  assert.match(source, /mkdir -p \\?\$tmpdata\/data/);
  assert.match(source, /cp -a \\?\$tmpdata\/data\/\. \$\{DATA_DIR\}\//);
  assert.doesNotMatch(source, /cp -a \\?\$tmpdata\/\. \$\{DATA_DIR\}\//);
  assert.match(source, /cp -a \$\{SITE_DIR\}\/\.env \\?\$tmpdata\/\.env/);
  assert.match(source, /if \[ ! -f \$\{SITE_DIR\}\/\.env \]; then/);
});

test("ECS deployment fails when the remote build or health check fails", async () => {
  const source = await readFile(
    new URL("../deploy/ecs-deploy.sh", import.meta.url),
    "utf8",
  );

  assert.match(source, /服务器构建[\s\S]*?\$\{SSH\} "\n  set -eo pipefail/);
  assert.match(
    source,
    /curl -fsS -o \/dev\/null -w 'internal HTTP %\{http_code\}\\n' http:\/\/127\.0\.0\.1:\$\{INTERNAL_PORT\}\//,
  );
});

test("ECS deployment requires the server password at runtime", async () => {
  const source = await readFile(
    new URL("../deploy/ecs-deploy.sh", import.meta.url),
    "utf8",
  );

  assert.match(source, /SERVER_PW="\$\{SERVER_PW:\?[^}]+\}"/);
  assert.doesNotMatch(source, /SERVER_PW='[^']+'/);
});
