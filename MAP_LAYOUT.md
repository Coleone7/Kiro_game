# Layout do Mapa Fixo

## Visão Geral

O mapa foi redesenhado como um layout fixo baseado no desenho fornecido, com progressão clara através de salas coloridas.

## Estrutura do Mapa (40x30)

### Sala Preta (Inicial)
**Localização:** Bottom-left (x: 2-10, y: 18-28)
- **Jogador Inicia:** Posição (4.5, 24.5) - Estrela Roxa
- **Chave Vermelha:** Posição (8.5, 24.5) - Estrela Vermelha
- **Inimigos:** 2 monstros
- **Portas Verdes:** 2 portas automáticas internas
- **Sub-sala:** Pequena sala conectada (x: 4-8, y: 14-18)

### Porta Vermelha
**Localização:** (6, 17) - Horizontal
- Conecta Sala Preta → Sala Vermelha
- Requer Chave Vermelha + Interação (E)

### Sala Vermelha
**Localização:** Top-left (x: 2-20, y: 2-14)
- **Chave Amarela:** Posição (15.5, 10.5) - Estrela Amarela
- **Inimigos:** 2 monstros
- **Portas Verdes:** 2 portas automáticas internas
- **Sub-sala:** Área adicional (x: 12-18, y: 8-14)

### Porta Amarela
**Localização:** (21, 6) - Vertical
- Conecta Sala Vermelha → Sala Amarela
- Requer Chave Amarela + Interação (E)

### Sala Amarela
**Localização:** Right side (x: 22-30, y: 2-22)
- **Chave Azul:** Posição (26.5, 18.5) - Estrela Azul
- **Inimigos:** 6+ monstros (aumenta com estágio)
- Sala mais desafiadora com muitos inimigos

### Porta Azul
**Localização:** (31, 14) - Vertical
- Conecta Sala Amarela → Sala do Boss
- Requer Chave Azul + Interação (E)

### Sala Azul (Boss)
**Localização:** Far right (x: 32-38, y: 10-18)
- **Saída:** Posição (35, 14)
- **Boss:** A ser implementado
- Sala final do estágio

## Portas do Mapa

### Portas Coloridas (3)
1. **Vermelha:** (6, 17) - Horizontal
2. **Amarela:** (21, 6) - Vertical
3. **Azul:** (31, 14) - Vertical

### Portas Verdes/Comuns (4)
1. **Sala Preta - Esquerda:** (3, 22) - Vertical
2. **Sala Preta - Topo:** (6, 18) - Horizontal
3. **Sala Vermelha - Esquerda:** (7, 10) - Horizontal
4. **Sala Vermelha - Direita:** (15, 13) - Horizontal

## Progressão do Jogador

```
Início (Sala Preta)
    ↓ Coletar Chave Vermelha
    ↓ Abrir Porta Vermelha (E)
Sala Vermelha
    ↓ Coletar Chave Amarela
    ↓ Abrir Porta Amarela (E)
Sala Amarela (Muitos Inimigos)
    ↓ Coletar Chave Azul
    ↓ Abrir Porta Azul (E)
Sala do Boss
    ↓ Derrotar Boss (futuro)
    ↓ Alcançar Saída
Próximo Estágio
```

## Distribuição de Inimigos

### Por Sala
- **Sala Preta:** 2 inimigos
- **Sala Vermelha:** 2 inimigos
- **Sala Amarela:** 6 + (1 por estágio) inimigos
- **Sala do Boss:** Boss (a implementar)

### Escalonamento
- A cada 2 estágios:
  - +15% de dano
  - +1 HP por inimigo
- Sala Amarela fica progressivamente mais difícil

## Características do Design

### Vantagens do Layout Fixo
- Progressão clara e previsível
- Jogador aprende o mapa
- Dificuldade controlada por sala
- Fácil de balancear

### Pontos de Interesse
- Portas verdes criam fluxo natural
- Sub-salas adicionam exploração
- Sala Amarela é o desafio principal
- Boss room é recompensa final

## Coordenadas de Referência

### Chaves
- Vermelha: (8.5, 24.5)
- Amarela: (15.5, 10.5)
- Azul: (26.5, 18.5)

### Portas Coloridas
- Vermelha: (6, 17)
- Amarela: (21, 6)
- Azul: (31, 14)

### Spawn Points
- Jogador: (4.5, 24.5)
- Saída: (35, 14)

## Próximos Passos

1. ✅ Mapa fixo implementado
2. ✅ Chaves e portas posicionadas
3. ✅ Inimigos distribuídos por sala
4. ⏳ Implementar Boss na Sala Azul
5. ⏳ Adicionar efeitos visuais especiais
6. ⏳ Balancear dificuldade
