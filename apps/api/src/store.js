import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createEmployee, ValidationError } from './domain.js';

export class EmployeeStore {
  constructor(filename) {
    this.filename = filename;
    mkdirSync(dirname(filename), { recursive: true });
    if (!existsSync(filename)) this.write({ version: 1, nextId: 100, employees: [] });
    this.read();
  }

  read() {
    let state;
    try { state = JSON.parse(readFileSync(this.filename, 'utf8')); }
    catch { throw new Error('El archivo de datos no es legible. No se sobrescribirá.'); }
    if (state.version !== 1 || !Number.isSafeInteger(state.nextId) || state.nextId < 100 || !Array.isArray(state.employees)) {
      throw new Error('El formato de datos es inválido. No se sobrescribirá.');
    }
    const ids = new Set(), documents = new Set();
    for (const item of state.employees) {
      if (!item || !Number.isSafeInteger(item.id) || item.id < 100 || ids.has(item.id) ||
          typeof item.document !== 'string' || documents.has(item.document) ||
          item.id >= state.nextId) throw new Error('Registro o identificador inválido en el archivo de datos.');
      const expected = createEmployee({ ...item, grossSalary: item.grossCents / 100 }).toRecord(item.id, item.createdAt);
      for (const [key, value] of Object.entries(expected)) {
        if (item[key] !== value) throw new Error('Registro inconsistente en el archivo de datos.');
      }
      ids.add(item.id); documents.add(item.document);
    }
    return state;
  }

  write(state) {
    const temp = this.filename + '.' + randomUUID() + '.tmp';
    try {
      writeFileSync(temp, JSON.stringify(state, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' });
      renameSync(temp, this.filename);
    } finally {
      if (existsSync(temp)) unlinkSync(temp);
    }
  }

  list() { return this.read().employees; }
  get(id) { return this.list().find(row => row.id === id) || null; }

  add(data) {
    const employee = createEmployee(data);
    const state = this.read();
    if (state.employees.some(row => row.document === employee.document)) throw new ValidationError('La identificación ya está registrada.', 409);
    if (state.employees.length >= 10_000) throw new ValidationError('Se alcanzó el límite de registros de demostración.', 409);
    const record = employee.toRecord(state.nextId++);
    state.employees.push(record);
    this.write(state);
    return record;
  }

  delete(id) {
    const state = this.read();
    const index = state.employees.findIndex(row => row.id === id);
    if (index < 0) return false;
    state.employees.splice(index, 1);
    this.write(state);
    return true;
  }

  seed(samples) {
    const state = this.read();
    if (state.employees.length) throw new ValidationError('La carga de ejemplos está disponible únicamente cuando la lista está vacía.', 409);
    state.employees = samples.map(data => createEmployee(data).toRecord(state.nextId++));
    this.write(state);
    return state.employees;
  }
}
