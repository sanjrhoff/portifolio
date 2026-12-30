# OrbitN

![Três corpos percorrendo a mesma órbita em oito](../assets/gravity.webp)

[Abra o simulador](index.html) e escolha um sistema orbital. Arraste no espaço vazio para lançar um corpo. Use a roda do mouse para aproximar e arraste com o botão direito para mover a vista.

- **Sistema Solar.** Três planetas e uma lua retrógrada ilustrativa. As proporções de tamanho, órbita e massa foram ajustadas para a visualização.
- **Três corpos.** As condições iniciais genéricas permitem comparar encontros e trocas de órbita. A figura de oito usa três massas iguais, velocidade inicial escalada por √(GM/L) e suavização zero. No teste com passo 0,1, os três corpos voltaram a menos de 0,017 unidade de comprimento das posições iniciais após um período.
- **Encontro de galáxias.** Dois discos de corpos leves interagem sob gravidade newtoniana.
- **Binária.** A velocidade inicial das estrelas é calculada a partir da separação e da força suavizada. Um terceiro corpo orbita o par.
- **Disco de acreção e ruptura por maré.** As cenas desenham rₛ = 2GM/c² e rₚₕ = 1,5rₛ como referências. O movimento usa gravidade newtoniana. A estimativa de ruptura iguala a maré da massa central à autogravidade na superfície do corpo. O disco usa partículas e amortecimento visual.

A suavização de Plummer usa o mesmo ε na força e no potencial −Gm₁m₂/√(r²+ε²). O integrador Velocity Verlet alterna dois meios impulsos com um deslocamento completo. As fusões conservam massa e momento linear. O indicador de desvio de energia se aplica a trechos conservativos.

[Chenciner e Montgomery, órbita periódica de três massas iguais](https://arxiv.org/abs/math/0011268)
