import React, { useState, useEffect, useRef } from 'react';
import {
  Flame, ShieldCheck, Eye, Shuffle, ArrowRight, User,
  RotateCcw, Trophy, Hand, Zap, Volume2, VolumeX, Check, X,
  Plus, Minus, Users, Cpu, ChevronRight, LogOut, Wifi, Copy, ArrowLeft
} from 'lucide-react';
import './App.css';
import multiplayerManager from './MultiplayerManager';
import PixiEffects from './PixiEffects';

// --- CARD IMAGE IMPORTS (from exploding_kittens_cartas) ---
// Exploding Kitten cards
import explodingCard from '../exploding_kittens_cartas/p0001_r1_c1.png';
// Defuse cards
import defuseCard1 from '../exploding_kittens_cartas/p0003_r1_c1.png';
import defuseCard2 from '../exploding_kittens_cartas/p0003_r1_c2.png';
// Attack cards
import attackCard1 from '../exploding_kittens_cartas/p0005_r1_c1.png';
import attackCard2 from '../exploding_kittens_cartas/p0005_r1_c2.png';
// Skip cards  
import skipCard1 from '../exploding_kittens_cartas/p0007_r1_c1.png';
import skipCard2 from '../exploding_kittens_cartas/p0007_r1_c2.png';
// Favor cards
import favorCard1 from '../exploding_kittens_cartas/p0009_r1_c1.png';
import favorCard2 from '../exploding_kittens_cartas/p0009_r1_c2.png';
// Shuffle cards
import shuffleCard1 from '../exploding_kittens_cartas/p0011_r1_c1.png';
import shuffleCard2 from '../exploding_kittens_cartas/p0011_r1_c2.png';
// See the Future cards
import futureCard1 from '../exploding_kittens_cartas/p0001_r2_c1.png';
import futureCard2 from '../exploding_kittens_cartas/p0001_r2_c2.png';
// Cat cards (Tacocat, etc)
import catCard1 from '../exploding_kittens_cartas/p0001_r3_c1.png';
import catCard2 from '../exploding_kittens_cartas/p0001_r3_c2.png';

// --- UI ASSET IMPORTS ---
import woodTableBg from './assets/ui/table-bg.png'; // Updated new background
import catLogo from './assets/ui/cat_logo.png';
import chanceMeterImg from './assets/ui/chance_meter.png';
import cardBackImg from './assets/ui/card_back.png';
import menuBgImg from './assets/ui/menu_bg.png';
import paperPanelImg from './assets/ui/paper_panel.png';


// --- SOUND SYNTHESIZER (SFX) ---
const SoundSynth = {
  ctx: null,
  init: () => {
    if (!SoundSynth.ctx) {
      SoundSynth.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  resume: () => {
    if (SoundSynth.ctx && SoundSynth.ctx.state === 'suspended') {
      SoundSynth.ctx.resume();
    }
  },
  playTone: (freq, type, duration, vol = 0.1) => {
    if (!SoundSynth.ctx) SoundSynth.init();
    const osc = SoundSynth.ctx.createOscillator();
    const gain = SoundSynth.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, SoundSynth.ctx.currentTime);
    gain.gain.setValueAtTime(vol, SoundSynth.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, SoundSynth.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(SoundSynth.ctx.destination);
    osc.start();
    osc.stop(SoundSynth.ctx.currentTime + duration);
  },
  playNoise: (duration) => {
    if (!SoundSynth.ctx) SoundSynth.init();
    const bufferSize = SoundSynth.ctx.sampleRate * duration;
    const buffer = SoundSynth.ctx.createBuffer(1, bufferSize, SoundSynth.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = SoundSynth.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = SoundSynth.ctx.createGain();
    gain.gain.setValueAtTime(0.2, SoundSynth.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, SoundSynth.ctx.currentTime + duration);
    noise.connect(gain);
    gain.connect(SoundSynth.ctx.destination);
    noise.start();
  },
  draw: () => SoundSynth.playTone(600, 'sine', 0.1, 0.1),
  play: () => SoundSynth.playTone(400, 'triangle', 0.15, 0.1),
  shuffle: () => {
    SoundSynth.playTone(300, 'square', 0.1, 0.05);
    setTimeout(() => SoundSynth.playTone(350, 'square', 0.1, 0.05), 100);
    setTimeout(() => SoundSynth.playTone(400, 'square', 0.1, 0.05), 200);
  },
  explosion: () => {
    SoundSynth.playNoise(1.5);
    SoundSynth.playTone(100, 'sawtooth', 1.0, 0.3);
  },
  defuse: () => {
    SoundSynth.playTone(800, 'sine', 0.2, 0.1);
    setTimeout(() => SoundSynth.playTone(1200, 'sine', 0.4, 0.1), 200);
  },
  attack: () => {
    SoundSynth.playTone(200, 'sawtooth', 0.5, 0.2);
    setTimeout(() => SoundSynth.playTone(150, 'sawtooth', 0.5, 0.2), 100);
  },
  skip: () => SoundSynth.playTone(800, 'triangle', 0.1, 0.1),
  future: () => {
    SoundSynth.playTone(500, 'sine', 0.15, 0.08);
    setTimeout(() => SoundSynth.playTone(700, 'sine', 0.15, 0.08), 150);
    setTimeout(() => SoundSynth.playTone(900, 'sine', 0.2, 0.08), 300);
  },
  favor: () => SoundSynth.playTone(450, 'triangle', 0.2, 0.1),
  victory: () => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => SoundSynth.playTone(freq, 'sine', 0.3, 0.15), i * 150);
    });
  },
  click: () => SoundSynth.playTone(1000, 'square', 0.05, 0.05)
};

