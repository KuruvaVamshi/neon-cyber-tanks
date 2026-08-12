// Matured Network Manager with Player Names & Session Persistence
class NetworkManager {
    constructor() {
        this.peer = null;
        this.conn = null;
        this.isHost = false;
        this.roomCode = '';
        this.playerIndex = 0; // 0 = Host, 1 = Client

        this.playerName = localStorage.getItem('neonTankPlayerName') || 'Player 1';
        this.p1Name = 'CYAN P1';
        this.p2Name = 'PINK P2';

        this.selectedClass = 'vanguard';
        this.selectedMode = 'duel';
        this.connected = false;

        this.onConnectCallback = null;
        this.onDataCallback = null;
        this.onDisconnectCallback = null;

        this.pingMs = 0;
        this.pingInterval = null;
    }

    generateRoomCode() {
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
        let code = '';
        for (let i = 0; i < 4; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    getPeerId(code) {
        return `neon-cyber-tanks-v3-${code.toUpperCase()}`;
    }

    createRoom(code, onStatusChange) {
        this.isHost = true;
        this.playerIndex = 0;
        this.roomCode = code.toUpperCase();
        this.p1Name = this.playerName;
        const peerId = this.getPeerId(this.roomCode);

        onStatusChange('Creating room...', 'info');

        if (typeof Peer === 'undefined') {
            onStatusChange('Network library loading... Try again in 2s.', 'error');
            return;
        }

        try {
            if (this.peer) this.peer.destroy();

            this.peer = new Peer(peerId, {
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:global.stun.twilio.com:3478' }
                    ]
                }
            });

            this.peer.on('open', () => {
                onStatusChange(`Room ${this.roomCode} Ready! Share code or scan QR code.`, 'ready');
            });

            this.peer.on('connection', (connection) => {
                this.conn = connection;
                this.setupConnection(onStatusChange);
            });

            this.peer.on('error', (err) => {
                console.warn('PeerJS error:', err);
                if (err.type === 'unavailable-id') {
                    onStatusChange('Room code in use! Generating new code...', 'error');
                } else {
                    onStatusChange(`Network notice: ${err.type}`, 'error');
                }
            });
        } catch (e) {
            onStatusChange(`Failed to initialize WebRTC: ${e.message}`, 'error');
        }
    }

    joinRoom(code, onStatusChange) {
        this.isHost = false;
        this.playerIndex = 1;
        this.roomCode = code.toUpperCase().trim();
        this.p2Name = this.playerName;
        const targetPeerId = this.getPeerId(this.roomCode);

        onStatusChange(`Joining Room ${this.roomCode}...`, 'info');

        if (typeof Peer === 'undefined') {
            onStatusChange('Network library loading... Try again in 2s.', 'error');
            return;
        }

        try {
            if (this.peer) this.peer.destroy();

            this.peer = new Peer({
                debug: 1,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:global.stun.twilio.com:3478' }
                    ]
                }
            });

            this.peer.on('open', () => {
                this.conn = this.peer.connect(targetPeerId, { reliable: true });
                this.setupConnection(onStatusChange);
            });

            this.peer.on('error', (err) => {
                console.warn('PeerJS error:', err);
                if (err.type === 'peer-not-found') {
                    onStatusChange(`Room ${this.roomCode} not found! Check code.`, 'error');
                } else {
                    onStatusChange(`Connection notice: ${err.type}`, 'error');
                }
            });
        } catch (e) {
            onStatusChange(`Failed to join room: ${e.message}`, 'error');
        }
    }

    setupConnection(onStatusChange) {
        if (!this.conn) return;

        this.conn.on('open', () => {
            this.connected = true;
            onStatusChange('Connected! Opponent joined.', 'connected');

            // Send player config & name
            this.send({
                type: 'player_config',
                playerIndex: this.playerIndex,
                playerName: this.playerName,
                tankClass: this.selectedClass,
                gameMode: this.selectedMode
            });

            if (this.onConnectCallback) this.onConnectCallback();
            this.startPingLoop();
        });

        this.conn.on('data', (data) => {
            if (data.type === 'ping') {
                this.send({ type: 'pong', timestamp: data.timestamp });
                return;
            }
            if (data.type === 'pong') {
                this.pingMs = Math.max(1, Math.round(performance.now() - data.timestamp));
                const pingEl = document.getElementById('ping-display');
                if (pingEl) {
                    pingEl.textContent = `${this.pingMs} ms`;
                    pingEl.className = this.pingMs < 80 ? 'ping-good' : (this.pingMs < 160 ? 'ping-warn' : 'ping-bad');
                }
                return;
            }

            if (this.onDataCallback) {
                this.onDataCallback(data);
            }
        });

        this.conn.on('close', () => {
            this.connected = false;
            this.stopPingLoop();
            onStatusChange('Opponent disconnected.', 'error');
            if (this.onDisconnectCallback) this.onDisconnectCallback();
        });

        this.conn.on('error', (err) => {
            console.warn('Connection error:', err);
            onStatusChange('Connection interrupted.', 'error');
        });
    }

    send(data) {
        if (this.conn && this.connected) {
            try {
                this.conn.send(data);
            } catch (e) {
                console.warn('Failed to send network packet:', e);
            }
        }
    }

    startPingLoop() {
        this.stopPingLoop();
        this.pingInterval = setInterval(() => {
            if (this.connected) {
                this.send({ type: 'ping', timestamp: performance.now() });
            }
        }, 1800);
    }

    stopPingLoop() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
    }
}

window.networkManager = new NetworkManager();
