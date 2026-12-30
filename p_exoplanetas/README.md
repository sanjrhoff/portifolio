# Observatório de Exoplanetas

[Explorar a bancada](index.html) · [Curva FITS do TESS no MAST](https://mast.stsci.edu/api/v0.1/Download/file?uri=mast:TESS/product/tess2018234235059-s0002-0000000100100827-0121-s_lc.fits) · [Shporer et al. (2019)](https://doi.org/10.3847/1538-3881/ab0f96)

A bancada ajusta o tamanho e a trajetória aparente de WASP-18 b à fotometria de dois minutos do setor 2 do TESS. É possível mover os dois parâmetros, comparar com os valores publicados e baixar os resíduos em CSV.

## Preparação dos dados

1. A curva SPOC tem 19.737 cadências do alvo TIC 100100827. São aceitas as 18.299 com `QUALITY = 0`, tempo finito e `PDCSAP_FLUX` finito e positivo.
2. A efeméride da Tabela 2 de Shporer et al. usa $P = 0{,}9414526$ d e $T_0 = 2458375{,}169883$ BJD TDB. O script lê a origem temporal dos cabeçalhos FITS e associa cada medida ao trânsito previsto mais próximo.
3. Uma reta ajustada aos trechos de referência antes e depois de cada trânsito divide o fluxo medido daquela janela. Os trechos ficam entre 1,45 e 3,5 h do centro, com corte em quatro desvios robustos. Cada janela precisa de pelo menos 20 pontos de referência de cada lado e 30 medidas a menos de uma hora do centro. Entram no recorte final medidas a até três horas do centro.
4. O resultado contém 4.757 medidas em 27 janelas. As 14 épocas pares fornecem os dados para ajustar. As 13 épocas ímpares são reservadas para medir o erro. Cada conjunto usa médias em intervalos de cinco minutos com o mesmo peso por intervalo.

## Modelo e resultado

Assumo uma órbita circular com $a/R_\star = 3{,}562$. Para ângulo orbital $\theta = 2\pi t/P$, a distância projetada em raios estelares é $z = \sqrt{(a/R_\star)^2\sin^2\theta + b^2\cos^2\theta}$. Integro o brilho da área encoberta pelo disco planetário em anéis da estrela com escurecimento quadrático. Os coeficientes fixos $u_1 = 0{,}2192$ e $u_2 = 0{,}3127$ vêm da seção 3 do artigo. Calculo o modelo na hora média de cada intervalo e represento a exposição de dois minutos por três pontos médios.

| Parâmetro | Ajustado no setor 2 | Shporer et al., tabela 2 |
| --- | ---: | ---: |
| Razão entre os raios | 0,09777 | 0,09716 |
| Parâmetro de impacto | 0,284 | 0,318 |

O RMS dos resíduos médios na validação é de **118 ppm**, ante **5.640 ppm** para um fluxo constante de 1 nos mesmos intervalos. A queda de fluxo modelada no centro é de 1,081% e a duração do primeiro ao quarto contato é de 2,18 h. O artigo ajusta dois setores, considera excentricidade e variações na curva orbital. Como a efeméride e parte da geometria vêm do próprio artigo, a tabela é uma comparação de parâmetros. O recorte reservado mede o desempenho do ajuste nesta fotometria. Os números são estimativas pontuais e o RMS mede a dispersão das médias.

## Executar e reproduzir

Na pasta `p_exoplanetas`:

```sh
npm ci
npm test
npm run build
```

O build carrega React e o código da bancada no próprio portfólio. A licença do runtime está em [LICENSE.react.txt](LICENSE.react.txt). O GitHub Pages serve `observatorio.js` e `data/wasp-18-b.json`. Para testar, inicie `python -m http.server 8000` na raiz do portfólio e abra `http://localhost:8000/p_exoplanetas/`.

Para regenerar os dados, salve o FITS do MAST e instale `astropy==7.2.0` em um ambiente Python virtual. Execute o comando abaixo na pasta do projeto. O JSON registra a origem do FITS e seu SHA-256.

```sh
python tools/preparar_dados.py tess2018234235059-s0002-0000000100100827-0121-s_lc.fits
```

Os testes verificam as áreas analíticas para disco uniforme, os contatos do trânsito, a recuperação de parâmetros em dados sintéticos e o erro no recorte real reservado.
