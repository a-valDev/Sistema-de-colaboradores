const $ = id => document.getElementById(id);
const money = cents => new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 }).format(cents / 100);
const typeLabel = type => type === 'full-time' ? 'Tiempo completo' : 'Tiempo parcial';
let lastRequest = 0;
let view = 'employees';

async function api(path, method = 'GET', data) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (data !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  const response = await fetch('/api/' + path, options).catch(() => { throw new Error('No se pudo conectar con el servidor local.'); });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error || 'No se pudo completar la operación.');
  return body;
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function notify(text, error = false) {
  $('notice').textContent = text;
  $('notice').dataset.kind = error ? 'error' : 'success';
  $('notice').hidden = false;
}
function clearNotice() { $('notice').hidden = true; }
function connection(online) {
  $('connection').textContent = online ? 'Servidor conectado' : 'Sin conexión';
  $('connection').dataset.status = online ? 'ok' : 'error';
}
function setView(next) {
  view = next;
  for (const section of document.querySelectorAll('.view')) section.hidden = section.id !== next + '-view';
  for (const button of document.querySelectorAll('.nav-link')) {
    const active = button.dataset.view === next;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
  }
  clearNotice();
  refresh();
}
function initials(row) {
  return (row.firstName.charAt(0) + row.lastName.charAt(0)).toUpperCase();
}
function personCell(row) {
  const td = element('td');
  const wrap = element('div', undefined, 'person-cell');
  const labels = element('div');
  labels.append(element('span',row.fullName,'person-name'), element('span','ID #' + row.id,'person-id'));
  wrap.append(element('span',initials(row),'avatar'),labels); td.append(wrap);
  return td;
}
function tagCell(row) {
  const td = element('td');
  td.append(element('span',typeLabel(row.type),'tag' + (row.type === 'part-time' ? ' part' : '')));
  return td;
}
function rowFor(employee) {
  const tr = element('tr');
  tr.append(personCell(employee),element('td',employee.document),tagCell(employee),element('td',money(employee.grossCents),'money'),element('td',money(employee.netCents),'money'));
  const actions = element('td');
  const detail = element('button','Ver detalle','table-action'); detail.type = 'button';
  detail.setAttribute('aria-label','Ver detalle de ' + employee.fullName);
  detail.addEventListener('click', () => showDetail(employee.id));
  const remove = element('button','Eliminar','table-action delete'); remove.type = 'button';
  remove.setAttribute('aria-label','Eliminar a ' + employee.fullName);
  remove.addEventListener('click', async () => {
    if (!window.confirm('¿Eliminar a ' + employee.fullName + ' (ID #' + employee.id + ')? Esta acción no se puede deshacer.')) return;
    remove.disabled = true;
    try { await api('employees/' + employee.id,'DELETE'); notify('Empleado eliminado correctamente.'); await refresh(); }
    catch (error) { notify(error.message,true); }
    finally { remove.disabled = false; }
  });
  actions.append(detail,remove); tr.append(actions); return tr;
}
function renderMetrics(summary) {
  $('total-count').textContent = summary.count;
  $('full-count').textContent = summary.fullTime;
  $('part-count').textContent = summary.partTime;
  $('net-count').textContent = money(summary.netCents);
  $('seed').hidden = summary.count !== 0;
  const values = { 'pay-gross': summary.grossCents, 'pay-deductions': summary.socialCents + summary.incomeCents,
    'pay-net':summary.netCents, 'break-net':summary.netCents, 'break-social':summary.socialCents, 'break-income':summary.incomeCents,
    'pay-quarter':summary.quarterlyCents,'pay-semester':summary.semiannualCents,'pay-year':summary.annualCents };
  for (const [id, amount] of Object.entries(values)) $(id).textContent = money(amount);
  for (const key of ['net','social','income']) $('bar-' + key).style.width = (summary.grossCents ? summary[key + 'Cents'] / summary.grossCents * 100 : 0) + '%';
}
function renderPayroll(employees) {
  $('payroll-rows').replaceChildren(...employees.map(employee => {
    const tr = element('tr'); tr.append(personCell(employee),tagCell(employee),
      ...['grossCents','socialCents','incomeCents','netCents'].map(key => element('td',money(employee[key]),'money'))); return tr;
  }));
  $('payroll-empty').hidden = employees.length > 0;
}
async function refresh() {
  const request = ++lastRequest;
  const active = view;
  try {
    const params = new URLSearchParams();
    if (active === 'employees') {
      params.set('q',$('query').value);
      params.set('type',$('type-filter').value);
      params.set('range',$('salary-filter').value);
    }
    const data = await api('employees?' + params);
    if (request !== lastRequest) return;
    connection(true);
    renderMetrics(data.summary);
    if (active === 'employees') {
      $('employee-rows').replaceChildren(...data.employees.map(rowFor));
      $('result-count').textContent = data.employees.length + ' de ' + data.summary.count + ' empleados';
      $('empty').hidden = data.employees.length > 0;
      $('empty-text').textContent = data.summary.count ? 'No hay resultados para los filtros seleccionados.' : 'Registre un empleado o cargue datos ficticios para comenzar.';
    } else if (active === 'payroll') renderPayroll(data.employees);
  } catch (error) {
    if (request === lastRequest) { connection(false); notify(error.message,true); }
  }
}
async function showDetail(id) {
  try {
    const { employee } = await api('employees/' + id);
    $('detail-title').textContent = employee.fullName;
    $('detail-subtitle').textContent = 'ID #' + employee.id + ' · ' + typeLabel(employee.type);
    const fields = [
      ['Identificación',employee.document],['Edad',employee.age + ' años'],['Salario bruto mensual',money(employee.grossCents)],
      ['Deducción social simulada',money(employee.socialCents)],['Renta simulada',money(employee.incomeCents)],
      ['Salario neto mensual',money(employee.netCents)],['Neto trimestral',money(employee.quarterlyCents)],
      ['Neto semestral',money(employee.semiannualCents)],['Neto anual',money(employee.annualCents)]
    ];
    $('detail-fields').replaceChildren(...fields.map(([label,value]) => { const div=element('div'); div.append(element('dt',label),element('dd',value)); return div; }));
    $('detail').showModal();
  } catch (error) { notify(error.message,true); }
}

