'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const engine = require('./core.js');

const base = engine.example.catalog;
const sample = () => engine.createBatch(base, engine.example.count);

test('o lote de exemplo exercita quatro resultados de conciliação', () => {
  const { lines } = sample();
  assert.deepEqual(lines.map(engine.statusOf), ['auto', 'auto', 'ambiguous', 'elsewhere', 'missing']);
  assert.deepEqual(engine.summary(lines), { total: 5, pending: 3, excluded: 0, ready: 2 });
  assert.deepEqual(lines[2].original.options.map(product => product.code), ['4121', '4122']);
  assert.equal(lines[3].original.options[0].store, 'NORTE');
});

test('a prioridade é código interno, barras e referência na filial de destino', () => {
  const extra = 'CENTRO;4200;7890000000400;000085;Pasta\n';
  const { lines } = engine.createBatch(base + extra, '004120;2\r\n7890000100001;3\r\n000085;4');
  assert.deepEqual(lines.map(line => engine.productOf(line)?.code), ['4120', '4101', '4200']);
});

test('o conflito entre filiais fica pendente', () => {
  const extra = 'NORTE;4120;7890000200000;CAN-AT;Caneta de outra linha\n';
  const { lines } = engine.createBatch(base + extra, '004120;2');
  assert.equal(engine.statusOf(lines[0]), 'ambiguous');
  assert.deepEqual(lines[0].original.options.map(product => product.store), ['CENTRO', 'NORTE']);
});

test('uma referência local que também identifica um código de outra filial exige revisão', () => {
  const extra = 'CENTRO;4200;7890000000400;005270;Pasta\n';
  const { lines } = engine.createBatch(base + extra, '5270;2');
  assert.equal(engine.statusOf(lines[0]), 'ambiguous');
});

test('apenas uma escolha local resolve uma pendência e desfazer restaura o resultado original', () => {
  const { lines } = sample();
  assert.throws(() => engine.confirm(lines[3], lines[3].original.options[0]), /filial Centro/);
  const confirmed = engine.confirm(lines[2], lines[2].original.options[1]);
  assert.equal(engine.statusOf(confirmed), 'manual');
  assert.equal(engine.productOf(confirmed).code, '4122');
  assert.deepEqual(engine.undo(confirmed), lines[2]);
  assert.equal(engine.statusOf(lines[2]), 'ambiguous');
});

test('um produto só passa a ter código local depois de solicitar e confirmar seu cadastro', () => {
  const lot = engine.createBatch(base, '7890000200053;3');
  const [line] = lot.lines;
  const unrelated = lot.products[0];
  assert.equal(engine.requiresIdentification(line), true);
  assert.throws(() => engine.confirm(line, unrelated), /Identifique o produto/);
  assert.throws(() => engine.identify(line, unrelated.id), /encontrados em outra filial/);
  assert.throws(() => engine.requestRegistration(lot, 1), /Escolha o produto/);

  const identified = engine.identify(line, 'NORTE/5270');
  const review = { ...lot, lines: [identified] };
  assert.equal(engine.statusOf(identified), 'identified');
  assert.deepEqual(review.registrations, []);
  assert.deepEqual(engine.localEquivalents(review.products, identified.identification), []);
  assert.throws(() => engine.confirm(identified, unrelated), /corresponda/);
  assert.throws(() => engine.exportTxt([identified]), /pendências/);
  assert.deepEqual(engine.undo(identified), line);

  const requested = engine.requestRegistration(review, 1);
  assert.equal(engine.statusOf(requested.lines[0]), 'registration');
  assert.deepEqual(requested.registrations, [{ source: identified.identification, product: null }]);
  assert.equal(requested.products, lot.products);
  assert.throws(() => engine.exportTxt(requested.lines), /pendências/);
  assert.throws(() => engine.completeRegistration(requested, 'NORTE/5270', '46x0'), /1 a 8 dígitos/);
  assert.throws(() => engine.completeRegistration(requested, 'NORTE/5270', '00004101'), /já está em uso/);
  assert.equal(requested.registrations[0].product, null);

  const completed = engine.completeRegistration(requested, 'NORTE/5270', '4600');
  const local = completed.products.at(-1);
  assert.equal(local.store, 'CENTRO');
  assert.equal(local.code, '4600');
  assert.equal(local.barcode, '7890000200053');
  assert.equal(local.reference, 'KIT-AM');
  assert.equal(completed.registrations[0].product, local);
  assert.equal(engine.statusOf(completed.lines[0]), 'manual');
  assert.equal(engine.exportTxt(completed.lines), '00004600;3\r\n');
  assert.deepEqual(engine.undo(completed.lines[0]), identified);
  assert.deepEqual(engine.localEquivalents(completed.products, identified.identification), [local]);
});

