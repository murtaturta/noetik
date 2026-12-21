#!/bin/bash
set -e
cd "$(dirname "$0")"
umask 077
mkdir -p .noetik/backups
node --input-type=module <<'JS'
import {DatabaseSync} from 'node:sqlite'
const db = new DatabaseSync('.noetik/editorial.sqlite',{readOnly:true})
const file = '.noetik/backups/'+new Date().toISOString().replace(/[:.]/g,'-')+'.sqlite'
db.prepare('VACUUM INTO ?').run(file)
db.close()
const saved = new DatabaseSync(file)
saved.exec('DELETE FROM sessions; DELETE FROM invites')
if(saved.prepare("SELECT 1 FROM sqlite_master WHERE name='studio_limits'").get())saved.exec("DELETE FROM studio_limits")
if(saved.prepare("PRAGMA integrity_check").get().integrity_check!=="ok")throw Error("Backup did not pass verification")
saved.close()
console.log('Backup created in '+file)
JS