// --- CARD DEFINITIONS ---
const CARD_DEFS = {
  exploding: {
    name: 'Exploding Kitten',
    color: 'bg-red-600',
    icon: Flame,
    desc: 'BOOM!',
    fullDesc: 'Se você comprar esta carta, você explode!',
    image: explodingCard,
    images: [explodingCard]
  },
  defuse: {
    name: 'Desarmar',
    color: 'bg-green-600',
    icon: ShieldCheck,
    desc: 'Salva você',
    fullDesc: 'Salva você de um Exploding Kitten.',
    image: defuseCard1,
    images: [defuseCard1, defuseCard2]
  },
  attack: {
    name: 'Ataque',
    color: 'bg-orange-600',
    icon: Zap,
    desc: '+2 turnos',
    fullDesc: 'O próximo jogador joga 2 turnos.',
    image: attackCard1,
    images: [attackCard1, attackCard2]
  },
  skip: {
    name: 'Pular',
    color: 'bg-blue-500',
    icon: ArrowRight,
    desc: 'Pule turno',
    fullDesc: 'Termine seu turno sem comprar.',
    image: skipCard1,
    images: [skipCard1, skipCard2]
  },
  favor: {
    name: 'Favor',
    color: 'bg-yellow-500',
    icon: Hand,
    desc: 'Roube carta',
    fullDesc: 'Roube uma carta de outro jogador.',
    image: favorCard1,
    images: [favorCard1, favorCard2]
  },
  shuffle: {
    name: 'Embaralhar',
    color: 'bg-purple-600',
    icon: Shuffle,
    desc: 'Misture',
    fullDesc: 'Embaralhe o deck.',
    image: shuffleCard1,
    images: [shuffleCard1, shuffleCard2]
  },
  future: {
    name: 'Ver Futuro',
    color: 'bg-pink-500',
    icon: Eye,
    desc: 'Veja 3 cartas',
    fullDesc: 'Veja as próximas 3 cartas.',
    image: futureCard1,
    images: [futureCard1, futureCard2]
  },
  cat: {
    name: 'Gato',
    color: 'bg-slate-500',
    icon: User,
    desc: 'Combine 2',
    fullDesc: 'Jogue 2 cartas iguais para roubar uma carta aleatória de outro jogador.',
    image: catCard1,
    images: [catCard1, catCard2]
  },
  nope: {
    name: 'Nope',
    color: 'bg-gray-700',
    icon: X,
    desc: 'Cancela',
    fullDesc: 'Cancela qualquer ação de outro jogador (exceto Exploding Kitten e Defuse).',
    image: catCard1, // Placeholder - should have nope card image
    images: [catCard1]
  }
};

// UI Assets export for use in components
const UI_ASSETS = {
  woodTable: woodTableBg,
  catLogo: catLogo,
  chanceMeter: chanceMeterImg,
  cardBack: cardBackImg,
  menuBg: menuBgImg,
  paperPanel: paperPanelImg
};


// Cat SVG Component
const CatSilhouette = ({ className = "" }) => (
  <svg viewBox="0 0 100 60" className={className}>
    <path d="M10 55 L10 35 L5 20 L15 30 L25 15 L30 30 L40 28 L60 28 L70 30 L75 15 L85 30 L95 20 L90 35 L90 55 Z" />
    <circle cx="30" cy="35" r="3" fill="white" />
    <circle cx="70" cy="35" r="3" fill="white" />
    <path d="M45 42 Q50 48 55 42" stroke="white" strokeWidth="2" fill="none" />
  </svg>
);

// Monster Avatar Component
const MonsterAvatar = ({ color = 'purple', isDead = false }) => {
  const monsters = ['👾', '👹', '🐙', '🦑', '👽', '🤖'];
  const randomMonster = monsters[Math.floor(Math.random() * monsters.length)];
  return (
    <div className={`opponent-avatar ${color} ${isDead ? 'dead' : ''}`}>
      <span className="opponent-monster">{isDead ? '💀' : randomMonster}</span>
    </div>
  );
};