test('leituras repetidas compartilham o cadastro e desfazer a última inclusão limpa a fila', () => {
  const lot = engine.createBatch(base, '7890000200053;3\n5270;2');
  const review = { ...lot, lines: lot.lines.map(line => engine.identify(line, 'NORTE/5270')) };
  const requested = engine.requestRegistration(engine.requestRegistration(review, 1), 2);
  assert.equal(requested.registrations.length, 1);
  assert.deepEqual(requested.lines.map(engine.statusOf), ['registration', 'registration']);
  const partiallyCancelled = engine.cancelRegistration(requested, 1);
  assert.equal(partiallyCancelled.registrations.length, 1);
  assert.deepEqual(engine.cancelRegistration(partiallyCancelled, 2), review);

  const completed = engine.completeRegistration(requested, 'NORTE/5270', '4599');
  assert.equal(engine.exportTxt(completed.lines), '00004599;3\r\n00004599;2\r\n');
});

test('um equivalente no catálogo importado pode ser confirmado sem criar novo cadastro', () => {
  const catalog = base + 'CENTRO;4137;7890000100037;KIT-AM;Kit de marcadores âmbar\n';
  const lot = engine.createBatch(catalog, '7890000200053;3');
  const identified = engine.identify(lot.lines[0], 'NORTE/5270');
  const [target] = engine.localEquivalents(lot.products, identified.identification);
  assert.equal(target.code, '4137');
  assert.throws(() => engine.requestRegistration({ ...lot, lines: [identified] }, 1), /já tem código/);
  assert.equal(engine.exportTxt([engine.confirm(identified, target)]), '00004137;3\r\n');
  const excluded = engine.exclude(identified, 'Cadastro será conferido depois');
  assert.equal(engine.statusOf(excluded), 'excluded');
  assert.deepEqual(engine.undo(excluded), identified);
});

test('a exportação completa bloqueia pendências e omite apenas exclusões justificadas', () => {
  const { lines } = sample();
  assert.throws(() => engine.exportTxt(lines), /pendências/);
  assert.throws(() => engine.exclude(lines[3], '   '), /motivo/);
  const reviewed = [
    ...lines.slice(0, 2),
    engine.confirm(lines[2], lines[2].original.options[0]),
    engine.exclude(lines[3], 'Item de outra filial'),
    engine.exclude(lines[4], 'Leitura de teste'),
  ];
  assert.equal(engine.exportTxt(reviewed), '00004101;12\r\n00004120;7\r\n00004121;4\r\n');
  assert.deepEqual(engine.undo(reviewed[4]), lines[4]);
  assert.throws(() => engine.exportTxt(reviewed.slice(3)), /não tem linhas/);
});

test('a exportação preserva ordem, repetição e quantidades decimais', () => {
  const { lines } = engine.createBatch(base, '\uFEFFCODIGO;QUANTIDADE\r\n004120;2,50\r\n004120;3.75\r\n');
  assert.equal(engine.exportTxt(lines), '00004120;2,50\r\n00004120;3.75\r\n');
});

test('a importação recusa arquivos malformados com indicação da linha', () => {
  assert.throws(() => engine.createBatch(base, '4120;2\r\n4101;3x'), /Linha 2/);
  assert.throws(() => engine.createBatch(base, '4120;-3'), /Linha 1/);
  assert.throws(() => engine.createBatch(base, '4120;3;4'), /Linha 1/);
  assert.throws(() => engine.createBatch('produto;codigo\nCaneta;4101', '4101;3'), /cabeçalho/);
  assert.throws(() => engine.createBatch(base + 'CENTRO;004101;;OUTRA;Equívoco\n', '4101;3'), /já aparece/);
  assert.throws(() => engine.createBatch(base, '4101;1\n'.repeat(501)), /500/);
});

test('os arquivos de entrada aceitam UTF-8 e Windows-1252', () => {
  assert.equal(engine.decodeFile(new Uint8Array([0x61, 0xe7, 0xe3, 0x6f])), 'ação');
  assert.equal(engine.decodeFile(new TextEncoder().encode('ação')), 'ação');
  assert.throws(() => engine.decodeFile(new Uint8Array(262145)), /256 KB/);
});
