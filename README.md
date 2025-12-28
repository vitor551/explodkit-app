# 🐱💣 Exploding Kittens

Um jogo de cartas inspirado no popular jogo **Exploding Kittens**, construído com React + Vite.

![Exploding Kittens](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-6-purple) ![License](https://img.shields.io/badge/License-MIT-green)

## 🎮 Como Jogar

1. Escolha o número de jogadores humanos e bots
2. Cada jogador começa com 1 carta **Desarmar** + 7 cartas aleatórias
3. No seu turno, você pode jogar cartas ou comprar do baralho
4. Se comprar um **Exploding Kitten** sem ter **Desarmar**, você EXPLODE! 💥
5. O último jogador sobrevivente vence!

### Tipos de Cartas

| Carta | Efeito |
|-------|--------|
| 💣 **Exploding Kitten** | Você explode (a não ser que tenha Desarmar) |
| 🛡️ **Desarmar** | Salva você de um Exploding Kitten |
| ⚡ **Ataque** | Pula seu turno e o próximo joga 2 vezes |
| ➡️ **Pular** | Encerra seu turno sem comprar |
| 🔮 **Ver o Futuro** | Veja as 3 próximas cartas do baralho |
| 🔀 **Embaralhar** | Embaralha o baralho |
| 🤝 **Favor** | Roube uma carta de outro jogador |
| 🌮 **Gato Taco** | Jogue 2 iguais para roubar uma carta |

## 🚀 Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/exploding-kittens.git

# Entre na pasta
cd exploding-kittens

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

## 🌐 Deploy (Vercel)

O projeto está configurado para deploy automático na Vercel:

1. Conecte o repositório ao Vercel
2. O build será feito automaticamente
3. Cada push na branch `main` atualiza o deploy

## 📁 Estrutura do Projeto

```
exploding-kittens/
├── public/              # Arquivos estáticos
├── src/
│   ├── assets/
│   │   └── cards/       # Imagens das cartas
│   ├── App.jsx          # Componente principal do jogo
│   ├── App.css          # Estilos do jogo
│   └── main.jsx         # Ponto de entrada
├── index.html           # HTML principal
├── package.json         # Dependências
└── vite.config.js       # Configuração do Vite
```

## 🛠️ Tecnologias

- **React 18** - UI Library
- **Vite** - Build Tool
- **Lucide React** - Ícones
- **CSS Vanilla** - Estilos

## 📝 TODO

- [ ] Adicionar imagens individuais das cartas
- [ ] Implementar efeitos sonoros
- [ ] Melhorar IA dos bots
- [ ] Adicionar modo multiplayer online

## 📄 Licença

MIT License - Sinta-se livre para usar e modificar!

---

Feito com ❤️ e React
