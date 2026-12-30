# ChaosPendulum

[Abra a simulação](index.html) e arraste uma massa para escolher o ângulo de soltura.

- **Pequenas oscilações.** As duas hastes partem de 15°. O movimento se aproxima da superposição dos modos normais.
- **Soltura a 90° e soltura a 175°.** Compare as trajetórias e as voltas completas a partir de duas energias iniciais.
- **Enxame.** Os 100 pêndulos começam em repouso. O ângulo inicial da haste superior aumenta 10⁻⁶ rad de um pêndulo para o próximo.
- **Hastes diferentes.** A montagem com hastes de 1,40 m e 0,70 m mostra outro movimento acoplado. A razão 2 entre os comprimentos descreve a geometria.

O motor integra as equações de Euler–Lagrange de duas massas pontuais com hastes rígidas e sem massa. Usa RK4, comprimentos em metros e subpassos de 0,0025 s. Com amortecimento desligado, o maior erro relativo de energia observado nos cinco cenários após 12 s foi 6,14 × 10⁻⁸.

A curva de separação mostra ln(d/d₀) no espaço de fase, com velocidades angulares escaladas por 1 s. A inclinação local tem unidade s⁻¹ e aparece enquanto as trajetórias ainda estão próximas.
