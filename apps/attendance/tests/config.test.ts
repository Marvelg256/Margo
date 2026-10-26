import {test} from 'node:test';
import assert from 'node:assert/strict';
import {databaseConfig,applicationOrigin} from '../server/config.ts';

test('remote database connections require verified TLS and a small pool',()=>{
  const config=databaseConfig({DATABASE_URL:'postgresql://test:fake@example.invalid:6543/postgres'});
  assert.equal(config.max,1);
  assert.deepEqual(config.ssl,{rejectUnauthorized:true});
  for(const option of ['sslmode=disable','sslmode=require','sslrootcert=bad']) {
    assert.throws(()=>databaseConfig({DATABASE_URL:'postgresql://example.invalid/db?'+option}));
  }
  assert.throws(()=>databaseConfig({DATABASE_URL:'postgresql://localhost/db',VERCEL:'1'}));
  assert.throws(()=>databaseConfig({DATABASE_URL:'postgresql://localhost/db',DB_POOL_MAX:'0'}));
  assert.throws(()=>databaseConfig({}));
  assert.equal(databaseConfig({DATABASE_URL:'postgresql://localhost/db'}).ssl,false);
});
test('hosted origins must be explicitly configured, exact and HTTPS',()=>{
  assert.equal(applicationOrigin({}),'http://localhost:3000');
  assert.equal(applicationOrigin({VERCEL:'1',APP_ORIGIN:'https://margo.example'}),'https://margo.example');
  for(const value of [undefined,'http://localhost:3000','http://margo.example','https://margo.example/','https://margo.example/path']) {
    assert.throws(()=>applicationOrigin({VERCEL:'1',APP_ORIGIN:value}));
  }
});
