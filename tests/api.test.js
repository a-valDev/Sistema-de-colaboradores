import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createApp } from '../apps/api/src/server.js';
import { EmployeeStore } from '../apps/api/src/store.js';

const dir=mkdtempSync(join(tmpdir(),'employee-tests-'));
const filename=join(dir,'employees.json');
let app, base, id;
async function start() {
  app=createApp({storePath:filename});
  await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve);});
  base='http://127.0.0.1:'+app.address().port;
}
async function stop(){await new Promise((resolve,reject)=>app.close(error=>error?reject(error):resolve()));}
async function request(path,method='GET',data,extra={}){
  const headers={...extra};
  const options={method,headers};
  if(data!==undefined){headers['Content-Type']='application/json';options.body=JSON.stringify(data);}
  const r=await fetch(base+path,options);
  return {status:r.status,data:await r.json()};
}
const employee={firstName:'Persona',lastName:'Prueba',document:'TEST-001',age:26,type:'full-time',grossSalary:'950000'};
test('Integración REST y persistencia',async t=>{
  await start();
  try {
    await t.test('Arranque, archivos estáticos y estado vacío',async()=>{
      assert.equal((await request('/api/health')).data.status,'ok');
      for(const path of ['/','/assets/main.css','/assets/app.js'])assert.equal((await fetch(base+path)).status,200);
      assert.equal((await fetch(base+'/data/employees.json')).status,404);
      assert.equal((await request('/api/employees')).data.summary.count,0);
    });
    await t.test('Registro válido, identificación única y entradas inválidas',async()=>{
      const r=await request('/api/employees','POST',employee);
      assert.equal(r.status,201);id=r.data.employee.id;assert.equal(id,100);assert.equal(r.data.employee.netCents,83287500);
      assert.equal((await request('/api/employees','POST',{...employee,document:'test-001'})).status,409);
      assert.equal((await request('/api/employees','POST',{...employee,document:'TEST-002',age:15})).status,400);
      assert.equal((await request('/api/employees','POST',{...employee,document:'TEST-002',grossSalary:-1})).status,400);
      assert.equal((await request('/api/employees','POST',{...employee,document:'TEST-002',type:'part-time',grossSalary:'400000'})).status,201);
    });
    await t.test('Consulta individual, búsqueda, rango y resumen global',async()=>{
      assert.equal((await request('/api/employees/'+id)).data.employee.document,'TEST-001');
      const list=(await request('/api/employees?type=part-time&q=test-002')).data;
      assert.equal(list.employees.length,1);assert.equal(list.summary.count,2);
      assert.equal(list.summary.grossCents,135000000);
      assert.equal((await request('/api/employees?range=800000-1000000')).data.employees.length,1);
      assert.equal((await request('/api/employees?type=invalid')).status,400);
      assert.equal((await request('/api/employees/999')).status,404);
    });
    await t.test('Protección de mutaciones cruzadas y carga de ejemplos no destructiva',async()=>{
      assert.equal((await request('/api/employees/'+id,'DELETE',undefined,{Origin:'https://other.example'})).status,403);
      assert.equal((await request('/api/demo','POST',{})).status,409);
      assert.equal((await request('/api/employees')).data.employees.length,2);
    });
    await t.test('Eliminación exacta por ID y persistencia después de reiniciar',async()=>{
      assert.equal((await request('/api/employees/'+id,'DELETE')).status,200);
      assert.equal((await request('/api/employees/'+id,'DELETE')).status,404);
      await stop();await start();
      const list=(await request('/api/employees')).data;
      assert.equal(list.employees.length,1);assert.equal(list.employees[0].document,'TEST-002');
      assert.equal(list.summary.grossCents,40000000);
    });
    await t.test('Ejemplos ficticios y secuencia de identificadores sin reutilización',async()=>{
      await request('/api/employees/101','DELETE');
      const r=await request('/api/demo','POST',{});
      assert.equal(r.status,201);assert.equal(r.data.employees.length,5);
      assert.equal(r.data.employees[0].id,102);
      assert.ok(r.data.employees.every(row=>row.document.startsWith('DEMO-')));
      assert.equal((await request('/api/demo','POST',{})).status,409);
    });
  } finally {await stop();rmSync(dir,{recursive:true,force:true});}
});

test('Un archivo de texto corrupto no se reemplaza silenciosamente',()=>{
  const temp=mkdtempSync(join(tmpdir(),'employee-corrupt-'));
  try{
    const path=join(temp,'employees.json');
    writeFileSync(path,'{invalid','utf8');
    assert.throws(()=>new EmployeeStore(path),/no es legible/);
    assert.equal(readFileSync(path,'utf8'),'{invalid');
  }finally{rmSync(temp,{recursive:true,force:true});}
});
