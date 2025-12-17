# Sistema de Portas - Atualização Completa

## Resumo das Mudanças

O sistema de portas foi completamente reformulado para incluir dois tipos distintos de portas com comportamentos diferentes.

## Tipos de Portas

### 1. Portas Coloridas (Key-Locked Doors)
**Cores:** Vermelha, Amarela, Azul

**Comportamento:**
- Bloqueiam caminhos críticos do mapa
- Requerem chave correspondente para abrir
- Requerem interação explícita do jogador (tecla E)
- Permanecem abertas permanentemente após serem desbloqueadas
- Nunca fecham novamente

**Mecânica de Interação:**
1. Jogador coleta a chave (não abre a porta automaticamente)
2. Jogador se aproxima da porta correspondente
3. Prompt de interação aparece na tela
4. Jogador pressiona E para abrir
5. Porta desliza e permanece aberta para sempre

**Feedback Visual:**
- Ícone de cadeado quando fechada
- Cor correspondente à chave necessária
- Prompt de interação mostra se o jogador tem a chave
- Animação de deslizamento suave ao abrir
- Minimapa mostra portas coloridas como quadrados coloridos

### 2. Portas Comuns (Automatic Doors)
**Cor:** Cinza

**Comportamento:**
- Funcionam como portas automáticas
- Abrem quando o jogador se aproxima (raio de 2.5 unidades)
- Fecham automaticamente quando o jogador se afasta
- Não requerem chaves ou interação
- Servem para dar dinâmica ao ambiente

**Feedback Visual:**
- Cor cinza neutra
- Animação rápida de abertura/fechamento
- Desaparecem gradualmente ao abrir
- Minimapa mostra como pequenos quadrados cinzas

## Sistema de Interação

### Tecla E - Interagir
- Nova tecla adicionada para interação com portas coloridas
- Funciona apenas quando próximo a uma porta colorida
- Prompt visual aparece na tela mostrando:
  - Nome da porta (cor)
  - Se o jogador possui a chave
  - Instrução de interação

### Prompt de Interação
- Aparece no centro inferior da tela
- Caixa com borda colorida correspondente à porta
- Texto verde se o jogador tem a chave
- Texto vermelho se a chave é necessária
- Desaparece quando o jogador se afasta

## Progressão do Jogo

### Ordem de Chaves e Portas
1. **Área Inicial:** Chave Vermelha disponível
2. **Porta Vermelha:** Bloqueia acesso à Área Vermelha
3. **Área Vermelha:** Chave Amarela disponível
4. **Porta Amarela:** Bloqueia acesso à Área Amarela
5. **Área Amarela:** Chave Azul disponível
6. **Porta Azul:** Bloqueia acesso à Área Azul
7. **Área Final:** Saída do estágio

### Portas Comuns no Mapa
- Distribuídas dentro das áreas para criar dinâmica
- Nunca bloqueiam progressão crítica
- Não podem ser usadas para contornar portas coloridas

## Implementação Técnica

### Estruturas de Dados
```javascript
// Portas coloridas
this.coloredDoors = {
    red: { x, y, orientation, open, openProgress, permanentlyOpen },
    yellow: { x, y, orientation, open, openProgress, permanentlyOpen },
    blue: { x, y, orientation, open, openProgress, permanentlyOpen }
};

// Portas comuns (array)
this.commonDoors = [
    { x, y, orientation, open, openProgress }
];
```

### Funções Principais
- `updateDoors()` - Atualiza animações de todas as portas
- `checkNearbyColoredDoors()` - Detecta portas próximas para interação
- `tryInteractWithDoor()` - Tenta abrir porta colorida com tecla E
- `isDoorBlocking()` - Verifica colisão com portas
- `renderDoors()` - Renderiza portas em 3D
- `renderInteractionPrompt()` - Mostra prompt de interação

### Animações
- **Portas Coloridas:** Abertura lenta (0.03/frame) com efeito de deslizamento
- **Portas Comuns:** Abertura/fechamento rápido (0.08/frame)
- Todas as portas usam `openProgress` (0 a 1) para animação suave

## Regras de Design

### Consistência
- Portas coloridas sempre requerem chave + interação
- Portas comuns sempre são automáticas
- Nenhuma exceção às regras

### Feedback Visual Claro
- Cores distintas para cada tipo de porta
- Ícones e prompts informativos
- Animações suaves e perceptíveis

### Progressão Garantida
- Impossível ficar preso sem poder progredir
- Chaves sempre acessíveis antes das portas correspondentes
- Portas comuns nunca quebram a progressão

## Controles Atualizados

- **WASD** - Movimento
- **Mouse** - Mirar
- **Click** - Atirar
- **E** - Interagir com portas coloridas (NOVO)
- **ESC** - Sair do pointer lock

## Melhorias Visuais

### Minimapa
- Portas coloridas: Quadrados coloridos (vermelho/amarelo/azul)
- Portas comuns: Pequenos quadrados cinzas
- Portas abertas permanentemente não aparecem

### Visão 3D
- Efeito de deslizamento ao abrir
- Fade out gradual baseado em openProgress
- Ícone de cadeado em portas coloridas fechadas
- Prompt de interação contextual

## Testes Recomendados

1. Verificar que portas coloridas não abrem sem chave
2. Verificar que portas coloridas requerem tecla E
3. Verificar que portas comuns abrem/fecham automaticamente
4. Verificar que portas abertas permanecem abertas
5. Verificar colisão com portas fechadas
6. Verificar que não é possível contornar portas coloridas
7. Verificar prompt de interação aparece corretamente
8. Verificar animações suaves de abertura

## Próximos Passos Sugeridos

- Adicionar som de abertura de porta
- Adicionar efeito de partículas ao abrir portas coloridas
- Adicionar vibração/shake ao abrir portas importantes
- Considerar adicionar portas trancadas por código/puzzle
