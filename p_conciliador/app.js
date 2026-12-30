'use strict';

const {
  STORE, MAX_BYTES, example, decodeFile, createBatch, statusOf, productOf,
  isPending, confirm: confirmLine, exclude, undo, summary, exportTxt,
} = conciliacao;

const labels = {
  auto: 'Automática',
  ambiguous: 'Ambígua',
  elsewhere: 'Outra filial',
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
  if (!batch?.lines.some(line => line.decision)) return true;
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

function renderProducts(products) {
  const list = byId('candidate-list');
  byId('candidate-panel').hidden = !products.length;
  list.replaceChildren(...products.map(product => {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    const codes = document.createElement('small');
    name.textContent = product.name;
    codes.textContent = [storeName(product.store), 'Cód. ' + product.code, product.reference].filter(Boolean).join(' · ');
    item.append(name, codes);
    return item;
  }));
}

function renderChoices(line) {
  const preferred = line.original.options.filter(product => product.store === STORE);
  const preferredIds = new Set(preferred.map(product => product.id));
  const alternatives = batch.products.filter(product => product.store === STORE && !preferredIds.has(product.id));
  const placeholder = new Option('Selecione um produto', '', true, true);
  placeholder.disabled = true;
  productChoice.replaceChildren(placeholder);

  for (const [label, options] of [['Correspondências no Centro', preferred], ['Outros produtos do catálogo Centro', alternatives]]) {
    if (!options.length) continue;
    const group = document.createElement('optgroup');
    group.label = label;
    options.forEach(product => group.append(new Option(product.code + ' · ' + product.name, product.id)));
    productChoice.append(group);
  }
}

function selectedLine() {
  return batch.lines.find(line => line.number === selection);
}

function renderReview() {
  const line = selectedLine();
  const pending = line && isPending(line);
  decisionForm.hidden = !pending;
  excludeBox.hidden = !pending;
  excludeBox.open = false;
  excludeForm.reset();
  reportError('decision-error');
  byId('undo').hidden = !line?.decision;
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
  byId('line-reason').textContent = line.decision?.status === 'excluded'
    ? 'Motivo da exclusão: ' + line.decision.note
    : line.decision?.status === 'manual'
      ? 'Código local confirmado na revisão.'
      : line.original.reason;
  renderProducts(pending ? line.original.options : product ? [product] : []);
  if (pending) renderChoices(line);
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
  renderAudit();
}

function apply(line, revised, message) {
  batch.lines = batch.lines.map(item => item === line ? revised : item);
  log(message);
  render();
  reviewTitle.focus();
  inform(message);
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
  if (!line?.decision) return;
  if (filter === 'reviewed') filter = 'all';
  apply(line, undo(line), 'Decisão da linha ' + line.number + ' desfeita.');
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
