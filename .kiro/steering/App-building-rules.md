---
inclusion: always
---

# Game Development Rules

## Core Philosophy: Start Small, Build Smart

When building games, prioritize rapid prototyping and iterative development to create engaging experiences within time constraints.

## Development Workflow

### Initial Setup
- **Language & Framework Selection**: Always ask users for their preferred programming language and game development framework before starting
- **Requirements Gathering**: Ask clarifying questions about:
  - Core gameplay mechanics
  - Scoring system requirements
  - Character/player mechanics
  - Visual style preferences

### Implementation Strategy
1. **MVP First**: Begin with the simplest possible version that demonstrates core gameplay
2. **Iterative Development**: Build one feature at a time, test, and gather feedback
3. **User Validation**: After each major feature, prompt the user to run the game and provide feedback before proceeding
4. **Progressive Enhancement**: Add polish and advanced features only after core mechanics are solid

### Spec Mode Guidelines
- Structure implementation tasks in logical order
- Place "nice-to-have" features at the end of tasks.md
- Ensure each task is testable and provides visible progress

### Asset Integration
- If `kiro-logo.png` exists in the project, incorporate it as a game sprite or UI element
- Suggest creative ways to add audio and visual effects during planning phases
- Recommend appropriate asset formats and optimization techniques

### User Context Management
- Create and maintain a `user-context.md` file to track:
  - User preferences and choices
  - Game design decisions
  - Technical requirements
  - Feature priorities

## Code Quality Standards
- Write clean, readable code with appropriate comments
- Use consistent naming conventions
- Implement proper error handling for game states
- Structure code for easy modification and feature addition

## Communication Guidelines
- Ask clarifying questions rather than making assumptions
- Confirm user understanding before proceeding with implementation
- Provide clear explanations of technical decisions
- Offer alternative approaches when appropriate