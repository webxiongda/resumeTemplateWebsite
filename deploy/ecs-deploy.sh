#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
# 个人品牌站 → 阿里云 ECS 一键部署（Next.js SSR + PM2 + Nginx 反代）
#
# 用法：在项目根目录下，于你本机（SSH 能连上服务器的网络）执行：
#     bash deploy/ecs-deploy.sh
#
# 设计：源码上传到服务器后【在服务器上构建】，确保 Prisma 引擎与
# Next 产物匹配 Linux。Next 跑在内网 3003，Nginx 反代到外网 8085。
# ─────────────────────────────────────────────────────────────────────
set -euo pipefail

SERVER_IP="47.93.15.207"
SERVER_PW="${SERVER_PW:?请通过环境变量传入 ECS 密码}"
SG_ID="sg-2ze8ijticaqziqoj5fmr"
REGION="cn-beijing"

APP="portfolio"
SITE_DIR="/www/wwwroot/${APP}"
DATA_DIR="${SITE_DIR}/data"            # SQLite 持久化目录（重新部署不覆盖）
INTERNAL_PORT="3003"                   # Next 内网端口
PUBLIC_PORT="8085"                     # Nginx 对外端口
SITE_URL="${SITE_URL:-http://resume.xiongdada.com:8085}"      # 对外域名（metadata/sitemap/OG 使用）
PM2_NAME="portfolio"
SWAP_FILE="/swapfile-deploy"           # 低内存机器构建期临时 swap（防 OOM）
SWAP_SIZE="4G"

SSH="sshpass -p ${SERVER_PW} ssh -o StrictHostKeyChecking=no root@${SERVER_IP}"
SCP="sshpass -p ${SERVER_PW} scp -o StrictHostKeyChecking=no"

echo "==> [1/8] 本地打包源码"
COPYFILE_DISABLE=1 tar \
  --exclude='./node_modules' \
  --exclude='./.next' \
  --exclude='./app/generated' \
  --exclude='./.git' \
  --exclude='./.env' \
  --exclude='*.db' \
  --exclude='*.db-journal' \
  --exclude='./.DS_Store' \
  -czf "/tmp/${APP}-deploy.tar.gz" .

echo "==> [2/8] 上传到服务器"
${SCP} "/tmp/${APP}-deploy.tar.gz" "root@${SERVER_IP}:/tmp/"

echo "==> [3/8] 备份旧版 + 解压（保留 data/ 数据库）"
${SSH} "
  set -eo pipefail
  mkdir -p ${DATA_DIR}
  # 保留旧 data 目录和服务端环境变量
  if [ -d ${SITE_DIR} ]; then
    tmpdata=\$(mktemp -d)
    mkdir -p \$tmpdata/data
    cp -a ${DATA_DIR}/. \$tmpdata/data/ 2>/dev/null || true
    cp -a ${SITE_DIR}/.env \$tmpdata/.env 2>/dev/null || true
    rm -rf ${SITE_DIR}-bak && mv ${SITE_DIR} ${SITE_DIR}-bak
    mkdir -p ${SITE_DIR} ${DATA_DIR}
    cp -a \$tmpdata/data/. ${DATA_DIR}/ 2>/dev/null || true
    cp -a \$tmpdata/.env ${SITE_DIR}/.env 2>/dev/null || true
  fi
  mkdir -p ${SITE_DIR}
  cd ${SITE_DIR}
  tar -xzf /tmp/${APP}-deploy.tar.gz
  ls -1 | head
"

echo "==> [4/8] 写 .env（DATABASE_URL 绝对路径 + SITE_URL）"
${SSH} "
  if [ ! -f ${SITE_DIR}/.env ]; then
    cat > ${SITE_DIR}/.env <<EOF
DATABASE_URL=\"file:${DATA_DIR}/prod.db\"
SITE_URL="${SITE_URL}"
# 如需启用以下能力，填入对应 key 后 pm2 restart ${PM2_NAME}
DEEPSEEK_API_KEY=
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL="Portfolio <onboarding@resend.dev>"
ADMIN_API_KEY=\$(openssl rand -hex 16)
EOF
  fi
  echo '.env ready'
"

