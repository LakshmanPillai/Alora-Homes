import {log} from './audit.mjs'
// Console-only recovery for the host operating the server. No web reset endpoint.
import {one,run,rand,password,transaction} from './storage.mjs'
const owner=one('SELECT email FROM users WHERE owner=1')
if(!owner||process.argv[2]!==owner.email)throw Error('Use the current owner email as the only argument.')
const temporary=rand()
transaction(()=>{
 run('UPDATE users SET hash=?,salt=? WHERE owner=1',...password(temporary))
 run('DELETE FROM sessions')
 run('DELETE FROM invites')
 run('UPDATE records SET token=NULL,expiry=NULL,rev=rev+1 WHERE token IS NOT NULL')
 log({actor:null,name:'Server operator',color:'#9ca3af'},'Owner recovery','','Family account','Password reset; sessions, invitations and guest links revoked')
})
console.log('New random owner password (change it now in Family)\n'+temporary)
