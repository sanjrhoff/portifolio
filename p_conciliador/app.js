'use strict';

const {
  STORE, MAX_BYTES, example, decodeFile, createBatch, statusOf, productOf,
  isPending, requiresIdentification, identify, localEquivalents, requestRegistration,
  completeRegistration, cancelRegistration, confirm: confirmLine, exclude, undo, summary, exportTxt,
} = conciliacao;

const labels = {
  auto: 'Automática',
  ambiguous: 'Ambígua',
  elsewhere: 'Outra filial',
  identified: 'Identificada',
  registration: 'Cadastro pendente',
  missing: 'Sem correspondência',
  manual: 'Confirmada',
  excluded: 'Fora do TXT',
};

const byId = (id) => document.getElementById(id);
const queue = byId('queue-list');
const rowTemplate = byId('queue-row');
const reviewTitle = byId('review-title');
const productChoice = byId('product-choice');
const decisionForm = byId('decision-form');
const excludeBox = byId('exclude-box');
const excludeForm = byId('exclude-form');
const importForm = byId('import-form');
const exportButton = byId('export');
const filters = [...document.querySelectorAll('[data-mode]')];
const audit = byId('audit-list');
const registrationList = byId('registration-list');
const registrationTemplate = byId('registration-item');
const requestButton = byId('request-registration');
const downloadRegistrations = byId('download-registrations');
const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

let batch, batchLabel, history, selection;
let filter = 'all';
let importVersion = 0;

function reportError(id, message = '') {
  const target = byId(id);
  target.textContent = message;
  target.hidden = !message;
  if (message) target.focus();
}

function inform(message) {
  byId('feedback').textContent = message;
}

async function changeAllowed() {
  if (!batch.registrations.length && !batch.lines.some(line => line.decision || line.identification)) return true;
  const dialog = byId('replace-dialog');
  dialog.returnValue = 'cancel';
  dialog.showModal();
  return new Promise(resolve => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'replace'), { once: true });
  });
}

function log(message) {
  history.push({ time: new Date(), message });
}

function loadBatch(next, label) {
  batch = next;
  batchLabel = label;
  history = [];
  filter = 'all';
  selection = batch.lines.find(isPending)?.number ?? batch.lines[0].number;
  log(label + '. ' + batch.lines.length + ' linhas lidas.');
  render();
}

function filteredLines() {
  if (filter === 'pending') return batch.lines.filter(isPending);
  if (filter === 'reviewed') return batch.lines.filter(line => !isPending(line));
  return batch.lines;
}

function renderSummary() {
  const results = summary(batch.lines);
  for (const [id, count] of Object.entries(results)) byId(id).textContent = count;

  exportButton.disabled = results.pending > 0 || results.ready === 0;
  const message = results.pending
    ? (results.pending === 1 ? 'Revise a linha pendente para liberar o TXT.' : 'Revise as ' + results.pending + ' linhas pendentes para liberar o TXT.')
    : results.ready
      ? results.ready + (results.ready === 1 ? ' linha pronta. ' : ' linhas prontas. ') + 'O histórico registra as decisões da revisão.'
      : 'Todas as linhas foram excluídas deste TXT.';
  byId('export-note').textContent = message;
}

function writeStatus(element, line) {
  const status = statusOf(line);
  element.dataset.state = status;
  element.textContent = labels[status];
}

function renderQueue() {
  const lines = filteredLines();
  if (!lines.some(line => line.number === selection)) selection = lines[0]?.number;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === filter)));

  const items = lines.map(line => {
    const item = rowTemplate.content.firstElementChild.cloneNode(true);
    const button = item.querySelector('button');
    button.dataset.line = String(line.number);
    if (line.number === selection) button.setAttribute('aria-current', 'true');
    item.querySelector('strong').textContent = line.scanned;
    item.querySelector('small').textContent = 'Linha ' + line.number + ' · Qtd. ' + line.quantity;
    writeStatus(item.querySelector('.line-status'), line);
    return item;
  });
  const scrollTop = queue.scrollTop;
  queue.replaceChildren(...items);
  queue.scrollTop = scrollTop;
  const empty = byId('empty-queue');
  empty.hidden = items.length > 0;
  empty.textContent = filter === 'pending' ? 'Nenhuma pendência neste lote.' : 'Nenhuma linha revisada neste lote.';
}

function storeName(store) {
  return ({ CENTRO: 'Centro', NORTE: 'Norte' })[store] ?? store;
}

