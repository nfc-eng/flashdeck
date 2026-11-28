#!/usr/bin/env bash
# Idempotent: provisions a free Neon Postgres for Flashdeck through the Vercel
# Marketplace, connects it to production and preview, then redeploys main.
# Needs VERCEL_TOKEN. Never prints secrets.
set -euo pipefail

SCOPE="${VERCEL_SCOPE:-nfc-engs-projects}"
PROJECT="${VERCEL_PROJECT:-flashdeck}"
PROJECT_ID="${VERCEL_PROJECT_ID:-prj_nTlDQN9fdt7YtCo4LkPDJmvjyXKt}"
TEAM_ID="${VERCEL_TEAM_ID:-team_B0ARGle3BTrMg5H0r1MxB6aO}"
DB_NAME="${DB_NAME:-flashdeck-db}"
DB_REGION="${DB_REGION:-iad1}"
BRANCH="${DEPLOY_REF:-main}"
: "${VERCEL_TOKEN:?VERCEL_TOKEN is required}"

command -v vercel >/dev/null || npm i -g vercel >/dev/null
workdir="$(mktemp -d)"
trap 'rm -rf "$workdir"' EXIT
cd "$workdir"
vc() { vercel "$@" --token "$VERCEL_TOKEN"; }
api() { curl -fsS -H "Authorization: Bearer $VERCEL_TOKEN" "$@"; }

echo "1/4 auth check"
vc whoami >/dev/null
vc link --yes --scope "$SCOPE" --project "$PROJECT" >/dev/null

has_resource() {
  api "https://api.vercel.com/v1/storage/stores?teamId=$TEAM_ID" |
    python3 -c "import json,sys;sys.exit(0 if any(s['name']=='$DB_NAME' and s.get('type')=='integration' for s in json.load(sys.stdin)['stores']) else 1)"
}
env_names() {
  api "https://api.vercel.com/v10/projects/$PROJECT_ID/env?teamId=$TEAM_ID" |
    python3 -c "import json,sys;[print(e['key'],','.join(e['target'])) for e in json.load(sys.stdin)['envs']]"
}

echo "2/4 database"
if has_resource; then
  echo "  $DB_NAME already exists, skipping"
else
  vc integration accept-terms neon --yes --scope "$SCOPE" >/dev/null || true
  vc integration add neon --name "$DB_NAME" --meta region="$DB_REGION" \
    --billing-plan free_v3 -e production -e preview --no-env-pull --json \
    --scope "$SCOPE" </dev/null >/dev/null
fi

echo "3/4 env vars (names only)"
names="$(env_names)"
if ! grep -q '^DATABASE_URL production,preview' <<<"$names"; then
  vc integration resource connect "$DB_NAME" "$PROJECT" --scope "$SCOPE" </dev/null || true
fi
env_names | grep -E '^(DATABASE_URL|POSTGRES_URL) ' || { echo "DATABASE_URL missing" >&2; exit 1; }

echo "4/4 redeploy $BRANCH to production"
repo_id="$(api "https://api.vercel.com/v9/projects/$PROJECT_ID?teamId=$TEAM_ID" |
  python3 -c "import json,sys;print(json.load(sys.stdin)['link']['repoId'])")"
id="$(api -X POST -H 'Content-Type: application/json' \
  "https://api.vercel.com/v13/deployments?teamId=$TEAM_ID&forceNew=1" \
  -d "{\"name\":\"$PROJECT\",\"project\":\"$PROJECT_ID\",\"target\":\"production\",\"gitSource\":{\"type\":\"github\",\"repoId\":$repo_id,\"ref\":\"$BRANCH\"}}" |
  python3 -c "import json,sys;print(json.load(sys.stdin)['id'])")"
for _ in $(seq 1 60); do
  state="$(api "https://api.vercel.com/v13/deployments/$id?teamId=$TEAM_ID" |
    python3 -c "import json,sys;d=json.load(sys.stdin);print(d['readyState'],','.join(d.get('alias') or []),d.get('meta',{}).get('githubCommitSha',''))")"
  case "$state" in
    READY*) echo "deployment $id $state"; exit 0 ;;
    ERROR*|CANCELED*) echo "deployment $id $state" >&2; exit 1 ;;
  esac
  sleep 5
done
echo "timed out waiting for $id" >&2
exit 1
