#!/usr/bin/env bash
# Only synthetic rows in two isolated local persistence directories.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/tests"
cp tests/local.json "$work/tests"
mkdir "$work/migrations"
cp migrations/0001_notebook.sql "$work/migrations/"
local_d1() {
  node_modules/.bin/wrangler d1 "$1" DB --config "$work/tests/local.json" --local --persist-to "$work/$2" "${@:3}"
}
node_modules/.bin/wrangler d1 migrations apply DB --config "$work/tests/local.json" --local
local_d1 execute tests/.wrangler/state --command "INSERT INTO notebook_events(owner,lead,action,active,saved,actions) VALUES ('example','language','bookmark',1,1,'[]'), ('example','language','bookmark',0,0,'[]')"
cp migrations/0002_curiosity.sql "$work/migrations/"
node_modules/.bin/wrangler d1 migrations apply DB --config "$work/tests/local.json" --local
local_d1 execute tests/.wrangler/state --command "INSERT INTO curiosity_runs(owner,snapshot) VALUES ('example','{}')"
cp migrations/0003_experience.sql "$work/migrations/"
node_modules/.bin/wrangler d1 migrations apply DB --config "$work/tests/local.json" --local
local_d1 execute tests/.wrangler/state --command "INSERT INTO experience_runs(owner,snapshot) VALUES ('example','{}')"
node_modules/.bin/wrangler d1 export DB --config "$work/tests/local.json" --local --output "$work/fixture.sql"
local_d1 execute restored --file "$work/fixture.sql"
local_d1 execute restored --command "SELECT (SELECT count(*) FROM experience_runs WHERE owner='example') AS trips, (SELECT count(*) FROM curiosity_runs WHERE owner = 'example') AS runs, count(*) AS n, max(seq) AS revision, sum(saved) AS saved FROM notebook_events WHERE owner = 'example' AND lead = 'language'" --json | node --input-type=module -e '
import {readFileSync} from "node:fs"
import {deepStrictEqual} from "node:assert"
deepStrictEqual(JSON.parse(readFileSync(0,"utf8"))[0].results,[{trips:1,runs:1,n:2,revision:2,saved:1}])
console.log("Local restore passed")'