function renderProducts(products, canIdentify = false) {
  const list = byId('candidate-list');
  byId('candidate-panel').hidden = !products.length;
  list.replaceChildren(...products.map(product => {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    const codes = document.createElement('small');
    name.textContent = product.name;
    codes.textContent = [storeName(product.store), 'Cód. ' + product.code, product.reference].filter(Boolean).join(' · ');
    const description = document.createElement('div');
    description.append(name, codes);
    item.append(description);
    if (canIdentify && product.store !== STORE) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button identify-button';
      button.dataset.identify = product.id;
      button.textContent = 'Identificar produto';
      button.setAttribute('aria-label', 'Identificar ' + product.name + ' da filial ' + storeName(product.store));
      item.append(button);
    }
    return item;
  }));
}

function renderChoices(line, preferred) {
  const preferredIds = new Set(preferred.map(product => product.id));
  const alternatives = batch.products.filter(product => product.store === STORE && !preferredIds.has(product.id));
  const placeholder = new Option('Selecione um produto', '', true, true);
  placeholder.disabled = true;
  productChoice.replaceChildren(placeholder);

  const groups = [['Correspondências no Centro', preferred]];
  if (!line.identification) groups.push(['Outros produtos do catálogo Centro', alternatives]);
  for (const [label, options] of groups) {
    if (!options.length) continue;
    const group = document.createElement('optgroup');
    group.label = label;
    options.forEach(product => group.append(new Option(product.code + ' · ' + product.name, product.id)));
    productChoice.append(group);
  }
  if (line.identification && preferred.length === 1) {
    productChoice.value = preferred[0].id;
  }
}

function selectedLine() {
  return batch.lines.find(line => line.number === selection);
}

function renderReview() {
  const line = selectedLine();
  const pending = line && isPending(line);
  const preferred = line?.identification
    ? localEquivalents(batch.products, line.identification)
    : line?.original.options.filter(product => product.store === STORE) ?? [];
  const waitingForIdentification = pending && requiresIdentification(line);
  const awaitingRegistration = Boolean(pending && line.registrationId);
  const needsRegistration = Boolean(pending && line.identification && !preferred.length && !awaitingRegistration);
  decisionForm.hidden = !pending || waitingForIdentification || awaitingRegistration || needsRegistration;
  requestButton.hidden = !needsRegistration;
  byId('registration-link').hidden = !awaitingRegistration;
  if (needsRegistration) {
    const requested = batch.registrations.some(item => item.source.id === line.identification.id);
    requestButton.textContent = requested ? 'Vincular ao cadastro pendente' : 'Adicionar ao catálogo do Centro';
  }
  excludeBox.hidden = !pending || awaitingRegistration;
  excludeBox.open = false;
  excludeForm.reset();
  reportError('decision-error');
  byId('undo').hidden = !line?.decision && !line?.identification;
  byId('undo').textContent = awaitingRegistration ? 'Desfazer inclusão'
    : line?.decision ? 'Desfazer decisão' : 'Desfazer identificação';
  byId('line-status').hidden = !line;
  reviewTitle.textContent = line ? 'Linha ' + line.number : 'Selecione uma linha';
  byId('line-meta').textContent = line ? line.scanned + ' · Quantidade ' + line.quantity : '';
  if (!line) {
    byId('line-reason').textContent = 'Altere o filtro para ver outras linhas do lote.';
    renderProducts([]);
    return;
  }
  writeStatus(byId('line-status'), line);
  const product = productOf(line);
  let reason = line.original.reason;
  if (line.decision?.status === 'excluded') reason = 'Motivo da exclusão: ' + line.decision.note;
  if (line.decision?.status === 'manual') reason = 'Código local confirmado na revisão.';
  if (awaitingRegistration) {
    reason = 'Informe o código atribuído no Centro no painel de cadastros para liberar esta linha.';
  } else if (pending && line.identification) {
    reason = needsRegistration
      ? 'O produto está na filial ' + storeName(line.identification.store) + ' e precisa de cadastro no Centro.'
      : 'Confira o código do produto no catálogo do Centro.';
  }
  byId('line-reason').textContent = reason;
  const candidates = pending
    ? (line.identification ? [line.identification] : line.original.options)
    : (product ? [product] : []);
  byId('candidate-title').textContent = pending && line.identification ? 'Produto identificado' : 'Produtos encontrados';
  renderProducts(candidates, pending && !line.identification);
  if (!decisionForm.hidden) renderChoices(line, preferred);
}

