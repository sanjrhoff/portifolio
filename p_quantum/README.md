# QuantumLab 1D

[Abra a bancada](index.html) para disparar pacotes e editar o potencial.

- **Barreira única.** O centro do pacote tem energia abaixo da barreira. Meça a parte à direita após o encontro.
- **Poço infinito.** A solução evolui entre paredes de Dirichlet com ψ = 0. A densidade varia porque a condição inicial combina os dois primeiros autoestados.
- **Oscilador harmônico.** O pacote começa deslocado do mínimo do potencial. Na malha, o centro oscila e a largura fica próxima à do estado coerente contínuo.
- **Dupla barreira.** O comprimento do poço entre as barreiras e o momento inicial colocam o pacote perto de uma ressonância. Alterar k₀ muda a parcela que atravessa.
- **Degrau.** Mesmo com energia central acima do degrau, parte da onda volta. Observe as duas regiões depois que a frente incidente se separar.

Usa unidades com ℏ = m = 1, Δx = 0,25 e Δt = 0,010 por subpasso. Crank–Nicolson resolve um sistema tridiagonal complexo pelo algoritmo de Thomas. Sem absorção, o esquema conserva norma e energia para um potencial fixo. Com absorção, o potencial imaginário −iW reduz a norma nas bordas.

O painel integra |ψ|² em cada região. A leitura esquerda inclui a onda incidente até a separação. A energia média usa o mesmo Hamiltoniano discreto do integrador. Os observáveis médios são condicionados à norma remanescente.

[Partícula na caixa, OpenStax](https://openstax.org/books/university-physics-volume-3/pages/7-4-the-quantum-particle-in-a-box) · [Tunelamento, OpenStax](https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers)
