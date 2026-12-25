import {db,folder} from './storage.mjs'
import {backup} from 'node:sqlite'
import {resolve} from 'node:path'
const file=resolve(folder,'backup-'+Date.now()+'.db')
await backup(db,file)
console.log('Private backup saved to',file)
db.close()
