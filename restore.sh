#!/bin/bash
set -eu
cd "$(dirname "$0")"
umask 077
node --input-type=module - "${1:-../noetik-phase4.1/.noetik/editorial.sqlite}" <<'JS'
import {DatabaseSync} from 'node:sqlite'
import {existsSync,mkdirSync,linkSync,unlinkSync} from 'node:fs'
import {join} from 'node:path'
const input=process.argv[2]
const dest='.noetik/editorial.sqlite'
if(existsSync(dest))throw Error('This project already has a database. Use a fresh unzipped copy to restore.')
if(!existsSync(input))throw Error('Could not find '+input+'. Pass the path to a trusted Noetik 3.1 or 4 database.')
mkdirSync('.noetik',{recursive:true,mode:0o700})
const source=new DatabaseSync(input,{readOnly:true})
const temp=join('.noetik','restore-'+Date.now()+'.sqlite')
try {
  source.prepare('SELECT draft, live FROM posts LIMIT 1').get()
  source.prepare('SELECT role FROM users LIMIT 1').get()
  source.prepare('VACUUM INTO ?').run(temp)
  const copy=new DatabaseSync(temp)
  copy.exec("DELETE FROM sessions; DELETE FROM invites")
  if(copy.prepare("SELECT 1 FROM sqlite_master WHERE name='studio_limits'").get())copy.exec("DELETE FROM studio_limits")
  if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Database did not pass verification')
  copy.close()
  linkSync(temp,dest)
  console.log('Verified local copy created. Run bash start.sh and sign in again.')
} finally {
  source.close()
  if(existsSync(temp))unlinkSync(temp)
}
JS
