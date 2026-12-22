// The deductions below reproduce the historical classroom exercise.
// They are intentionally NOT a current Costa Rican payroll or tax calculator.
export const EMPLOYMENT_TYPES = ['full-time', 'part-time'];
export class ValidationError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const requireText = (value, name, max, required = true) => {
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
    throw new ValidationError(name + ': dato inválido.');
  }
  const result = value.trim();
  if (/[\u0000-\u001f\u007f]/.test(value)) throw new ValidationError(name + ': no puede contener caracteres de control.');
  return result;
};

function grossCents(value) {
  const text = String(value).trim();
  if ((typeof value !== 'string' && typeof value !== 'number') || !/^\d{1,9}(?:\.\d{1,2})?$/.test(text)) {
    throw new ValidationError('El salario debe ser numérico, con un máximo de dos decimales.');
  }
  const cents = Math.round(Number(text) * 100);
  if (cents <= 0 || cents > 10_000_000_000) throw new ValidationError('El salario debe estar entre ₡0.01 y ₡100 000 000.');
  return cents;
}

function integer(value, label, min, max) {
  if ((typeof value !== 'number' && typeof value !== 'string') || !/^\d+$/.test(String(value))) {
    throw new ValidationError(label + ': debe ser un número entero.');
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < min || number > max) throw new ValidationError(label + ': valor fuera de rango.');
  return number;
}

export function calculatePayroll(gross) {
  if (!Number.isSafeInteger(gross) || gross < 1 || gross > 10_000_000_000) throw new ValidationError('Salario fuera de rango.');
  const social = Math.round(gross * 1075 / 10_000);
  const rate10 = Math.max(0, Math.min(gross, 100_000_000) - 80_000_000);
  const rate15 = Math.max(0, Math.min(gross, 150_000_000) - 100_000_000);
  const rate20 = Math.max(0, gross - 150_000_000);
  const income = Math.round((rate10 * 10 + rate15 * 15 + rate20 * 20) / 100);
  const net = gross - social - income;
  return { grossCents: gross, socialCents: social, incomeCents: income, netCents: net,
    quarterlyCents: net * 3, semiannualCents: net * 6, annualCents: net * 12 };
}

export class Person {
  constructor(data) {
    this.firstName = requireText(data.firstName, 'Nombre', 80);
    this.lastName = requireText(data.lastName, 'Primer apellido', 80);
    this.secondLastName = requireText(data.secondLastName ?? '', 'Segundo apellido', 80, false);
    this.document = requireText(data.document, 'Identificación', 25).toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{1,24}$/.test(this.document)) throw new ValidationError('Identificación: use números, letras o guiones.');
    this.age = integer(data.age, 'Edad', 18, 100);
  }
  get fullName() { return [this.firstName, this.lastName, this.secondLastName].filter(Boolean).join(' '); }
}

export class Employee extends Person {
  constructor(data, type) {
    super(data);
    this.type = type;
    this.payroll = calculatePayroll(grossCents(data.grossSalary));
  }
  toRecord(id, createdAt = new Date().toISOString()) {
    return { id, type: this.type, firstName: this.firstName, lastName: this.lastName,
      secondLastName: this.secondLastName, fullName: this.fullName, document: this.document,
      age: this.age, ...this.payroll, createdAt };
  }
}
export class FullTimeEmployee extends Employee { constructor(data) { super(data, 'full-time'); } }
export class PartTimeEmployee extends Employee { constructor(data) { super(data, 'part-time'); } }

export function createEmployee(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new ValidationError('Envíe los datos del empleado.');
  if (data.type === 'full-time') return new FullTimeEmployee(data);
  if (data.type === 'part-time') return new PartTimeEmployee(data);
  throw new ValidationError('Seleccione un tipo de jornada válido.');
}

const fold = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export function filterEmployees(rows, { q = '', type = '', range = '' } = {}) {
  if (type && !EMPLOYMENT_TYPES.includes(type)) throw new ValidationError('Tipo de empleado inválido.');
  const ranges = { 'under-800000': [0, 80_000_000], '800000-1000000': [80_000_001, 100_000_000],
    '1000000-1500000': [100_000_001, 150_000_000], 'over-1500000': [150_000_001, Infinity] };
  if (range && !Object.hasOwn(ranges, range)) throw new ValidationError('Rango salarial inválido.');
  const query = fold(q.trim());
  return rows.filter(row => {
    if (type && row.type !== type) return false;
    if (range && (row.grossCents < ranges[range][0] || row.grossCents > ranges[range][1])) return false;
    return !query || fold(row.fullName).includes(query) || fold(row.document).includes(query)
      || String(row.id) === query || String(row.age) === query;
  });
}
export function summarize(rows) {
  return rows.reduce((totals, row) => {
    totals.count++;
    totals[row.type === 'full-time' ? 'fullTime' : 'partTime']++;
    for (const key of ['grossCents','netCents','socialCents','incomeCents','quarterlyCents','semiannualCents','annualCents']) {
      totals[key] += row[key];
    }
    return totals;
  }, { count: 0, fullTime: 0, partTime: 0, grossCents: 0, netCents: 0, socialCents: 0,
    incomeCents: 0, quarterlyCents: 0, semiannualCents: 0, annualCents: 0 });
}
