import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
test('HTML: IDs únicos, selectores, etiquetas, rutas y recursos locales',()=>{
  const html=readFileSync(join(root,'apps/web/index.html'),'utf8');
  const js=readFileSync(join(root,'apps/web/assets/app.js'),'utf8');
  const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),'ID '+id);
  for(const [,path] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
    if(path.startsWith('/assets/'))assert.ok(existsSync(join(root,'apps/web',path.slice(1))),path);
    if(path.startsWith('#'))assert.ok(ids.includes(path.slice(1)),path);
  }
  assert.doesNotMatch(html,/<script[^>]+src="https?:|<link[^>]+href="https?:|\bonclick=/i);
  assert.match(html,/<html lang="es"/);
});
test('Sintaxis de módulos y rutas incluidas en el proyecto C#',()=>{
  for(const dir of [join(root,'apps/api/src'),join(root,'apps/web/assets')]){
    for(const file of readdirSync(dir).filter(name=>name.endsWith('.js'))){
      execFileSync(process.execPath,['--check',join(dir,file)],{stdio:'pipe'});
    }
  }
  const desktop=join(root,'apps/desktop/EmployeeManagement.Desktop');
  const project=readFileSync(join(desktop,'EmployeeManagement.Desktop.csproj'),'utf8');
  for(const [,relative] of project.matchAll(/(?:Compile|EmbeddedResource|None) Include="([^"]+)"/g)){
    assert.ok(existsSync(join(desktop,relative.replaceAll('\\','/'))),relative);
  }
  for(const name of ['F1Menu','F2Agregar','F3BuscarEmpleado','F4ListaEmpleados','F5SalarioEmpresa']){
    const code=readFileSync(join(desktop,name+'.cs'),'utf8');
    const designer=readFileSync(join(desktop,name+'.Designer.cs'),'utf8');
    assert.doesNotMatch(code,/C:\\\\Users\\\\/i);
    for(const [,handler] of designer.matchAll(/new System\.EventHandler\(this\.([A-Za-z0-9_]+)\)/g)){
      assert.match(code,new RegExp('\\b'+handler+'\\s*\\('));
    }
  }
});
