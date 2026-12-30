#!/usr/bin/env bash
# Starts a throwaway Postgres + PostgREST that behave like the Supabase Data API, with sample data.
# For machines where `npx supabase start` (Docker) is not available. Nothing here touches the live project.
#   scripts/db-local.sh start|stop|reset
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUN="${DB_LOCAL_DIR:-${TMPDIR:-/tmp}/iphone-world-db}"
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1)}"
POSTGREST="${POSTGREST:-postgrest}"
PORT=54422
REST_PORT=54421
export JWT_SECRET="local-development-secret-that-is-long-enough"
as_pg() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }

stop() {
  [ -f "$RUN/rest.pid" ] && kill "$(cat "$RUN/rest.pid")" 2>/dev/null || true
  [ -d "$RUN/data" ] && as_pg "$PGBIN/pg_ctl" -D "$RUN/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$RUN"
}

start() {
  mkdir -p "$RUN"; [ "$(id -u)" = 0 ] && chown postgres "$RUN"
  as_pg "$PGBIN/initdb" -D "$RUN/data" -U postgres --auth=trust -E UTF8 >/dev/null
  as_pg "$PGBIN/pg_ctl" -D "$RUN/data" -w -l "$RUN/pg.log" -o "-p $PORT -k $RUN -c max_connections=120 -c fsync=off -c jit=off" start >/dev/null
  P=(psql -h 127.0.0.1 -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q)
  "${P[@]}" -f "$ROOT/tests/support/supabase-shim.sql"
  for f in "$ROOT"/supabase/migrations/*.sql; do "${P[@]}" -1 -f "$f"; done
  "${P[@]}" -1 -f "$ROOT/supabase/seed.sql"
  cat > "$RUN/rest.conf" <<CONF
db-uri = "postgres://postgres@127.0.0.1:$PORT/postgres"
db-schemas = "public"
db-anon-role = "anon"
db-pool = 40
jwt-secret = "$JWT_SECRET"
server-host = "127.0.0.1"
server-port = $REST_PORT
CONF
  nohup "$POSTGREST" "$RUN/rest.conf" > "$RUN/rest.log" 2>&1 &
  echo $! > "$RUN/rest.pid"
  for _ in $(seq 40); do curl -s -o /dev/null "http://127.0.0.1:$REST_PORT/" && break; sleep 0.25; done
  echo "Data API  http://127.0.0.1:$REST_PORT   Postgres  127.0.0.1:$PORT"
}

case "${1:-start}" in
  start) start ;;
  stop) stop ;;
  reset) stop; start ;;
esac