// --- MAIN COMPONENT ---
export default function ExplodingKittensBoard() {
  // --- GAME STATES ---
  const [gameState, setGameState] = useState('MENU');
  const [numHumans, setNumHumans] = useState(2);
  const [numBots, setNumBots] = useState(0);

  const [players, setPlayers] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [deck, setDeck] = useState([]);
  const [discard, setDiscard] = useState([]);
  const [turns, setTurns] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const [pendingCard, setPendingCard] = useState(null);
  const [modal, setModal] = useState(null);
  const [drawnCard, setDrawnCard] = useState(null);
  const [lastAction, setLastAction] = useState(null);
  const [explosionFlash, setExplosionFlash] = useState(false);

  // PixiJS Effects ref
  const pixiEffectsRef = useRef(null);

  // --- MULTIPLAYER STATES ---
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [inputRoomCode, setInputRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [connectedPlayers, setConnectedPlayers] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [connectionError, setConnectionError] = useState(null);
  const [myPlayerId, setMyPlayerId] = useState(null);

  // Multiplayer manager reference
  const mpManagerRef = useRef(null);

  // Calculate chance of kitten
  const chanceOfKitten = deck.length > 0
    ? Math.round((deck.filter(c => c.type === 'exploding').length / deck.length) * 100)
    : 0;

  // Needle angle for gauge (-90 to 90 degrees based on percentage)
  const needleAngle = -90 + (chanceOfKitten / 100) * 180;

  const initAudio = () => {
    SoundSynth.init();
    SoundSynth.resume();
  };

  // --- MULTIPLAYER FUNCTIONS ---

  // Setup multiplayer callbacks
  const setupMultiplayerCallbacks = () => {
    multiplayerManager.onConnectionStatusChange = (status) => {
      setConnectionStatus(status);
    };

    multiplayerManager.onError = ({ message }) => {
      setConnectionError(message);
      setTimeout(() => setConnectionError(null), 5000);
    };

    multiplayerManager.onPlayerJoin = ({ peerId, playerName }) => {
      setConnectedPlayers(prev => [...prev, { peerId, playerName }]);
      if (!isMuted) SoundSynth.click();
    };

    multiplayerManager.onPlayerLeave = ({ peerId }) => {
      setConnectedPlayers(prev => prev.filter(p => p.peerId !== peerId));
    };

    multiplayerManager.onGameStateUpdate = (state) => {
      // Client receives state update from host
      if (state.players) setPlayers(state.players);
      if (state.deck) setDeck(state.deck);
      if (state.discard) setDiscard(state.discard);
      if (state.currentPlayer !== undefined) setCurrentPlayer(state.currentPlayer);
      if (state.turns !== undefined) setTurns(state.turns);
      if (state.gameState) setGameState(state.gameState);
      if (state.lastAction) setLastAction(state.lastAction);
    };

    multiplayerManager.onActionReceived = (message, fromPeerId) => {
      // Host processes action from client
      handleRemoteAction(message);
    };
  };

  // Create a multiplayer room (host)
  const createRoom = async () => {
    const name = playerName || 'Host';
    setConnectionError(null);
    setupMultiplayerCallbacks();

    try {
      const code = await multiplayerManager.createRoom(name);
      setRoomCode(code);
      setIsHost(true);
      setIsMultiplayer(true);
      setMyPlayerId(multiplayerManager.playerId);
      setGameState('LOBBY');
    } catch (err) {
      setConnectionError(err.message || 'Erro ao criar sala');
    }
  };

  // Join an existing room (client)
  const joinRoom = async () => {
    if (!inputRoomCode || inputRoomCode.length < 4) {
      setConnectionError('Digite um código válido');
      return;
    }

    const name = playerName || 'Player';
    setConnectionError(null);
    setupMultiplayerCallbacks();

    try {
      await multiplayerManager.joinRoom(inputRoomCode, name);
      setRoomCode(inputRoomCode.toUpperCase());
      setIsHost(false);
      setIsMultiplayer(true);
      setMyPlayerId(multiplayerManager.playerId);
      setGameState('LOBBY');
    } catch (err) {
      setConnectionError(err.message || 'Erro ao entrar na sala');
    }
  };

  // Handle remote action from client (host only)
  const handleRemoteAction = (message) => {
    const { action, payload, playerId } = message;

    // Find player index by peerId or playerId
    const playerIndex = players.findIndex(p => p.peerId === playerId);
    if (playerIndex === -1) return;

    // Process action based on type
    switch (action) {
      case 'DRAW_CARD':
        if (playerIndex === currentPlayer) {
          drawCard();
        }
        break;
      case 'PLAY_CARD':
        if (playerIndex === currentPlayer && payload.cardIndex !== undefined) {
          const card = players[playerIndex].hand[payload.cardIndex];
          if (card) playCard(card, payload.cardIndex);
        }
        break;
      case 'DEFUSE':
        if (playerIndex === currentPlayer) {
          handleDefuse();
        }
        break;
      case 'EXPLODE':
        if (playerIndex === currentPlayer) {
          handleExplosion();
        }
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  // Sync game state to all clients (host only)
  const syncState = () => {
    if (!isMultiplayer || !isHost) return;

    multiplayerManager.syncGameState({
      players,
      deck,
      discard,
      currentPlayer,
      turns,
      gameState,
      lastAction
    });
  };

  // Effect to sync state when it changes (host only)
  useEffect(() => {
    if (isHost && isMultiplayer && gameState !== 'MENU' && gameState !== 'LOBBY') {
      syncState();
    }
  }, [players, deck, discard, currentPlayer, turns, gameState, lastAction]);

  // Leave multiplayer
  const leaveMultiplayer = () => {
    multiplayerManager.disconnect();
    setIsMultiplayer(false);
    setIsHost(false);
    setRoomCode('');
    setConnectedPlayers([]);
    setConnectionStatus('disconnected');
    setGameState('MENU');
  };

  // Start multiplayer game (host only)
  const startMultiplayerGame = () => {
    if (!isHost || connectedPlayers.length < 1) return;

    // Initialize game with connected players
    initMultiplayerGame();
  };

  // Initialize multiplayer game
  const initMultiplayerGame = () => {
    let newDeck = [];
    const types = ['attack', 'skip', 'favor', 'shuffle', 'future', 'cat'];
    types.forEach(t => { for (let i = 0; i < 4; i++) newDeck.push({ type: t, uid: Math.random() }) });
    newDeck.sort(() => Math.random() - 0.5);

    const newPlayers = [];
    const colors = ['purple', 'red', 'green', 'blue', 'orange'];

    // Add host as first player
    newPlayers.push({
      id: 0,
      peerId: multiplayerManager.playerId,
      name: playerName || 'Host',
      isBot: false,
      isLocal: true,
      hand: [{ type: 'defuse', uid: Math.random() }, ...newDeck.splice(0, 7)],
      isDead: false,
      color: colors[0]
    });

    // Add connected players
    connectedPlayers.forEach((p, index) => {
      newPlayers.push({
        id: index + 1,
        peerId: p.peerId,
        name: p.playerName,
        isBot: false,
        isLocal: false,
        hand: [{ type: 'defuse', uid: Math.random() }, ...newDeck.splice(0, 7)],
        isDead: false,
        color: colors[(index + 1) % colors.length]
      });
    });

    const totalPlayers = newPlayers.length;
    for (let i = 0; i < totalPlayers - 1; i++) newDeck.push({ type: 'exploding', uid: Math.random() });
    const extraDefuses = Math.max(0, 6 - totalPlayers);
    for (let i = 0; i < extraDefuses; i++) newDeck.push({ type: 'defuse', uid: Math.random() });

    const shuffledDeck = newDeck.sort(() => Math.random() - 0.5);

    setDeck(shuffledDeck);
    setPlayers(newPlayers);
    setDiscard([]);
    setTurns(1);
    setCurrentPlayer(0);
    setGameState('PASS');
    setLastAction(null);
    setDrawnCard(null);
    setPendingCard(null);

    initAudio();
    SoundSynth.shuffle();

    // Sync to all clients
    setTimeout(() => {
      multiplayerManager.syncGameState({
        players: newPlayers,
        deck: shuffledDeck,
        discard: [],
        currentPlayer: 0,
        turns: 1,
        gameState: 'PASS',
        lastAction: null
      });
    }, 500);
  };

  // Check if it's my turn (multiplayer)
  const isMyTurn = () => {
    if (!isMultiplayer) return true;
    if (players.length === 0) return false;
    const currentP = players[currentPlayer];
    return currentP && currentP.peerId === myPlayerId;
  };

  // --- GAME LOGIC ---
  const initGame = () => {
    let newDeck = [];
    const types = ['attack', 'skip', 'favor', 'shuffle', 'future', 'cat', 'nope'];
    types.forEach(t => { for (let i = 0; i < 4; i++) newDeck.push({ type: t, uid: Math.random() }) });
    newDeck.sort(() => Math.random() - 0.5);

    const newPlayers = [];
    const totalPlayers = numHumans + numBots;
    const colors = ['purple', 'red', 'green', 'blue', 'orange'];

    for (let i = 0; i < totalPlayers; i++) {
      newPlayers.push({
        id: i,
        name: i < numHumans ? `Player ${i + 1}` : `Bot ${i - numHumans + 1}`,
        isBot: i >= numHumans,
        hand: [{ type: 'defuse', uid: Math.random() }, ...newDeck.splice(0, 7)],
        isDead: false,
        color: colors[i % colors.length]
      });
    }

    for (let i = 0; i < totalPlayers - 1; i++) newDeck.push({ type: 'exploding', uid: Math.random() });
    const extraDefuses = Math.max(0, 6 - totalPlayers);
    for (let i = 0; i < extraDefuses; i++) newDeck.push({ type: 'defuse', uid: Math.random() });

    setDeck(newDeck.sort(() => Math.random() - 0.5));
    setPlayers(newPlayers);
    setDiscard([]);
    setTurns(1);
    setCurrentPlayer(0);
    setGameState('PASS');
    setLastAction(null);
    setDrawnCard(null);
    setPendingCard(null);

    initAudio();
    SoundSynth.shuffle();
  };

  const drawCard = () => {
    if (deck.length === 0) return;
    const card = deck[0];
    const newDeck = deck.slice(1);
    setDeck(newDeck);

    const p = players[currentPlayer];

    if (card.type === 'exploding') {
      setExplosionFlash(true);
      if (!isMuted) SoundSynth.explosion();
      // Trigger PixiJS explosion particles
      pixiEffectsRef.current?.explosion();
      setTimeout(() => setExplosionFlash(false), 1000);

      const hasDefuse = p.hand.some(c => c.type === 'defuse');
      setDrawnCard({
        card,
        isExploding: true,
        canDefuse: hasDefuse,
        tempDeck: newDeck
      });

      if (p.isBot) {
        setTimeout(() => {
          if (hasDefuse) handleDefuse();
          else handleExplosion();
        }, 2000);
      }
    } else {
      if (!isMuted) SoundSynth.draw();
      setDrawnCard({ card });

      if (p.isBot) {
        setTimeout(() => {
          const newPlayers = [...players];
          newPlayers[currentPlayer].hand.push(card);
          setPlayers(newPlayers);
          setDrawnCard(null);
          setLastAction({ type: 'draw', player: p.name });
          finishTurn();
        }, 1500);
      }
    }
  };

  const handleDefuse = () => {
    if (!drawnCard?.isExploding) return;
    const p = players[currentPlayer];
    const defuseIdx = p.hand.findIndex(c => c.type === 'defuse');
    if (defuseIdx === -1) return;

    if (!isMuted) SoundSynth.defuse();
    // Trigger PixiJS defuse particles
    pixiEffectsRef.current?.defuseSuccess();

    const newHand = [...p.hand];
    newHand.splice(defuseIdx, 1);
    const newPlayers = [...players];
    newPlayers[currentPlayer].hand = newHand;
    setPlayers(newPlayers);

    // For bots, place randomly
    if (p.isBot) {
      const tempDeck = drawnCard.tempDeck || deck;
      const pos = Math.floor(Math.random() * (tempDeck.length + 1));
      const newDeckAfter = [...tempDeck];
      newDeckAfter.splice(pos, 0, drawnCard.card);
      setDeck(newDeckAfter);

      setDrawnCard({ card: drawnCard.card, defused: true });

      setTimeout(() => {
        setDrawnCard(null);
        setLastAction({ type: 'defused', player: p.name });
        finishTurn();
      }, 2000);
    } else {
      // For human players, show position selection modal
      setDrawnCard({
        card: drawnCard.card,
        defused: true,
        choosingPosition: true,
        tempDeck: drawnCard.tempDeck || deck
      });
    }
  };

  // Place bomb at chosen position after defuse
  const placeBombAtPosition = (position) => {
    if (!drawnCard?.choosingPosition) return;

    const tempDeck = drawnCard.tempDeck || deck;
    const newDeckAfter = [...tempDeck];
    newDeckAfter.splice(position, 0, drawnCard.card);
    setDeck(newDeckAfter);

    setDrawnCard({ card: drawnCard.card, defused: true, placed: true });

    if (!isMuted) SoundSynth.click();

    setTimeout(() => {
      setDrawnCard(null);
      setLastAction({ type: 'defused', player: players[currentPlayer].name });
      finishTurn();
    }, 1500);
  };

  const handleExplosion = () => {
    if (!drawnCard?.isExploding) return;
    const p = players[currentPlayer];
    if (!isMuted) SoundSynth.explosion();

    setDrawnCard({ card: drawnCard.card, exploded: true });

    setTimeout(() => {
      const newPlayers = [...players];
      newPlayers[currentPlayer].isDead = true;
      newPlayers[currentPlayer].hand = [];
      setPlayers(newPlayers);
      setDrawnCard(null);

      if (newPlayers.filter(pl => !pl.isDead).length === 1) {
        setGameState('OVER');
        SoundSynth.victory();
      } else {
        setLastAction({ type: 'exploded', player: p.name });
        finishTurn();
      }
    }, 2500);
  };

  const confirmDrawnCard = () => {
    if (!drawnCard || drawnCard.isExploding) return;
    const newPlayers = [...players];
    newPlayers[currentPlayer].hand.push(drawnCard.card);
    setPlayers(newPlayers);
    if (!isMuted) SoundSynth.click();
    setLastAction({ type: 'draw', player: players[currentPlayer].name });
    setDrawnCard(null);
    finishTurn();
  };

  const finishTurn = () => {
    if (turns > 1) {
      setTurns(t => t - 1);
    } else {
      let next = (currentPlayer + 1) % players.length;
      while (players[next].isDead) next = (next + 1) % players.length;
      setCurrentPlayer(next);
      setTurns(1);
      setGameState('PASS');
    }
  };

  const playCard = (card, index) => {
    if (drawnCard || players[currentPlayer].isBot) return;
    if (card.type === 'exploding' || card.type === 'defuse') return;

    const p = players[currentPlayer];
    if (!isMuted) SoundSynth.play();

    const newHand = p.hand.filter((_, i) => i !== index);
    const newPlayers = [...players];
    newPlayers[currentPlayer].hand = newHand;
    setPlayers(newPlayers);
    setDiscard([card, ...discard]);

    switch (card.type) {
      case 'skip':
        if (!isMuted) SoundSynth.skip();
        setLastAction({ type: 'skip', player: p.name });
        if (turns > 1) setTurns(t => t - 1);
        else finishTurn();
        break;
      case 'attack':
        if (!isMuted) SoundSynth.attack();
        let next = (currentPlayer + 1) % players.length;
        while (players[next].isDead) next = (next + 1) % players.length;
        setCurrentPlayer(next);
        setTurns(2);
        setLastAction({ type: 'attack', player: p.name });
        setGameState('PASS');
        break;
      case 'shuffle':
        if (!isMuted) SoundSynth.shuffle();
        setDeck([...deck].sort(() => Math.random() - 0.5));
        setLastAction({ type: 'shuffle', player: p.name });
        break;
      case 'future':
        if (!isMuted) SoundSynth.future();
        setModal({ type: 'FUTURE', data: deck.slice(0, 3) });
        setLastAction({ type: 'future', player: p.name });
        break;
      case 'favor':
        if (!isMuted) SoundSynth.favor();
        setModal({ type: 'FAVOR' });
        setLastAction({ type: 'favor', player: p.name });
        break;
      case 'cat':
        // Cat cards: Check if player has another cat to make a combo
        const catsInHand = newHand.filter(c => c.type === 'cat');
        if (catsInHand.length >= 1) {
          // Player has another cat - can steal from someone
          setModal({ type: 'CAT_COMBO', catCard: card });
          setLastAction({ type: 'cat_combo', player: p.name });
        } else {
          // Single cat - no effect, just discarded
          setLastAction({ type: 'cat_single', player: p.name });
        }
        break;
      case 'nope':
        // NOPE is played reactively, not actively
        // For now, it just gets discarded without effect when played actively
        setLastAction({ type: 'nope_wasted', player: p.name });
        break;
      default:
        break;
    }
  };

  // Steal random card using Cat combo
  const stealRandomCard = (targetPlayerId) => {
    const targetPlayer = players.find(pl => pl.id === targetPlayerId);
    if (!targetPlayer || targetPlayer.hand.length === 0) {
      setModal(null);
      return;
    }

    const randomIdx = Math.floor(Math.random() * targetPlayer.hand.length);
    const stolenCard = targetPlayer.hand[randomIdx];

    const newPlayers = [...players];
    // Remove card from target
    newPlayers[targetPlayerId].hand = targetPlayer.hand.filter((_, i) => i !== randomIdx);
    // Add card to current player
    newPlayers[currentPlayer].hand.push(stolenCard);
    // Also remove one cat card from current player's hand (to complete the pair)
    const catIdx = newPlayers[currentPlayer].hand.findIndex(c => c.type === 'cat');
    if (catIdx > -1) {
      const removedCat = newPlayers[currentPlayer].hand.splice(catIdx, 1)[0];
      setDiscard([removedCat, ...discard]);
    }

    setPlayers(newPlayers);
    setModal(null);
    if (!isMuted) SoundSynth.click();
    setLastAction({ type: 'stole_card', player: players[currentPlayer].name, target: targetPlayer.name });
  };

  // Bot AI
  useEffect(() => {
    if (gameState === 'PLAYING' && players[currentPlayer]?.isBot && !drawnCard) {
      const timer = setTimeout(() => {
        const bot = players[currentPlayer];
        const hasSkip = bot.hand.findIndex(c => c.type === 'skip');
        const hasAttack = bot.hand.findIndex(c => c.type === 'attack');

        if (turns > 1 && hasAttack > -1 && Math.random() > 0.3) {
          playCard(bot.hand[hasAttack], hasAttack);
        } else if (Math.random() > 0.6 && hasSkip > -1) {
          playCard(bot.hand[hasSkip], hasSkip);
        } else {
          drawCard();
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameState, currentPlayer, drawnCard, players]);

  // --- MENU SCREEN ---
  if (gameState === 'MENU') return (
    <div className="game-container menu-screen" style={{ backgroundImage: `url(${UI_ASSETS.menuBg})`, backgroundSize: 'cover' }}>
      <div className="menu-pattern"></div>

      <div className="menu-settings">
        <button onClick={() => setIsMuted(!isMuted)} className="settings-btn">
          {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>
      </div>

      <div className="menu-content">
        <div className="menu-left">
          <div className="menu-logo">
            <span className="menu-title-exploding">Exploding</span>
            <span className="menu-title-kittens">Kittens</span>
          </div>
          <img src={UI_ASSETS.catLogo} alt="Cat Logo" className="menu-cat-img" />
        </div>

        <div className="menu-right">
          <div className="player-selector">
            <div className="player-option">
              <div className="player-label">
                <Users size={16} />
                <span>Jogadores</span>
              </div>
              <div className="player-controls">
                <button onClick={() => setNumHumans(Math.max(1, numHumans - 1))}>
                  <Minus size={14} />
                </button>
                <span className="player-count">{numHumans}</span>
                <button onClick={() => setNumHumans(Math.min(5, numHumans + 1))}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="player-option">
              <div className="player-label">
                <Cpu size={16} />
                <span>Bots</span>
              </div>
              <div className="player-controls">
                <button onClick={() => setNumBots(Math.max(0, numBots - 1))}>
                  <Minus size={14} />
                </button>
                <span className="player-count">{numBots}</span>
                <button onClick={() => setNumBots(Math.min(4, numBots + 1))}>
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => (numHumans + numBots >= 2) && initGame()}
            disabled={numHumans + numBots < 2}
            className="menu-btn"
          >
            <div className="menu-btn-icon"><Users size={20} /></div>
            <div className="menu-btn-text">
              <div className="menu-btn-title">Jogar Local</div>
              <div className="menu-btn-subtitle">Pass-and-play no mesmo aparelho</div>
            </div>
            <div className="menu-btn-arrow"><ChevronRight size={24} /></div>
          </button>

          <button onClick={() => setGameState('LOBBY_CREATE')} className="menu-btn">
            <div className="menu-btn-icon"><Wifi size={20} /></div>
            <div className="menu-btn-text">
              <div className="menu-btn-title">Multiplayer</div>
              <div className="menu-btn-subtitle">Cada um no seu aparelho</div>
            </div>
            <div className="menu-btn-arrow"><ChevronRight size={24} /></div>
          </button>
        </div>
      </div>

      {/* Name input modal */}
      <div className="name-input-container">
        <input
          type="text"
          placeholder="Seu nome..."
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          className="name-input"
          maxLength={15}
        />
      </div>
    </div>
  );

  // --- LOBBY CREATE/JOIN SCREEN ---
  if (gameState === 'LOBBY_CREATE') return (
    <div className="game-container menu-screen" style={{ backgroundImage: `url(${UI_ASSETS.menuBg})`, backgroundSize: 'cover' }}>
      <div className="menu-pattern"></div>

      <div className="lobby-container">
        <button onClick={() => setGameState('MENU')} className="lobby-back">
          <ArrowLeft size={20} /> Voltar
        </button>

        <h2 className="lobby-title">Multiplayer Online</h2>

        {connectionError && (
          <div className="lobby-error">{connectionError}</div>
        )}

        <div className="lobby-options">
          <div className="lobby-option">
            <h3>Criar Sala</h3>
            <p>Outros jogadores entram com seu código</p>
            <button onClick={createRoom} className="lobby-btn create">
              <Plus size={20} /> Criar Nova Sala
            </button>
          </div>

          <div className="lobby-divider">OU</div>

          <div className="lobby-option">
            <h3>Entrar em Sala</h3>
            <p>Digite o código de 6 dígitos</p>
            <input
              type="text"
              placeholder="CÓDIGO"
              value={inputRoomCode}
              onChange={(e) => setInputRoomCode(e.target.value.toUpperCase())}
              className="lobby-code-input"
              maxLength={6}
            />
            <button
              onClick={joinRoom}
              disabled={inputRoomCode.length < 4}
              className="lobby-btn join"
            >
              <ArrowRight size={20} /> Entrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // --- LOBBY WAITING ROOM ---
  if (gameState === 'LOBBY') return (
    <div className="game-container menu-screen" style={{ backgroundImage: `url(${UI_ASSETS.menuBg})`, backgroundSize: 'cover' }}>
      <div className="menu-pattern"></div>

      <div className="lobby-container">
        <button onClick={leaveMultiplayer} className="lobby-back">
          <ArrowLeft size={20} /> Sair da Sala
        </button>

        <div className="lobby-room-info">
          <h2 className="lobby-title">
            {isHost ? 'Sua Sala' : 'Conectado'}
          </h2>

          <div className="room-code-display">
            <span className="room-code-label">Código:</span>
            <span className="room-code">{roomCode}</span>
            <button
              onClick={() => navigator.clipboard.writeText(roomCode)}
              className="copy-btn"
              title="Copiar código"
            >
              <Copy size={16} />
            </button>
          </div>

          <div className={`connection-status ${connectionStatus}`}>
            <Wifi size={16} />
            {connectionStatus === 'connected' ? 'Conectado' :
              connectionStatus === 'connecting' ? 'Conectando...' : 'Desconectado'}
          </div>
        </div>

        <div className="lobby-players">
          <h3>Jogadores ({1 + connectedPlayers.length})</h3>

          <div className="player-list">
            {/* Host/Self */}
            <div className="player-item host">
              <div className="player-avatar-small purple"></div>
              <span className="player-item-name">
                {playerName || (isHost ? 'Host' : 'Você')}
                {isHost && <span className="host-badge">HOST</span>}
              </span>
            </div>

            {/* Connected players */}
            {connectedPlayers.map((p, idx) => (
              <div key={p.peerId} className="player-item">
                <div className={`player-avatar-small ${['red', 'green', 'blue', 'orange'][idx % 4]}`}></div>
                <span className="player-item-name">{p.playerName}</span>
              </div>
            ))}

            {/* Waiting for players */}
            {connectedPlayers.length < 3 && isHost && (
              <div className="player-item waiting">
                <div className="player-avatar-small empty"></div>
                <span className="player-item-name">Aguardando...</span>
              </div>
            )}
          </div>
        </div>

        {isHost ? (
          <button
            onClick={startMultiplayerGame}
            disabled={connectedPlayers.length < 1}
            className="lobby-start-btn"
          >
            Iniciar Jogo ({1 + connectedPlayers.length} jogadores)
          </button>
        ) : (
          <div className="lobby-waiting-text">
            Aguardando o host iniciar...
          </div>
        )}
      </div>
    </div>
  );

  // --- PASS SCREEN ---
  if (gameState === 'PASS') return (
    <div className="game-container pass-screen">
      <div className="wood-bg"></div>
      <div className="pass-content">
        {lastAction && (
          <div className="pass-last-action">
            <div className="pass-action-text">
              {lastAction.type === 'draw' && `${lastAction.player} comprou uma carta`}
              {lastAction.type === 'skip' && `${lastAction.player} pulou o turno`}
              {lastAction.type === 'attack' && `${lastAction.player} atacou! Você joga 2 turnos`}
              {lastAction.type === 'shuffle' && `${lastAction.player} embaralhou o deck`}
              {lastAction.type === 'future' && `${lastAction.player} viu o futuro`}
              {lastAction.type === 'defused' && `${lastAction.player} desarmou a bomba!`}
              {lastAction.type === 'exploded' && `${lastAction.player} EXPLODIU! 💥`}
            </div>
          </div>
        )}
        <h1 className="your-turn-text">YOUR TURN</h1>
        <p className="pass-player-name">{players[currentPlayer]?.name}</p>
        <button onClick={() => setGameState('PLAYING')} className="pass-btn">
          VER TABULEIRO
        </button>
      </div>
    </div>
  );

  // --- GAME OVER ---
  if (gameState === 'OVER') return (
    <div className="game-container over-screen">
      <div className="trophy-icon">🏆</div>
      <h1 className="victory-title">Vitória!</h1>
      <p className="winner-name">{players.find(p => !p.isDead)?.name} venceu!</p>
      <button onClick={() => setGameState('MENU')} className="restart-btn">
        Menu Principal
      </button>
    </div>
  );

  // --- PLAYING SCREEN ---
  const p = players[currentPlayer];
  const opponents = players.filter(pl => pl.id !== currentPlayer);

  return (
    <div className="game-container playing-screen">
      <div className="wood-bg"></div>

      {/* Top Bar */}
      <div className="top-bar">
        <button onClick={() => setGameState('MENU')} className="leave-btn">
          <LogOut size={14} /> Sair
        </button>

        <div className="opponents-container">
          {opponents.map(op => (
            <div key={op.id} className="opponent">
              <div className={`opponent-avatar ${op.color} ${op.isDead ? 'dead' : ''}`}>
                <span className="opponent-monster">{op.isDead ? '💀' : '👾'}</span>
                {!op.isDead && (
                  <span className="opponent-card-count">{op.hand.length}</span>
                )}
              </div>
              <span className="opponent-name">{op.name}</span>
            </div>
          ))}
        </div>

        <button onClick={() => setIsMuted(!isMuted)} className="settings-btn">
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* Left Panel - Chance Meter */}
      <div className="left-panel">
        <div className="chance-meter" style={{ backgroundImage: `url(${UI_ASSETS.chanceMeter})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }}>
          <div className="chance-meter-overlay">
            <div className="chance-meter-value">{chanceOfKitten}%</div>
          </div>
        </div>

        <div className="player-avatar">
          <User size={24} color="white" />
        </div>
        <span className="player-you-label">YOU</span>
      </div>

      {/* Center - Deck & Discard */}
      <div className="center-area">
        <div className="deck-area">
          <div
            className={`deck ${drawnCard || p.isBot ? 'disabled' : ''}`}
            onClick={() => !drawnCard && !p.isBot && drawCard()}
            style={{ backgroundImage: `url(${UI_ASSETS.cardBack})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
          </div>
          <span className="deck-count">{deck.length} CARDS LEFT</span>
        </div>

        <div className="discard-area">
          <div className="discard-zone">
            {discard.length > 0 ? (
              <div className={`discard-card ${CARD_DEFS[discard[0].type].color}`}>
                <span className="hand-card-type">{CARD_DEFS[discard[0].type].desc}</span>
                <div className="hand-card-image">
                  <img src={CARD_DEFS[discard[0].type].image} alt={discard[0].type} />
                </div>
                <span className="hand-card-name">{CARD_DEFS[discard[0].type].name}</span>
              </div>
            ) : (
              <>
                <span className="discard-text">PLAY CARDS</span>
                <span className="discard-text-small">HERE</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Panel - Turn Info */}
      <div className="right-panel">
        <div className="turn-panel">
          <div className="turn-panel-header">
            <div className={`turn-avatar ${p.color}`}></div>
            <div className="turn-info">
              <div className="turn-name">{p.name}'s Turn</div>
              <div className="turn-subtitle">
                {turns > 1 ? `${turns} turnos restantes` : 'Jogue ou compre'}
              </div>
            </div>
          </div>

          {lastAction && (
            <div className="turn-action">
              <div className="turn-action-title">Última Ação</div>
              <div className="turn-action-desc">
                {lastAction.type === 'draw' && `${lastAction.player} comprou`}
                {lastAction.type === 'skip' && `${lastAction.player} pulou`}
                {lastAction.type === 'attack' && `${lastAction.player} atacou`}
                {lastAction.type === 'shuffle' && `${lastAction.player} embaralhou`}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom - Player Hand */}
      <div className="bottom-area">
        <div className="hand-container">
          {p.hand.map((card, idx) => (
            <div
              key={card.uid}
              className={`hand-card ${CARD_DEFS[card.type].color} ${drawnCard || p.isBot ? 'disabled' : ''}`}
              onClick={() => playCard(card, idx)}
            >
              <span className="hand-card-type">{CARD_DEFS[card.type].desc}</span>
              <div className="hand-card-image">
                <img src={CARD_DEFS[card.type].image} alt={card.type} />
              </div>
              <span className="hand-card-name">{CARD_DEFS[card.type].name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {drawnCard && (
        <div className="modal-overlay drawn-modal">
          <div className="drawn-content">
            {drawnCard.exploded ? (
              <div className="exploding-kitten-reveal">
                <Flame size={100} color="#E74C3C" />
                <h2 className="bomb-title">BOOM!</h2>
                <p className="bomb-text">Você explodiu...</p>
              </div>
            ) : drawnCard.defused && drawnCard.choosingPosition ? (
              <div className="exploding-kitten-reveal">
                <ShieldCheck size={60} color="#2ECC71" />
                <h2 className="bomb-title" style={{ color: '#2ECC71' }}>DESARMADO!</h2>
                <p className="bomb-text">Escolha onde colocar a bomba no baralho:</p>
                <div className="bomb-position-selector">
                  {[...Array((drawnCard.tempDeck?.length || deck.length) + 1)].map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => placeBombAtPosition(idx)}
                      className="bomb-position-btn"
                      title={idx === 0 ? 'Topo' : idx === (drawnCard.tempDeck?.length || deck.length) ? 'Fundo' : `Posição ${idx}`}
                    >
                      {idx === 0 ? '🔝 Topo' :
                        idx === (drawnCard.tempDeck?.length || deck.length) ? '🔚 Fundo' :
                          `#${idx}`}
                    </button>
                  ))}
                </div>
                <p className="bomb-hint">Topo = próximo a comprar, Fundo = último</p>
              </div>
            ) : drawnCard.defused ? (
              <div className="exploding-kitten-reveal">
                <ShieldCheck size={100} color="#2ECC71" />
                <h2 className="bomb-title" style={{ color: '#2ECC71' }}>SALVO!</h2>
                <p className="bomb-text">Bomba devolvida ao baralho!</p>
              </div>
            ) : drawnCard.isExploding ? (
              <div className={`exploding-kitten-reveal ${explosionFlash ? 'explosion-shake' : ''}`}>
                <div className="explosion-particles">
                  {[...Array(6)].map((_, i) => <div key={i} className="explosion-particle"></div>)}
                </div>
                <Flame size={100} color="#E74C3C" />
                <h2 className="bomb-title">💣 EXPLODING KITTEN!</h2>
                <p className="bomb-text">Você comprou uma bomba!</p>

                {drawnCard.canDefuse ? (
                  <div className="defuse-choice">
                    <p className="defuse-hint">🛡️ Você tem Desarme!</p>
                    {!p.isBot && (
                      <button onClick={handleDefuse} className="defuse-btn">
                        <ShieldCheck size={24} />
                        USAR DESARME
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="no-defuse">
                    <p className="no-defuse-text">Sem Desarme... 😱</p>
                    {!p.isBot && (
                      <button onClick={handleExplosion} className="explode-btn">
                        <Flame size={24} />
                        ACEITAR DESTINO
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="drawn-card-display">
                <h2 className="drawn-label">Você Comprou</h2>
                <div className={`drawn-card ${CARD_DEFS[drawnCard.card.type].color}`}>
                  <span className="hand-card-type">{CARD_DEFS[drawnCard.card.type].desc}</span>
                  <div className="hand-card-image">
                    <img src={CARD_DEFS[drawnCard.card.type].image} alt={drawnCard.card.type} />
                  </div>
                  <span className="hand-card-name">{CARD_DEFS[drawnCard.card.type].name}</span>
                </div>
                {!p.isBot && (
                  <button onClick={confirmDrawnCard} className="continue-btn">
                    CONTINUAR
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Future Modal */}
      {modal?.type === 'FUTURE' && (
        <div className="modal-overlay future-modal" onClick={() => setModal(null)}>
          <div className="future-content">
            <h3 className="future-title">Próximas 3 Cartas</h3>
            <div className="future-cards">
              {modal.data.map((c, i) => (
                <div key={i} className={`future-card ${CARD_DEFS[c.type].color}`}>
                  <span className="future-order">{i + 1}</span>
                  <div className="hand-card-image">
                    <img src={CARD_DEFS[c.type].image} alt={c.type} />
                  </div>
                </div>
              ))}
            </div>
            <p className="future-hint">Toque para fechar</p>
          </div>
        </div>
      )}

      {/* Favor Modal */}
      {modal?.type === 'FAVOR' && (
        <div className="modal-overlay">
          <div className="favor-modal">
            <h3 className="favor-title">🎁 Favor - Escolha quem dar carta</h3>
            <p className="favor-subtitle">O jogador escolhido deve dar uma carta para você</p>
            <div className="favor-options">
              {opponents.filter(op => !op.isDead && op.hand.length > 0).map(op => (
                <button key={op.id} onClick={() => {
                  const targetH = [...op.hand];
                  const stolen = targetH.splice(Math.floor(Math.random() * targetH.length), 1)[0];
                  const newPs = [...players];
                  newPs[op.id].hand = targetH;
                  newPs[currentPlayer].hand.push(stolen);
                  setPlayers(newPs);
                  setModal(null);
                  if (!isMuted) SoundSynth.draw();
                }} className="favor-option">
                  <div className="favor-player">
                    <User size={16} />
                    <span>{op.name}</span>
                  </div>
                  <span className="favor-cards">{op.hand.length} cartas</span>
                </button>
              ))}
            </div>
            <button onClick={() => setModal(null)} className="favor-cancel">Cancelar</button>
          </div>
        </div>
      )}

      {/* Cat Combo Modal */}
      {modal?.type === 'CAT_COMBO' && (
        <div className="modal-overlay">
          <div className="favor-modal">
            <h3 className="favor-title">🐱🐱 Combo de Gatos!</h3>
            <p className="favor-subtitle">Escolha de quem roubar uma carta aleatória</p>
            <div className="favor-options">
              {opponents.filter(op => !op.isDead && op.hand.length > 0).map(op => (
                <button key={op.id} onClick={() => stealRandomCard(op.id)} className="favor-option">
                  <div className="favor-player">
                    <User size={16} />
                    <span>{op.name}</span>
                  </div>
                  <span className="favor-cards">{op.hand.length} cartas</span>
                </button>
              ))}
            </div>
            <button onClick={() => setModal(null)} className="favor-cancel">Cancelar</button>
          </div>
        </div>
      )}

      {/* Explosion Flash */}
      {explosionFlash && <div className="explosion-flash"></div>}

      {/* PixiJS Effects Layer */}
      <PixiEffects ref={pixiEffectsRef} />
    </div>
  );
}
