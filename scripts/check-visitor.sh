#!/usr/bin/env bash

BASE="${BASE:-http://localhost:3000}"
failures=0

check() {
  local method="$1" path="$2" expected="$3" body="${4:-}"
  local result

  if [ -n "$body" ]; then
    result=$(curl -s --connect-timeout 3 -o /dev/null -w '%{http_code} %{redirect_url}' -X "$method" -H 'Content-Type: application/json' -d "$body" "$BASE$path")
  else
    result=$(curl -s --connect-timeout 3 -o /dev/null -w '%{http_code} %{redirect_url}' -X "$method" "$BASE$path")
  fi

  local code="${result%% *}"

  if [ "$code" = "000" ]; then
    echo "ERRO: servidor não respondeu em $BASE"
    exit 1
  fi

  if [ "$code" = "$expected" ]; then
    echo "PASS $method $path -> $result"
  else
    echo "FAIL $method $path -> $result (esperado $expected)"
    failures=$((failures + 1))
  fi
}

check_login_redirect() {
  local location
  location=$(curl -s --connect-timeout 3 -o /dev/null -w '%{redirect_url}' "$BASE$1")

  case "$location" in
    */login*) echo "PASS redireciona $1 para /login" ;;
    *)
      echo "FAIL redireciona $1 para '$location' (esperado /login)"
      failures=$((failures + 1))
      ;;
  esac
}

check GET / 200
check GET /templates 200
check GET /login 200
check GET /register 200
check GET /pagina-inexistente 404

for path in /dashboard /dashboards /dashboards/new /analytics /settings /admin/categories; do
  check GET "$path" 307
  check_login_redirect "$path"
done

check GET /api/dashboards 401
check POST /api/dashboards 401 '{"title":"x"}'
check GET /api/admin/categories 401
check POST /api/admin/categories 401 '{"name":"x"}'
check POST /api/templates 401 '{"templateId":"study"}'
check GET /api/dashboards/qualquer-id/metrics 401
check GET /api/health/db 200

echo
if [ "$failures" -eq 0 ]; then
  echo "VISITANTE: TUDO OK"
else
  echo "VISITANTE: $failures falha(s)"
  exit 1
fi