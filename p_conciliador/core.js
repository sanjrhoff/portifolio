'use strict';

const conciliacao = (() => {
  const STORE = 'CENTRO';
  const MAX_ROWS = 500;
  const MAX_BYTES = 256 * 1024;
  const CATALOG_FIELDS = ['loja', 'codigo', 'barras', 'referencia', 'produto'];

  const example = {
    catalog: [
      'LOJA;CODIGO;BARRAS;REFERENCIA;PRODUTO',
      'CENTRO;4101;7890000100001;CAD-AZ;Caderno A5 azul',
      'CENTRO;4120;7890000100002;CAN-PT;Caneta gel preta',
      'CENTRO;4121;7890000100015;ORG-AZ;Organizador azul',
      'CENTRO;4122;7890000100015;ORG-CZ;Organizador cinza',
      'CENTRO;4130;7890000100030;PAS-VD;Pasta verde',
      'CENTRO;4137;7890000100037;KIT-AM;Kit de marcadores âmbar',
      'NORTE;5270;7890000200053;KIT-AM;Kit de marcadores âmbar',
    ].join('\r\n') + '\r\n',
    count: [
      '7890000100001;12',
      '004120;7',
      '7890000100015;4',
      '7890000200053;3',
      'SEM-ETIQUETA;2',
    ].join('\r\n') + '\r\n',
  };

  function key(value) {
    return value.trim().toUpperCase().replace(/^0+(?=\d+$)/, '');
  }

  function decodeFile(bytes) {
    if (bytes.byteLength > MAX_BYTES) throw new Error('Escolha um arquivo de até 256 KB.');
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      return new TextDecoder('windows-1252').decode(bytes);
    }
  }

  function fileLines(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/)
      .map((line, index) => ({ number: index + 1, fields: line.split(';').map(value => value.trim()) }))
      .filter(({ fields }) => fields.length !== 1 || fields[0] !== '');
    if (!lines.length) throw new Error('O arquivo está vazio.');
    return lines;
  }

  function checkRowCount(rows) {
    if (rows.length < 1 || rows.length > MAX_ROWS) {
      throw new Error('O arquivo deve ter de 1 a 500 linhas de dados.');
    }
  }

  function parseCatalog(text) {
    const [header, ...rows] = fileLines(text);
    if (header.fields.length !== CATALOG_FIELDS.length ||
        !CATALOG_FIELDS.every((field, index) => field === header.fields[index].toLowerCase())) {
      throw new Error('Use o cabeçalho LOJA;CODIGO;BARRAS;REFERENCIA;PRODUTO.');
    }
    checkRowCount(rows);

    const identifiers = new Set();
    const items = rows.map(({ number, fields }) => {
      const [store, code, barcode, reference, name] = fields;
      if (fields.length !== 5 || !/^[a-z\d-]{1,20}$/i.test(store) || !/^\d{1,8}$/.test(code) ||
          !/^\d{0,24}$/.test(barcode) || reference.length > 60 || !name || name.length > 120) {
        throw new Error('Linha ' + number + ' do catálogo inválida. Revise a filial, os códigos e o nome.');
      }
      const id = store.toUpperCase() + '/' + key(code);
      if (identifiers.has(id)) throw new Error('Linha ' + number + ': o código interno já aparece nessa filial.');
      identifiers.add(id);
      return { id, store: store.toUpperCase(), code, barcode, reference, name };
    });
    if (!items.some(item => item.store === STORE)) {
      throw new Error('Inclua pelo menos um produto da filial CENTRO no catálogo.');
    }
    return items;
  }

  function parseCount(text) {
    const rows = fileLines(text);
    if (rows[0].fields.join(';').toUpperCase() === 'CODIGO;QUANTIDADE') rows.shift();
    checkRowCount(rows);
    return rows.map(({ number, fields }) => {
      const [scanned, quantity] = fields;
      if (fields.length !== 2 || !scanned || scanned.length > 70 ||
          !/^\d{1,9}(?:[.,]\d{1,6})?$/.test(quantity)) {
        throw new Error('Linha ' + number + ' da contagem inválida. Use CODIGO;QUANTIDADE.');
      }
      return { number, scanned, quantity };
    });
  }

  function sameProducts(items) {
    return [...new Map(items.map(item => [item.id, item])).values()];
  }

  function result(status, reason, options = [], product = null) {
    return { status, reason, options, product };
  }

  function reconcileLine(line, products) {
    const scanned = key(line.scanned);
    const internal = products.filter(product => key(product.code) === scanned);
    const barcode = products.filter(product => product.barcode && key(product.barcode) === scanned);
    const reference = products.filter(product => product.reference && key(product.reference) === scanned);
    const local = items => items.filter(product => product.store === STORE);
    const elsewhere = items => items.filter(product => product.store !== STORE);
    const localCode = local(internal);
    if (localCode.length) {
      const [product] = localCode;
      const conflicts = elsewhere(internal).filter(other =>
        !product.reference || key(other.reference) !== key(product.reference));
      if (conflicts.length) {
        return result('ambiguous', 'O mesmo código interno identifica referências diferentes entre filiais.', [product, ...conflicts]);
      }
      return result('auto', 'Código interno encontrado na filial Centro.', [product], product);
    }

    const methods = [
      [barcode, 'Código de barras encontrado na filial Centro.', 'O código de barras está ligado a mais de um produto no Centro.'],
      [reference, 'Referência única encontrada na filial Centro.', 'A referência está ligada a mais de um produto no Centro.'],
    ];
    for (const [items, matchReason, ambiguityReason] of methods) {
      const eligible = local(items);
      if (eligible.length > 1) return result('ambiguous', ambiguityReason, eligible);
      if (eligible.length === 1) {
        const [product] = eligible;
        if (items === reference) {
          const conflicts = sameProducts(elsewhere([...internal, ...barcode])).filter(other =>
            key(other.reference) !== key(product.reference));
          if (conflicts.length) {
            return result('ambiguous', 'A referência local coincide com o código de outro produto em outra filial.', [product, ...conflicts]);
          }
        }
        return result('auto', matchReason, eligible, product);
      }
    }

    const matches = sameProducts(elsewhere([...internal, ...barcode, ...reference]));
    if (matches.length) return result('elsewhere', 'O código aparece em outra filial. Identifique o produto para localizar o código da filial Centro.', matches);
    return result('missing', 'O código não aparece no catálogo importado.');
  }

  function createBatch(catalogText, countText) {
    const products = parseCatalog(catalogText);
    const lines = parseCount(countText).map(line => ({
      ...line, original: reconcileLine(line, products), identification: null, decision: null,
    }));
    return { products, lines };
  }

  function statusOf(line) {
    return line.decision?.status ?? (line.identification ? 'identified' : line.original.status);
  }

  function productOf(line) {
    return line.decision?.product ?? line.original.product;
  }

  function isPending(line) {
    return ['ambiguous', 'elsewhere', 'missing', 'identified'].includes(statusOf(line));
  }

  function requiresIdentification(line) {
    return !line.identification && line.original.options.length > 0 &&
      line.original.options.every(product => product.store !== STORE);
  }

  function identify(line, id) {
    const candidate = line.original.options.find(product => product.id === id && product.store !== STORE);
    if (!isPending(line) || line.identification || !candidate) {
      throw new Error('Escolha um dos produtos encontrados em outra filial.');
    }
    return { ...line, identification: candidate };
  }

  function localEquivalents(products, identified) {
    if (!identified.reference) return [];
    const reference = key(identified.reference);
    const name = identified.name.toUpperCase().replace(/\s+/g, ' ');
    return products.filter(product => product.store === STORE && key(product.reference) === reference &&
      product.name.toUpperCase().replace(/\s+/g, ' ') === name);
  }

  function confirm(line, product) {
    if (!isPending(line) || product?.store !== STORE) {
      throw new Error('Selecione um produto da filial Centro para resolver esta pendência.');
    }
    if (requiresIdentification(line)) {
      throw new Error('Identifique o produto de outra filial antes de confirmar o código do Centro.');
    }
    return { ...line, decision: { status: 'manual', product } };
  }

  function exclude(line, reason) {
    const note = reason.trim();
    if (!isPending(line) || !note || note.length > 180) {
      throw new Error('Informe o motivo para tirar a linha do TXT, em até 180 caracteres.');
    }
    return { ...line, decision: { status: 'excluded', note } };
  }

  function undo(line) {
    return line.decision ? { ...line, decision: null } : { ...line, identification: null };
  }

  function summary(lines) {
    const pending = lines.filter(isPending).length;
    const excluded = lines.filter(line => statusOf(line) === 'excluded').length;
    return { total: lines.length, pending, excluded, ready: lines.length - pending - excluded };
  }

  function exportTxt(lines) {
    if (lines.some(isPending)) throw new Error('Resolva as pendências antes de exportar o TXT.');
    const ready = lines.filter(line => statusOf(line) !== 'excluded');
    if (!ready.length) throw new Error('O lote não tem linhas para exportar.');
    return ready.map(line => {
      const product = productOf(line);
      return product.code.padStart(8, '0') + ';' + line.quantity + '\r\n';
    }).join('');
  }

  return { STORE, MAX_BYTES, example, decodeFile, createBatch, statusOf, productOf, isPending, requiresIdentification, identify, localEquivalents, confirm, exclude, undo, summary, exportTxt };
})();

if (typeof module === 'object') module.exports = conciliacao;