function registrationInputId(sourceId) {
  return 'registration-code-' + sourceId.replace('/', '-');
}

function renderRegistrations() {
  byId('registration-empty').hidden = batch.registrations.length > 0;
  const hasPending = batch.registrations.some(item => !item.product);
  byId('registration-instructions').hidden = !hasPending;
  downloadRegistrations.hidden = !hasPending;
  registrationList.replaceChildren(...batch.registrations.map(({ source, product }) => {
    const item = registrationTemplate.content.firstElementChild.cloneNode(true);
    item.querySelector('h4').textContent = source.name;
    const badge = item.querySelector('.line-status');
    badge.dataset.state = product ? 'manual' : 'registration';
    badge.textContent = product ? 'Cadastrado' : 'Pendente';
    const data = {
      store: storeName(source.store), code: source.code,
      reference: source.reference || 'Sem referência', barcode: source.barcode || 'Sem código de barras',
    };
    for (const [field, value] of Object.entries(data)) item.querySelector('[data-field="' + field + '"]').textContent = value;
    const linked = batch.lines.filter(line => line.registrationId === source.id).map(line => line.number);
    item.querySelector('.registration-lines').textContent = linked.length
      ? (linked.length === 1 ? 'Linha ' : 'Linhas ') + linked.join(', ')
      : '';

    const form = item.querySelector('form');
    if (product) {
      form.remove();
      const local = item.querySelector('[data-field="local"]');
      item.querySelector('[data-registration-code]').hidden = false;
      local.hidden = false;
      local.textContent = product.code;
    } else {
      const input = form.elements.code;
      input.id = registrationInputId(source.id);
      form.querySelector('label').htmlFor = input.id;
      form.dataset.registration = source.id;
    }
    return item;
  }));
}

function renderAudit() {
  audit.replaceChildren(...history.slice().reverse().map(entry => {
    const item = document.createElement('li');
    const time = document.createElement('span');
    time.textContent = timeFormat.format(entry.time);
    item.append(time, entry.message);
    return item;
  }));
  byId('audit-count').textContent = '(' + history.length + ')';
}

function render() {
  byId('batch-label').textContent = 'Filial Centro · ' + batchLabel;
  renderSummary();
  renderQueue();
  renderReview();
  renderRegistrations();
  renderAudit();
}

function applyBatch(next, message, focusId = 'review-title') {
  batch = next;
  log(message);
  render();
  inform(message);
  byId(focusId)?.focus();
}

function apply(line, revised, message) {
  applyBatch({ ...batch, lines: batch.lines.map(item => item === line ? revised : item) }, message);
}

function download(name, contents) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

queue.addEventListener('click', event => {
  const button = event.target.closest('[data-line]');
  if (!button) return;
  selection = Number(button.dataset.line);
  renderQueue();
  renderReview();
  inform('');
  reviewTitle.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 820px)').matches) reviewTitle.scrollIntoView({ block: 'start' });
});

for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.mode;
    renderQueue();
    renderReview();
    inform('');
  });
}

byId('candidate-list').addEventListener('click', event => {
  const button = event.target.closest('[data-identify]');
  const line = selectedLine();
  if (!button || !line) return;
  try {
    const revised = identify(line, button.dataset.identify);
    const product = revised.identification;
    apply(line, revised, 'Linha ' + line.number + ': identificado ' + product.name + ' na filial ' +
      storeName(product.store) + ' (código ' + product.code + ').');
  } catch (error) {
    reportError('decision-error', error.message);
  }
});

requestButton.addEventListener('click', () => {
  const line = selectedLine();
  if (!line?.identification) return;
  try {
    const next = requestRegistration(batch, line.number);
    const { name } = line.identification;
    applyBatch(next, 'Linha ' + line.number + ' vinculada ao cadastro de ' + name + ' no Centro.', 'cadastros');
  } catch (error) {
    reportError('decision-error', error.message);
  }
});

registrationList.addEventListener('input', event => {
  const form = event.target.closest('form[data-registration]');
  if (!form) return;
  event.target.removeAttribute('aria-invalid');
  event.target.removeAttribute('aria-describedby');
  form.querySelector('.form-error').hidden = true;
});

