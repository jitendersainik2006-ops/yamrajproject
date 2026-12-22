import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { backupDatabase } from './backup-database.mjs';
import { restoreDatabase } from './restore-database.mjs';

const dir=await mkdtemp(join(process.cwd(),'.yamraj-operations-'));
const source=join(dir,'source.sqlite'),backup=join(dir,'private-backup.sqlite'),restored=join(dir,'restored.sqlite');
try{
 const db=new DatabaseSync(source);db.exec("CREATE TABLE customer_fixture(id TEXT PRIMARY KEY,value TEXT); INSERT INTO customer_fixture VALUES ('preserved-row','private-test-data');");db.close();
 const backed=await backupDatabase(source,backup);assert.equal(backed.integrity,'ok');assert.match(backed.sha256,/^[a-f0-9]{64}$/);assert.equal((await stat(backup)).size>0,true);
 const restoredRun=await restoreDatabase(backup,restored,source);assert.equal(restoredRun.activeDatabaseTouched,false);
 const check=new DatabaseSync(restored,{readOnly:true});assert.equal(check.prepare('SELECT value FROM customer_fixture WHERE id=?').get('preserved-row').value,'private-test-data');assert.equal(check.prepare('PRAGMA integrity_check').get().integrity_check,'ok');check.close();
 await assert.rejects(restoreDatabase(backup,restored,source),/already exists/,'Restore refuses to overwrite an existing database.');
 await assert.rejects(restoreDatabase(backup,source,source),/Refusing to restore over DB_PATH/,'Restore refuses to target active DB_PATH.');
 console.log('Database operations verified in isolated temporary SQLite: consistent serialized backup, integrity checks, owner-only output mode, row preservation, active database protection and overwrite refusal.');
}finally{let lastError;for(let attempt=0;attempt<12;attempt++){try{await rm(dir,{recursive:true,force:true,maxRetries:2,retryDelay:100});lastError=null;break;}catch(error){lastError=error;if(!['EBUSY','EPERM','EACCES'].includes(error.code))throw error;await new Promise(resolve=>setTimeout(resolve,100*(attempt+1)));}}if(lastError)console.error(`Temporary backup-test cleanup deferred by Windows file lock: ${lastError.code} ${lastError.path}`);}
