import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePayroll, createEmployee, FullTimeEmployee, PartTimeEmployee, filterEmployees, summarize } from '../apps/api/src/domain.js';

const input = { firstName:'Lucía', lastName:'Pérez', secondLastName:'Demo', document:'demo-001', age:28, type:'full-time', grossSalary:'950000' };
test('POO: personas y tipos de empleados', () => {
  const full = createEmployee(input);
  const part = createEmployee({ ...input, type:'part-time' });
  assert.ok(full instanceof FullTimeEmployee);
  assert.ok(part instanceof PartTimeEmployee);
  assert.equal(full.fullName,'Lucía Pérez Demo');
  assert.equal(full.document,'DEMO-001');
});
test('Reglas salariales académicas, límites de los tramos y proyecciones', () => {
  const cases = [
    [800000, 86000, 0, 714000],
    [950000, 102125, 15000, 832875],
    [1000000, 107500, 20000, 872500],
    [1200000, 129000, 50000, 1021000],
    [1500000, 161250, 95000, 1243750],
    [1700000, 182750, 135000, 1382250]
  ];
  for (const [gross,social,income,net] of cases) {
    const result = calculatePayroll(gross * 100);
    assert.equal(result.socialCents,social * 100);
    assert.equal(result.incomeCents,income * 100);
    assert.equal(result.netCents,net * 100);
    assert.equal(result.annualCents,net * 1200);
    assert.equal(result.semiannualCents,net * 600);
    assert.equal(result.quarterlyCents,net * 300);
  }
  const fraction = calculatePayroll(1);
  assert.equal(fraction.netCents,1);
  const justOver = calculatePayroll(80_000_001);
  assert.equal(justOver.netCents,71_400_001);
});
test('Validación de nombre, identificación, edad, tipo, montos y precisión', () => {
  for (const invalid of [{ firstName:'' },{ secondLastName:'\n'+'a' },{ document:'1 2' },{ age:17 },{ age:101 },{ age:18.5 },
    { type:'other' },{ grossSalary:'-10' },{ grossSalary:'0' },{ grossSalary:'10.999' },{ grossSalary:'100000001' },{ grossSalary:'NaN' }]) {
    assert.throws(() => createEmployee({ ...input,...invalid }));
  }
});
test('Filtros combinables y nómina consolidada', () => {
  const rows = [
    createEmployee(input).toRecord(100),
    createEmployee({ ...input, firstName:'Carlos',document:'DEMO-002',age:30,type:'part-time',grossSalary:400000 }).toRecord(101)
  ];
  assert.equal(filterEmployees(rows,{ q:'lucia', type:'full-time' }).length,1);
  assert.equal(filterEmployees(rows,{ q:'demo-002' })[0].id,101);
  assert.equal(filterEmployees(rows,{ q:'30' })[0].id,101);
  assert.equal(filterEmployees(rows,{ q:'100' })[0].id,100);
  assert.equal(filterEmployees(rows,{ range:'800000-1000000' })[0].id,100);
  assert.throws(() => filterEmployees(rows,{range:'bad'}));
  const result=summarize(rows);
  assert.equal(result.count,2); assert.equal(result.fullTime,1); assert.equal(result.partTime,1);
  assert.equal(result.grossCents,135_000_000);
  assert.equal(result.netCents,(832875+357000)*100);
});
