# SQL-to-ERD

[Abrir a demonstração](index.html)

Cole um esquema SQL ou escolha um exemplo. A aplicação lê as instruções `CREATE TABLE` e desenha as chaves e relações em um diagrama. Você pode mover as tabelas, buscar uma coluna e exportar o resultado em SVG ou PNG. O esquema analisado também pode ser copiado como JSON.

O analisador JavaScript lê as definições de tabelas, colunas e chaves. A interface usa HTML para as tabelas e SVG para as conexões. Quando uma tabela se move, a posição das curvas é recalculada.

Use **Ctrl + Enter** para gerar o diagrama a partir do editor. Os exemplos incluem sintaxes comuns de DDL de PostgreSQL, MySQL e SQLite.
