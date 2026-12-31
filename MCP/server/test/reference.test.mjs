import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { parseScan } from '../dist/windguild.js';

test('stdio reads all public modules and all Windguild pages',async () => {
  const client = new Client({name:'reference-test',version:'1'},{capabilities:{}});
  await client.connect(new StdioClientTransport({command:process.execPath,args:['dist/index.js']}));
  try {
    const call = async (name,args={})=>(await client.callTool({name,arguments:args})).content[0].text;
    assert.equal((await client.listTools()).tools.length,8);
    const files=(await readdir('../../docs/API')).filter(f=>f.endsWith('.md'));
    assert.equal(files.length,92);
    for(const f of files){
      const text=await call('umbrella_get_api',{module:f.slice(0,-3)});
      assert.ok(text.endsWith(await readFile('../../docs/API/'+f,'utf8')));
    }
    const index=await call('umbrella_windguild');
    const names=[...index.matchAll(/\[([\w/]+)\.lua\]/g)].map(m=>m[1]);
    assert.equal(new Set(names).size,150);
    const probe=await readFile('../../diagnostics/WindguildCheck.lua','utf8');
    assert.ok(!probe.includes('_ENV'));
    const installed = [];
    for(const module of names){
      assert.ok(probe.includes('\n'+module+'|'));
      try {
        installed.push([module, await readFile('../../docs/windguild/'+module+'.lua','utf8')]);
      } catch(error) {
        if(error.code !== 'ENOENT') throw error;
      }
    }
    assert.ok(installed.length === 0 || installed.length === names.length,
      'Windguild annotations must be either absent or fully installed');
    if(installed.length === 0){
      await assert.rejects(call('umbrella_windguild',{module:names[0]}),/Run install-windguild\.ps1/);
    } else {
      for(const [module,content] of installed){
        const lines=content.split(/\r?\n/);
        for(let start=1;start<=lines.length;start+=150){
          const text=await call('umbrella_windguild',{module,start});
          assert.ok(text.includes(lines.slice(start-1,start+149).join('\n')));
        }
      }
    }
    assert.ok(await call('umbrella_windguild_status'));
  } finally {await client.close()}
});
test('partial logs and unrelated lines are excluded',()=>{
  const header='[WindguildCheck] BEGIN game b768e79\n';
  const lines=Array.from({length:150},(_,i)=>'[WindguildCheck] framework/M'+i+' M table 1/2 errors=0').join('\n');
  const log=header+lines+'\nprivate line\n[WindguildCheck] END game 150';
  assert.match(parseScan(log,'game'),/M149/);
  assert.doesNotMatch(parseScan(log,'game'),/private line/);
  assert.match(parseScan(log,'loaded'),/No complete/);
  assert.match(parseScan(log+'\n'+header,'latest'),/No complete/);
});
