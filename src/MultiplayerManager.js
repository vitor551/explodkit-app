/**
 * MultiplayerManager - WebRTC P2P Connection Manager using PeerJS
 * Handles room creation, joining, and state synchronization for local multiplayer
 */

import Peer from 'peerjs';

class MultiplayerManager {
    constructor() {
        this.peer = null;
        this.connections = new Map(); // peerId -> DataConnection
        this.isHost = false;
        this.roomCode = null;
        this.playerId = null;
        this.playerName = '';

        // Callbacks
        this.onPlayerJoin = null;
        this.onPlayerLeave = null;
        this.onGameStateUpdate = null;
        this.onActionReceived = null;
        this.onConnectionStatusChange = null;
        this.onError = null;

        // Heartbeat
        this.heartbeatInterval = null;
        this.lastPongTime = new Map();
        this.HEARTBEAT_INTERVAL = 3000; // 3 seconds
        this.TIMEOUT_THRESHOLD = 10000; // 10 seconds
    }

    /**
     * Generate a random 6-digit room code
     */
    generateRoomCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    /**
     * Create a new room as host
     * @param {string} playerName - Name of the host player
     * @returns {Promise<string>} - Room code
     */
    async createRoom(playerName) {
        this.isHost = true;
        this.playerName = playerName;
        this.roomCode = this.generateRoomCode();

        return new Promise((resolve, reject) => {
            // Use room code as peer ID (with prefix to avoid collisions)
            const peerId = `ek-${this.roomCode}`;

            this.peer = new Peer(peerId, {
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:stun1.l.google.com:19302' }
                    ]
                }
            });

            this.peer.on('open', (id) => {
                this.playerId = id;
                console.log(`[Host] Room created: ${this.roomCode}`);
                this._updateStatus('connected');
                this._startHeartbeat();
                resolve(this.roomCode);
            });

            this.peer.on('connection', (conn) => {
                this._handleIncomingConnection(conn);
            });

            this.peer.on('error', (err) => {
                console.error('[Host] PeerJS error:', err);
                this._handleError(err);
                reject(err);
            });

            this.peer.on('disconnected', () => {
                console.log('[Host] Disconnected from signaling server');
                this._updateStatus('disconnected');
                // Try to reconnect
                setTimeout(() => {
                    if (this.peer && !this.peer.destroyed) {
                        this.peer.reconnect();
                    }
                }, 2000);
            });
        });
    }

    /**
     * Join an existing room as client
     * @param {string} roomCode - 6-digit room code
     * @param {string} playerName - Name of joining player
     * @returns {Promise<void>}
     */
    async joinRoom(roomCode, playerName) {
        this.isHost = false;
        this.roomCode = roomCode.toUpperCase();
        this.playerName = playerName;

        return new Promise((resolve, reject) => {
            // Generate unique client ID
            const clientId = `ek-client-${Math.random().toString(36).substring(2, 8)}`;

            this.peer = new Peer(clientId, {
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:stun1.l.google.com:19302' }
                    ]
                }
            });

            this.peer.on('open', (id) => {
                this.playerId = id;
                console.log(`[Client] Connecting to room: ${this.roomCode}`);
                this._updateStatus('connecting');

                // Connect to host
                const hostId = `ek-${this.roomCode}`;
                const conn = this.peer.connect(hostId, {
                    reliable: true,
                    metadata: { playerName: this.playerName }
                });

                conn.on('open', () => {
                    console.log('[Client] Connected to host');
                    this.connections.set(hostId, conn);
                    this._setupConnectionHandlers(conn);
                    this._updateStatus('connected');

                    // Send join message
                    this.sendToHost({
                        type: 'PLAYER_JOIN',
                        playerId: this.playerId,
                        playerName: this.playerName
                    });

                    resolve();
                });

                conn.on('error', (err) => {
                    console.error('[Client] Connection error:', err);
                    this._handleError(err);
                    reject(err);
                });

                // Timeout for connection
                setTimeout(() => {
                    if (!conn.open) {
                        reject(new Error('Tempo limite de conexão excedido'));
                    }
                }, 15000);
            });

            this.peer.on('error', (err) => {
                console.error('[Client] PeerJS error:', err);
                if (err.type === 'peer-unavailable') {
                    reject(new Error('Sala não encontrada'));
                } else {
                    this._handleError(err);
                    reject(err);
                }
            });
        });
    }

    /**
     * Handle incoming connection (host only)
     */
    _handleIncomingConnection(conn) {
        console.log('[Host] New connection from:', conn.peer);

        conn.on('open', () => {
            this.connections.set(conn.peer, conn);
            this._setupConnectionHandlers(conn);

            const playerName = conn.metadata?.playerName || 'Player';
            console.log(`[Host] ${playerName} joined the room`);

            if (this.onPlayerJoin) {
                this.onPlayerJoin({
                    peerId: conn.peer,
                    playerName: playerName
                });
            }
        });
    }

    /**
     * Setup handlers for a connection
     */
    _setupConnectionHandlers(conn) {
        conn.on('data', (data) => {
            this._handleMessage(data, conn.peer);
        });

        conn.on('close', () => {
            console.log('Connection closed:', conn.peer);
            this.connections.delete(conn.peer);
            this.lastPongTime.delete(conn.peer);

            if (this.onPlayerLeave) {
                this.onPlayerLeave({ peerId: conn.peer });
            }
        });

        conn.on('error', (err) => {
            console.error('Connection error:', err);
        });
    }

    /**
     * Handle incoming message
     */
    _handleMessage(data, fromPeerId) {
        switch (data.type) {
            case 'PLAYER_JOIN':
                if (this.isHost && this.onPlayerJoin) {
                    this.onPlayerJoin({
                        peerId: fromPeerId,
                        playerName: data.playerName
                    });
                }
                break;

            case 'GAME_STATE':
                // Client receives full game state from host
                if (!this.isHost && this.onGameStateUpdate) {
                    this.onGameStateUpdate(data.payload);
                }
                break;

            case 'ACTION':
                // Host receives actions from clients
                if (this.isHost && this.onActionReceived) {
                    this.onActionReceived(data, fromPeerId);
                }
                break;

            case 'PING':
                // Respond to heartbeat
                this._sendToPeer(fromPeerId, { type: 'PONG' });
                break;

            case 'PONG':
                // Update last pong time
                this.lastPongTime.set(fromPeerId, Date.now());
                break;

            case 'START_GAME':
                if (!this.isHost && this.onGameStateUpdate) {
                    this.onGameStateUpdate(data.payload);
                }
                break;

            default:
                console.log('Unknown message type:', data.type);
        }
    }

    /**
     * Send data to a specific peer
     */
    _sendToPeer(peerId, data) {
        const conn = this.connections.get(peerId);
        if (conn && conn.open) {
            conn.send(data);
        }
    }

    /**
     * Broadcast message to all connected peers (host only)
     */
    broadcast(message) {
        if (!this.isHost) {
            console.warn('Only host can broadcast');
            return;
        }

        this.connections.forEach((conn, peerId) => {
            if (conn.open) {
                conn.send(message);
            }
        });
    }

    /**
     * Send game state to all clients (host only)
     */
    syncGameState(gameState) {
        this.broadcast({
            type: 'GAME_STATE',
            payload: gameState
        });
    }

    /**
     * Send action to host (client only)
     */
    sendToHost(action) {
        if (this.isHost) {
            console.warn('Host should not send to host');
            return;
        }

        const hostId = `ek-${this.roomCode}`;
        this._sendToPeer(hostId, action);
    }

    /**
     * Send action to host with type wrapper
     */
    sendAction(actionType, payload = {}) {
        const message = {
            type: 'ACTION',
            action: actionType,
            payload: payload,
            playerId: this.playerId
        };

        if (this.isHost) {
            // Host handles locally
            if (this.onActionReceived) {
                this.onActionReceived(message, this.playerId);
            }
        } else {
            this.sendToHost(message);
        }
    }

    /**
     * Start heartbeat to detect disconnections
     */
    _startHeartbeat() {
        this.heartbeatInterval = setInterval(() => {
            const now = Date.now();

            this.connections.forEach((conn, peerId) => {
                if (conn.open) {
                    conn.send({ type: 'PING' });

                    // Check for timeout
                    const lastPong = this.lastPongTime.get(peerId) || now;
                    if (now - lastPong > this.TIMEOUT_THRESHOLD) {
                        console.log('Peer timed out:', peerId);
                        conn.close();
                        this.connections.delete(peerId);
                        if (this.onPlayerLeave) {
                            this.onPlayerLeave({ peerId, reason: 'timeout' });
                        }
                    }
                }
            });
        }, this.HEARTBEAT_INTERVAL);
    }

    /**
     * Update connection status
     */
    _updateStatus(status) {
        if (this.onConnectionStatusChange) {
            this.onConnectionStatusChange(status);
        }
    }

    /**
     * Handle errors
     */
    _handleError(error) {
        let message = 'Erro de conexão';

        if (error.type === 'peer-unavailable') {
            message = 'Sala não encontrada. Verifique o código.';
        } else if (error.type === 'network') {
            message = 'Erro de rede. Verifique sua conexão.';
        } else if (error.type === 'unavailable-id') {
            message = 'Esta sala já existe. Tente outro código.';
        }

        if (this.onError) {
            this.onError({ type: error.type, message });
        }
    }

    /**
     * Get list of connected players
     */
    getConnectedPlayers() {
        const players = [];
        this.connections.forEach((conn, peerId) => {
            if (conn.open) {
                players.push({
                    peerId,
                    playerName: conn.metadata?.playerName || 'Player'
                });
            }
        });
        return players;
    }

    /**
     * Get connection count
     */
    getConnectionCount() {
        return this.connections.size;
    }

    /**
     * Disconnect and cleanup
     */
    disconnect() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
        }

        this.connections.forEach((conn) => {
            conn.close();
        });
        this.connections.clear();

        if (this.peer) {
            this.peer.destroy();
            this.peer = null;
        }

        this.isHost = false;
        this.roomCode = null;
        this.playerId = null;
        this._updateStatus('disconnected');
    }
}

// Singleton instance
const multiplayerManager = new MultiplayerManager();
export default multiplayerManager;
