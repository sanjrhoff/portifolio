# WaveLab 2D

[Abra a cubeta](index.html) e escolha uma montagem no menu de cenários.

- **Dupla fenda.** A largura e a distância entre as fendas contam células da malha. O sensor mostra uma média móvel de u². A estimativa da primeira franja usa d sen θ = λ e supõe campo distante e iluminação simétrica.
- **Fenda única.** Compare a abertura com o comprimento de onda. A abertura estreita espalha a onda por uma faixa maior de ângulos.
- **Doppler subsônico.** Observe as cristas comprimidas na frente da fonte.
- **Doppler supersônico.** O número de Mach é a velocidade da fonte dividida pela velocidade de ondas longas. Para M = 1,40, o meio-ângulo teórico é arcsen(1/1,40) ≈ 45,6°. A equação linear representa as frentes de onda.
- **Cavidade.** A fonte tem a frequência discreta do modo (6, 4) de uma caixa com paredes de deslocamento nulo.

O esquema FDTD usa S = cΔt/Δx = 0,50, abaixo de 1/√2, o limite do esquema 2D sem amortecimento. Com Δx = 1 célula e Δt = 0,05 s, c = 10 células/s. Ao longo do eixo horizontal, λ vem da relação de dispersão sin(ωΔt/2) = S sen(kΔx/2). A camada amortecedora de 18 células reduz reflexões de borda.

[Interferência e difração de duas fendas, OpenStax](https://openstax.org/books/university-physics-volume-3/pages/4-3-double-slit-diffraction)