registrationList.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const sourceId = form.dataset.registration;
  const input = form.elements.code;
  const message = form.querySelector('.form-error');
  try {
    const next = completeRegistration(batch, sourceId, input.value);
    const { product } = next.registrations.find(item => item.source.id === sourceId);
    applyBatch(next, product.name + ' cadastrado no Centro com o código ' + product.code + '.', 'cadastros');
  } catch (error) {
    message.id = input.id + '-error';
    message.textContent = error.message;
    message.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', message.id);
    input.focus();
  }
});

downloadRegistrations.addEventListener('click', () => {
  const pending = batch.registrations.filter(item => !item.product);
  const rows = pending.map(({ source }) => [
    source.name,
    'Origem: ' + storeName(source.store),
    'Código na origem: ' + source.code,
    'Referência: ' + (source.reference || 'Sem referência'),
    'Código de barras: ' + (source.barcode || 'Sem código de barras'),
  ].join('\r\n'));
  download('cadastros-pendentes-centro.txt', ['Cadastros pendentes da filial Centro', ...rows].join('\r\n\r\n') + '\r\n');
});

decisionForm.addEventListener('submit', event => {
  event.preventDefault();
  const line = selectedLine();
  if (!line) return;
  const product = batch.products.find(item => item.id === productChoice.value);
  try {
    const revised = confirmLine(line, product);
    apply(line, revised, 'Linha ' + line.number + ': confirmado o código local ' + product.code + '.');
  } catch (error) {
    reportError('decision-error', error.message);
  }
});

excludeForm.addEventListener('submit', event => {
  event.preventDefault();
  const line = selectedLine();
  if (!line) return;
  try {
    const revised = exclude(line, byId('exclusion-note').value);
    apply(line, revised, 'Linha ' + line.number + ' fora do TXT. Motivo: ' + revised.decision.note);
  } catch (error) {
    reportError('decision-error', error.message);
  }
});

byId('undo').addEventListener('click', () => {
  const line = selectedLine();
  if (!line?.decision && !line?.identification) return;
  if (filter === 'reviewed') filter = 'all';
  if (statusOf(line) === 'registration') {
    applyBatch(cancelRegistration(batch, line.number), 'Inclusão da linha ' + line.number + ' desfeita.');
    return;
  }
  const action = line.decision ? 'Decisão' : 'Identificação';
  apply(line, undo(line), action + ' da linha ' + line.number + ' desfeita.');
});

exportButton.addEventListener('click', () => {
  if (exportButton.disabled) return;
  download('contagem-centro-conciliada.txt', exportTxt(batch.lines));
  log('TXT baixado com ' + summary(batch.lines).ready + ' linhas.');
  renderAudit();
  inform('O TXT foi gerado com os códigos da filial Centro.');
});

importForm.addEventListener('submit', async event => {
  event.preventDefault();
  const catalog = byId('catalog-file').files[0];
  const count = byId('count-file').files[0];
  if (!catalog || !count) return;
  if (catalog.size > MAX_BYTES || count.size > MAX_BYTES) {
    reportError('import-error', 'Escolha arquivos de até 256 KB cada.');
    return;
  }
  const version = ++importVersion;
  const submit = importForm.querySelector('[type="submit"]');
  submit.disabled = true;
  reportError('import-error');
  try {
    const [catalogBytes, countBytes] = await Promise.all([catalog.arrayBuffer(), count.arrayBuffer()]);
    if (version !== importVersion) return;
    const next = createBatch(decodeFile(catalogBytes), decodeFile(countBytes));
    if (!(await changeAllowed()) || version !== importVersion) return;
    loadBatch(next, catalog.name + ' + ' + count.name);
    byId('import-box').open = false;
    byId('mesa').focus();
    inform('Arquivos importados. Confira as pendências do novo lote.');
  } catch (error) {
    if (version === importVersion) reportError('import-error', error.message);
  } finally {
    if (version === importVersion) submit.disabled = false;
  }
});

byId('load-example').addEventListener('click', async () => {
  if (!(await changeAllowed())) return;
  importVersion++;
  importForm.reset();
  importForm.querySelector('[type="submit"]').disabled = false;
  reportError('import-error');
  loadBatch(createBatch(example.catalog, example.count), 'Exemplo fictício');
  inform('Lote de exemplo carregado.');
});

byId('sample-catalog').addEventListener('click', () => download('catalogo-exemplo.txt', example.catalog));
byId('sample-count').addEventListener('click', () => download('contagem-exemplo.txt', example.count));

loadBatch(createBatch(example.catalog, example.count), 'Exemplo fictício');