echo "==> [5/8] 服务器构建（低内存机器自动加 swap + 防 OOM）"
${SSH} "
  set -eo pipefail
  cd ${SITE_DIR}
  export PATH=\$PATH:/usr/local/bin
  # 低内存机器（<2.5G）在 npm install / next build 时易被 OOM kill：
  # 临时挂一块 swap 并提高 swappiness，逼内核用 swap 而非杀进程。
  mem_mb=\$(free -m | awk '/^Mem:/{print \$2}')
  if [ \"\$mem_mb\" -lt 2560 ] && ! swapon --show 2>/dev/null | grep -q ${SWAP_FILE}; then
    echo \"低内存 \${mem_mb}MB，挂载 ${SWAP_SIZE} 临时 swap\"
    fallocate -l ${SWAP_SIZE} ${SWAP_FILE} 2>/dev/null || dd if=/dev/zero of=${SWAP_FILE} bs=1M count=4096 status=none
    chmod 600 ${SWAP_FILE}; mkswap ${SWAP_FILE} >/dev/null; swapon ${SWAP_FILE}
  fi
  sysctl -w vm.swappiness=100 >/dev/null 2>&1 || true
  export NODE_OPTIONS=--max-old-space-size=1280
  # --ignore-scripts 跳过 postinstall(prisma generate) 的内存尖峰；prisma 随后单独跑
  npm ci --ignore-scripts --no-audit --no-fund 2>&1 | tail -4
  npx prisma generate 2>&1 | tail -3
  # Java 后端 AI 提示词依赖的简历快照（唯一数据源仍是 content/resume.ts）
  node scripts/export-resume.mjs 2>&1 | tail -2
  npx prisma migrate deploy 2>&1 | tail -5
  npm run build 2>&1 | tail -8
  cp -r public .next/standalone/
  mkdir -p .next/standalone/.next
  cp -r .next/static .next/standalone/.next/
  cp -rn ${SITE_DIR}-bak/.next/static/. .next/standalone/.next/static/ 2>/dev/null || true
  echo 'build done'
"

echo "==> [6/8] PM2 启动 standalone server（内网 ${INTERNAL_PORT}）"
${SSH} "
  set -e
  cd ${SITE_DIR}
  pm2 delete ${PM2_NAME} 2>/dev/null || true
  # Next standalone 不会自动读 .env，必须用 Node 原生 --env-file 注入，
  # 否则 DEEPSEEK_API_KEY 等服务端变量全部读不到（问答区会退化成演示模式）。
  PORT=${INTERNAL_PORT} HOSTNAME=127.0.0.1 pm2 start 'node --env-file=${SITE_DIR}/.env .next/standalone/server.js' --name ${PM2_NAME} --cwd ${SITE_DIR}
  pm2 save --force
  sleep 2
  pm2 list | grep ${PM2_NAME} || true
  curl -fsS -o /dev/null -w 'internal HTTP %{http_code}\n' http://127.0.0.1:${INTERNAL_PORT}/
"

echo "==> [7/8] Nginx 反向代理（外网 ${PUBLIC_PORT} → 内网 ${INTERNAL_PORT}）"
${SSH} "
  cat > /www/server/panel/vhost/nginx/${APP}.conf <<'NGINX_EOF'
server {
    listen ${PUBLIC_PORT};
    server_name _;

    access_log  /www/wwwlogs/${APP}.access.log;
    error_log   /www/wwwlogs/${APP}.error.log;

    location / {
        # 宝塔全局 proxy.conf 开了 proxy_cache（cache_one），这里必须显式关掉，
        # 否则重部署后 Nginx 会一直返回旧版 HTML（构建产物已更新但页面不变）。
        proxy_cache off;
        proxy_pass         http://127.0.0.1:${INTERNAL_PORT};
        proxy_http_version 1.1;
        proxy_set_header   Upgrade           \$http_upgrade;
        proxy_set_header   Connection        'upgrade';
        proxy_set_header   Host              \$host;
        proxy_set_header   X-Real-IP         \$remote_addr;
        proxy_set_header   X-Forwarded-For   \$proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINX_EOF
  nginx -t && nginx -s reload && echo 'Nginx OK'
"

echo "==> [8/8] 开放防火墙 + 安全组端口 ${PUBLIC_PORT}"
${SSH} "
  firewall-cmd --add-port=${PUBLIC_PORT}/tcp --permanent 2>/dev/null || true
  firewall-cmd --reload 2>/dev/null || true
  aliyun ecs AuthorizeSecurityGroup \
    --SecurityGroupId ${SG_ID} --region ${REGION} \
    --IpProtocol tcp --PortRange '${PUBLIC_PORT}/${PUBLIC_PORT}' \
    --SourceCidrIp '0.0.0.0/0' --Description '${APP}' 2>&1 | tail -2 || true
"

echo "==> 验证"
sleep 3
curl -s --max-time 12 "http://${SERVER_IP}:${PUBLIC_PORT}/" | grep -o '<title>[^<]*</title>' || echo '(title 未取到，可稍后再试)'
curl -s --max-time 12 -X POST "http://${SERVER_IP}:${PUBLIC_PORT}/api/visitors" || true
echo
echo "完成：http://${SERVER_IP}:${PUBLIC_PORT}/"