for (const button of document.querySelectorAll('.nav-link')) button.addEventListener('click',() => setView(button.dataset.view));
$('filters').addEventListener('submit',event => { event.preventDefault(); refresh(); });
let timer;
$('query').addEventListener('input', () => { clearTimeout(timer); timer=setTimeout(refresh,150); });
$('type-filter').addEventListener('change',refresh);
$('salary-filter').addEventListener('change',refresh);
$('clear-filters').addEventListener('click',() => { $('filters').reset(); refresh(); });
$('new-employee').addEventListener('click',() => {
  $('employee-form').reset(); $('form-error').hidden=true; $('editor').showModal();
});
for (const id of ['close-editor','cancel-editor']) $(id).addEventListener('click',() => $('editor').close());
for (const id of ['close-detail','done-detail']) $(id).addEventListener('click',() => $('detail').close());
$('employee-form').addEventListener('submit',async event => {
  event.preventDefault();
  $('save-employee').disabled=true;
  $('form-error').hidden=true;
  try {
    const data={firstName:$('first-name').value,lastName:$('last-name').value,secondLastName:$('second-last-name').value,
      document:$('document').value,age:$('age').value,type:$('employment').value,grossSalary:$('gross').value};
    const response=await api('employees','POST',data);
    $('editor').close(); $('filters').reset(); notify('Empleado registrado con ID #' + response.employee.id + '.'); await refresh();
  } catch(error) { $('form-error').textContent=error.message; $('form-error').hidden=false; }
  finally { $('save-employee').disabled=false; }
});
$('seed').addEventListener('click',async () => {
  $('seed').disabled=true;
  try { await api('demo','POST',{}); notify('Se cargaron cinco empleados ficticios.'); await refresh(); }
  catch(error) { notify(error.message,true); }
  finally { $('seed').disabled=false; }
});
refresh();
