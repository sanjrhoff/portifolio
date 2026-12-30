# Conciliador de Contagem

[Abrir o estudo de caso e testar a demo](index.html)

A contagem física pode trazer códigos iguais com significados diferentes entre filiais. O sistema de origem, em Python, Flask e SQLite, importa catálogos e contagens, concilia o que está claro, registra decisões humanas e gera arquivos para conferência e exportação.

A demo implementa parte desse fluxo em HTML, CSS e JavaScript. Inclui um lote fictício de cinco linhas, filtra a fila de revisão e registra decisões enquanto o lote está aberto. A correspondência automática usa código interno, código de barras ou referência local. Vínculos ambíguos e ocorrências em outra filial exigem revisão.

## Testar o fluxo

1. Abra a página. O lote de exemplo tem duas linhas automáticas e três pendências.
2. Na linha do organizador, escolha um dos produtos da filial Centro. Na linha do kit de marcadores, use **Identificar produto** para confirmar o item da filial Norte. Em seguida, confira o código **4137** do mesmo kit no Centro e confirme. Para uma leitura sem identificação, atribua um código local que você tenha conferido ou exclua a linha com uma justificativa.
3. Abra o histórico para conferir as ações. Use **Desfazer decisão** para devolver uma linha à condição original.
4. Com o lote revisado, use **Baixar TXT**. Cada linha pronta usa um código interno de oito dígitos e mantém a quantidade original.

Em **Importar arquivos**, você pode baixar e alterar os dois arquivos de exemplo. O catálogo usa o cabeçalho `LOJA;CODIGO;BARRAS;REFERENCIA;PRODUTO`. A contagem usa `CODIGO;QUANTIDADE`. O limite da demo é de 500 linhas por arquivo, até 256 KB. Os arquivos são interpretados localmente e as decisões da demo ficam em memória.

## Verificação automatizada

Execute `node --test p_conciliador/core.test.js` na raiz do portfólio. Os testes cobrem importação, precedência, ambiguidades, decisões e conteúdo exato da exportação.
