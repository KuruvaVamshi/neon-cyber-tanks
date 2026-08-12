// Matured 60 FPS Engine - Neon Cyber Tanks with Custom Player Name Display
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.width = 1000;
        this.height = 700;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.isRunning = false;
        this.animFrameId = null;
        this.gameMode = 'duel';
        this.currentMapIndex = 0;
        this.scores = [0, 0];
        this.coopWave = 1;
        this.winningScore = 5;

        this.tanks = [
            this.createTank(0, 150, 350, '#00f3ff', 'vanguard'),
            this.createTank(1, 850, 350, '#ff0055', 'phantom')
        ];
        this.aiDrones = [];

        this.bullets = [];
        this.powerups = [];
        this.mines = [];
        this.particles = [];
        this.walls = [];
        this.portals = [];
        this.hazards = [];

        this.keys = {};
        this.touchMove = { x: 0, y: 0 };
        this.mousePos = { x: 500, y: 350 };
        this.localShootTrigger = false;
        this.localUltTrigger = false;

        this.stats = [
            { shotsFired: 0, hits: 0, powerups: 0 },
            { shotsFired: 0, hits: 0, powerups: 0 }
        ];

        this.powerupSpawnTimer = 0;
        this.lastTime = 0;
        
        this.initMaps();
        this.setupInputs();
    }

    createTank(id, x, y, color, specClass = 'vanguard') {
        const classSpecs = {
            vanguard: { maxHp: 150, speed: 3.2, ultName: 'SHIELD NOVA' },
            phantom:  { maxHp: 80,  speed: 4.2, ultName: 'ACTIVE CLOAK' },
            railgun:  { maxHp: 100, speed: 3.6, ultName: 'ORBITAL BEAM' },
            trapper:  { maxHp: 100, speed: 3.5, ultName: 'MINE RAIN' }
        };

        const spec = classSpecs[specClass] || classSpecs.vanguard;

        return {
            id: id,
            x: x,
            y: y,
            radius: 20,
            angle: id === 0 ? 0 : Math.PI,
            turretAngle: id === 0 ? 0 : Math.PI,
            specClass: specClass,
            speed: spec.speed,
            hp: spec.maxHp,
            maxHp: spec.maxHp,
            color: color,
            shield: 0,
            speedBoostTimer: 0,
            cloakTimer: 0,
            ultCharge: 0,
            weaponType: 'normal',
            cooldown: 0,
            alive: true
        };
    }

    initMaps() {
        this.maps = [
            {
                name: "Cyber Maze",
                walls: [
                    { x: 10, y: 10, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 670, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 970, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 250, y: 150, w: 20, h: 400, destructible: false, maxHp: 0, hp: 0 },
                    { x: 730, y: 150, w: 20, h: 400, destructible: false, maxHp: 0, hp: 0 },
                    { x: 400, y: 220, w: 200, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 400, y: 460, w: 200, h: 20, destructible: false, maxHp: 0, hp: 0 }
                ],
                portals: [],
                hazards: []
            },
            {
                name: "Bunker Arena",
                walls: [
                    { x: 10, y: 10, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 670, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 970, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 280, y: 180, w: 120, h: 120, destructible: true, maxHp: 3, hp: 3 },
                    { x: 600, y: 180, w: 120, h: 120, destructible: true, maxHp: 3, hp: 3 },
                    { x: 280, y: 400, w: 120, h: 120, destructible: true, maxHp: 3, hp: 3 },
                    { x: 600, y: 400, w: 120, h: 120, destructible: true, maxHp: 3, hp: 3 },
                    { x: 470, y: 320, w: 60, h: 60, destructible: false, maxHp: 0, hp: 0 }
                ],
                portals: [],
                hazards: []
            },
            {
                name: "Black Hole Nexus",
                walls: [
                    { x: 10, y: 10, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 670, w: 980, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 10, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 970, y: 10, w: 20, h: 680, destructible: false, maxHp: 0, hp: 0 },
                    { x: 350, y: 180, w: 300, h: 20, destructible: false, maxHp: 0, hp: 0 },
                    { x: 350, y: 500, w: 300, h: 20, destructible: false, maxHp: 0, hp: 0 }
                ],
                portals: [
                    { x1: 60, y1: 100, x2: 940, y2: 600, r: 25, color: '#00f3ff' },
                    { x1: 60, y1: 600, x2: 940, y2: 100, r: 25, color: '#ff0055' }
                ],
                hazards: [
                    { type: 'black_hole', x: 500, y: 350, radius: 140, strength: 2.2 }
                ]
            }
        ];
    }

    loadMap(index) {
        this.currentMapIndex = index % this.maps.length;
        const mapData = this.maps[this.currentMapIndex];
        this.walls = JSON.parse(JSON.stringify(mapData.walls));
        this.portals = mapData.portals || [];
        this.hazards = mapData.hazards || [];
        this.bullets = [];
        this.powerups = [];
        this.mines = [];
        this.particles = [];
        this.aiDrones = [];

        const mapEl = document.getElementById('map-name-display');
        if (mapEl) mapEl.textContent = mapData.name.toUpperCase();

        const statusBadge = document.getElementById('match-status');
        if (statusBadge) {
            const modeLabels = {
                duel: '1v1 DUEL',
                coop: 'CO-OP HORDE',
                chaos: 'HYPER CHAOS',
                stealth: 'STEALTH 1-SHOT'
            };
            statusBadge.textContent = modeLabels[this.gameMode] || 'BATTLE';
        }

        // Reset Tanks
        this.tanks[0].x = 120;
        this.tanks[0].y = 350;
        this.tanks[0].hp = this.tanks[0].maxHp;
        this.tanks[0].shield = 0;
        this.tanks[0].ultCharge = 0;
        this.tanks[0].alive = true;

        this.tanks[1].x = 880;
        this.tanks[1].y = 350;
        this.tanks[1].hp = this.tanks[1].maxHp;
        this.tanks[1].shield = 0;
        this.tanks[1].ultCharge = 0;
        this.tanks[1].alive = true;

        if (this.gameMode === 'coop') {
            this.spawnCoopWave();
        }
    }

    spawnCoopWave() {
        this.aiDrones = [];
        const droneCount = 3 + this.coopWave * 2;
        this.showAnnouncer(`CO-OP WAVE ${this.coopWave} INCOMING!`);

        for (let i = 0; i < droneCount; i++) {
            this.aiDrones.push({
                id: `drone-${i}`,
                x: 350 + Math.random() * 300,
                y: 100 + Math.random() * 500,
                radius: 16,
                angle: 0,
                speed: 2.2 + Math.random() * 0.8,
                hp: 50,
                color: '#ffaa00',
                cooldown: 0
            });
        }
    }

    setupInputs() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Space') this.localShootTrigger = true;
            if (e.code === 'KeyE' || e.code === 'ShiftLeft') this.localUltTrigger = true;
        });
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos.x = (e.clientX - rect.left) * (this.width / rect.width);
            this.mousePos.y = (e.clientY - rect.top) * (this.height / rect.height);
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.localShootTrigger = true;
        });

        this.setupTouchJoystick();
    }

    setupTouchJoystick() {
        const joyZone = document.getElementById('joystick-zone');
        const joyKnob = document.getElementById('joystick-knob');
        if (!joyZone || !joyKnob) return;

        let moveTouchId = null;
        let aimTouchId = null;
        let joyCenter = { x: 0, y: 0 };

        const updateMoveJoystick = (touch) => {
            const dx = touch.clientX - joyCenter.x;
            const dy = touch.clientY - joyCenter.y;
            const dist = Math.hypot(dx, dy);
            const maxDist = window.innerWidth <= 768 ? 38 : 45;
            const clampDist = Math.min(dist, maxDist);
            const angle = Math.atan2(dy, dx);
            
            joyKnob.style.transform = `translate(calc(-50% + ${Math.cos(angle) * clampDist}px), calc(-50% + ${Math.sin(angle) * clampDist}px))`;

            this.touchMove.x = (Math.cos(angle) * (clampDist / maxDist));
            this.touchMove.y = (Math.sin(angle) * (clampDist / maxDist));
        };

        const updateTurretAim = (touch) => {
            const rect = this.canvas.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            this.mousePos.x = (touch.clientX - rect.left) * (this.width / rect.width);
            this.mousePos.y = (touch.clientY - rect.top) * (this.height / rect.height);
        };

        const handleTouchStart = (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                const touch = e.changedTouches[i];
                const target = touch.target;

                // Ignore taps on UI buttons
                if (target.closest('.fire-btn') || target.closest('.ult-btn') || target.closest('.taunt-btn') || target.closest('.cyber-card') || target.closest('.game-header') || target.closest('.fullscreen-btn') || target.closest('.rotate-hint')) {
                    continue;
                }

                // Left Half -> Dynamic Movement Joystick
                if (touch.clientX < window.innerWidth / 2 && moveTouchId === null) {
                    moveTouchId = touch.identifier;
                    const rect = joyZone.getBoundingClientRect();
                    const inStaticZone = touch.clientX >= rect.left && touch.clientX <= rect.right && touch.clientY >= rect.top && touch.clientY <= rect.bottom;

                    if (!inStaticZone && window.innerWidth <= 768) {
                        joyZone.style.position = 'fixed';
                        joyZone.style.left = `${touch.clientX - 50}px`;
                        joyZone.style.top = `${touch.clientY - 50}px`;
                        joyZone.style.bottom = 'auto';
                        joyCenter = { x: touch.clientX, y: touch.clientY };
                    } else {
                        joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
                    }
                    updateMoveJoystick(touch);
                }
                // Right Half -> Touch Aiming
                else if (touch.clientX >= window.innerWidth / 2 && aimTouchId === null) {
                    aimTouchId = touch.identifier;
                    updateTurretAim(touch);
                }
            }
        };

        const handleTouchMove = (e) => {
            for (let i = 0; i < e.touches.length; i++) {
                const touch = e.touches[i];
                if (touch.identifier === moveTouchId) {
                    updateMoveJoystick(touch);
                } else if (touch.identifier === aimTouchId) {
                    updateTurretAim(touch);
                }
            }
        };

        const handleTouchEnd = (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                const touch = e.changedTouches[i];
                if (touch.identifier === moveTouchId) {
                    moveTouchId = null;
                    joyKnob.style.transform = 'translate(-50%, -50%)';
                    joyZone.style.position = '';
                    joyZone.style.left = '';
                    joyZone.style.top = '';
                    joyZone.style.bottom = '';
                    this.touchMove.x = 0;
                    this.touchMove.y = 0;
                }
                if (touch.identifier === aimTouchId) {
                    aimTouchId = null;
                }
            }
        };

        window.addEventListener('touchstart', handleTouchStart, { passive: false });
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd, { passive: false });
        window.addEventListener('touchcancel', handleTouchEnd, { passive: false });

        const fireBtn = document.getElementById('fire-btn');
        if (fireBtn) {
            fireBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.localShootTrigger = true;
            }, { passive: false });
            fireBtn.addEventListener('click', () => {
                this.localShootTrigger = true;
            });
        }

        const ultBtn = document.getElementById('ult-btn');
        if (ultBtn) {
            ultBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.localUltTrigger = true;
            }, { passive: false });
            ultBtn.addEventListener('click', () => {
                this.localUltTrigger = true;
            });
        }
    }

    startMatch(mode = 'duel') {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }

        this.gameMode = mode;
        this.scores = [0, 0];
        this.coopWave = 1;
        this.loadMap(0);
        this.updateScoreUI();
        this.isRunning = true;
        this.lastTime = performance.now();

        this.showAnnouncer(`MATCH START - ${mode.toUpperCase()} MODE!`);
        this.animFrameId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    gameLoop(timestamp) {
        if (!this.isRunning) return;

        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        this.animFrameId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    update(dt) {
        const net = window.networkManager;
        const myIndex = net.playerIndex;
        const myTank = this.tanks[myIndex];

        if (myTank && myTank.alive) {
            let moveX = 0, moveY = 0;

            if (this.keys['KeyW'] || this.keys['ArrowUp']) moveY -= 1;
            if (this.keys['KeyS'] || this.keys['ArrowDown']) moveY += 1;
            if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
            if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

            if (Math.hypot(this.touchMove.x, this.touchMove.y) > 0.1) {
                moveX = this.touchMove.x;
                moveY = this.touchMove.y;
            }

            const moveLen = Math.hypot(moveX, moveY);
            if (moveLen > 0) {
                const spd = myTank.speed * (this.gameMode === 'chaos' ? 1.8 : 1.0) * (myTank.speedBoostTimer > 0 ? 1.5 : 1.0);
                const nextX = myTank.x + (moveX / (moveLen > 1 ? moveLen : 1)) * spd;
                const nextY = myTank.y + (moveY / (moveLen > 1 ? moveLen : 1)) * spd;
                
                if (!this.checkWallCollision(nextX, nextY, myTank.radius)) {
                    myTank.x = nextX;
                    myTank.y = nextY;
                }
                myTank.angle = Math.atan2(moveY, moveX);
            }

            if ('ontouchstart' in window && Math.hypot(this.touchMove.x, this.touchMove.y) > 0.2) {
                myTank.turretAngle = Math.atan2(this.touchMove.y, this.touchMove.x);
            } else {
                myTank.turretAngle = Math.atan2(this.mousePos.y - myTank.y, this.mousePos.x - myTank.x);
            }

            if (myTank.ultCharge < 100) {
                myTank.ultCharge = Math.min(100, myTank.ultCharge + dt * 10);
                this.updateUltUI(myTank.ultCharge);
            }

            const shouldShoot = this.localShootTrigger;
            const shouldUlt = this.localUltTrigger;

            if (shouldShoot) {
                if (net.isHost || !net.connected) {
                    this.shootBullet(myTank);
                }
                this.localShootTrigger = false;
            }

            if (shouldUlt) {
                if (myTank.ultCharge >= 100) {
                    if (net.isHost || !net.connected) {
                        this.activateUltimate(myTank);
                        myTank.ultCharge = 0;
                        this.updateUltUI(0);
                    }
                }
                this.localUltTrigger = false;
            }

            net.send({
                type: 'player_input',
                x: myTank.x,
                y: myTank.y,
                angle: myTank.angle,
                turretAngle: myTank.turretAngle,
                shoot: shouldShoot,
                ult: shouldUlt
            });
        }

        if (net.isHost) {
            this.updatePhysics(dt);
            if (this.gameMode === 'coop') this.updateCoopAI(dt);
            this.spawnPowerups(dt);

            net.send({
                type: 'game_state',
                tanks: this.tanks,
                bullets: this.bullets,
                powerups: this.powerups,
                walls: this.walls,
                scores: this.scores,
                drones: this.aiDrones
            });
        }

        this.updateParticles(dt);
    }

    activateUltimate(tank) {
        window.soundEngine.playUltimate();
        this.triggerScreenShake();
        this.showAnnouncer(`${tank.specClass.toUpperCase()} ULTIMATE ACTIVATED!`);

        if (tank.specClass === 'vanguard') {
            tank.shield = 4;
            this.bullets = this.bullets.filter(b => Math.hypot(b.x - tank.x, b.y - tank.y) > 200);
            this.createExplosion(tank.x, tank.y, '#00f3ff', 40);
        } else if (tank.specClass === 'phantom') {
            tank.cloakTimer = 4.0;
            window.soundEngine.playCloak();
        } else if (tank.specClass === 'railgun') {
            const ang = tank.turretAngle;
            for (let d = 0; d < 900; d += 20) {
                const lx = tank.x + Math.cos(ang) * d;
                const ly = tank.y + Math.sin(ang) * d;
                this.createSparks(lx, ly, '#ffe600');
                
                this.tanks.forEach(target => {
                    if (target.id !== tank.id && target.alive && Math.hypot(target.x - lx, target.y - ly) < 32) {
                        target.hp -= 50;
                    }
                });
            }
        } else if (tank.specClass === 'trapper') {
            for (let i = 0; i < 5; i++) {
                this.mines.push({
                    x: 150 + Math.random() * 700,
                    y: 100 + Math.random() * 500,
                    ownerId: tank.id
                });
            }
        }
    }

    shootBullet(tank) {
        if (tank.cooldown > 0) return;
        tank.cooldown = tank.weaponType === 'triple' ? 0.3 : 0.22;
        if (this.stats[tank.id]) this.stats[tank.id].shotsFired++;
        window.soundEngine.playShoot();

        const startX = tank.x + Math.cos(tank.turretAngle) * 28;
        const startY = tank.y + Math.sin(tank.turretAngle) * 28;
        const speed = this.gameMode === 'stealth' ? 14 : 9.5;

        if (tank.weaponType === 'triple') {
            const angles = [tank.turretAngle - 0.22, tank.turretAngle, tank.turretAngle + 0.22];
            angles.forEach(ang => {
                this.bullets.push({
                    x: startX,
                    y: startY,
                    vx: Math.cos(ang) * speed,
                    vy: Math.sin(ang) * speed,
                    ownerId: tank.id,
                    color: tank.color,
                    bounces: 3,
                    life: 5.0
                });
            });
        } else {
            this.bullets.push({
                x: startX,
                y: startY,
                vx: Math.cos(tank.turretAngle) * speed,
                vy: Math.sin(tank.turretAngle) * speed,
                ownerId: tank.id,
                color: tank.color,
                bounces: 3,
                life: 5.0
            });
        }
    }

    updatePhysics(dt) {
        this.tanks.forEach(t => {
            if (t.cooldown > 0) t.cooldown -= dt;
            if (t.speedBoostTimer > 0) t.speedBoostTimer -= dt;
            if (t.cloakTimer > 0) t.cloakTimer -= dt;
        });

        // Black Hole Attraction
        this.hazards.forEach(h => {
            if (h.type === 'black_hole') {
                this.bullets.forEach(b => {
                    const dx = h.x - b.x;
                    const dy = h.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < h.radius) {
                        b.vx += (dx / dist) * h.strength;
                        b.vy += (dy / dist) * h.strength;
                    }
                });
            }
        });

        // Bullets Physics & Collision
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.life -= dt;
            if (b.life <= 0) { this.bullets.splice(i, 1); continue; }

            const nextX = b.x + b.vx;
            const nextY = b.y + b.vy;

            // Portal Warp
            let teleported = false;
            this.portals.forEach(p => {
                if (Math.hypot(nextX - p.x1, nextY - p.y1) < p.r) {
                    b.x = p.x2; b.y = p.y2; teleported = true;
                } else if (Math.hypot(nextX - p.x2, nextY - p.y2) < p.r) {
                    b.x = p.x1; b.y = p.y1; teleported = true;
                }
            });
            if (teleported) continue;

            // Wall Ricochet
            let bounced = false;
            for (let w of this.walls) {
                if (nextX > w.x && nextX < w.x + w.w && nextY > w.y && nextY < w.y + w.h) {
                    if (b.x > w.x && b.x < w.x + w.w) b.vy = -b.vy;
                    else b.vx = -b.vx;
                    b.bounces--;
                    bounced = true;
                    window.soundEngine.playBounce();
                    this.createSparks(b.x, b.y, b.color);

                    if (w.destructible) {
                        w.hp--;
                        if (w.hp <= 0) {
                            w.destroyed = true;
                            this.createExplosion(w.x + w.w / 2, w.y + w.h / 2, '#ffe600', 16);
                        }
                    }
                    break;
                }
            }

            this.walls = this.walls.filter(w => !w.destroyed);

            if (b.bounces < 0) { this.bullets.splice(i, 1); continue; }
            if (!bounced) { b.x = nextX; b.y = nextY; }

            // Player Tank Collisions
            this.tanks.forEach(tank => {
                if (!tank.alive) return;

                if (this.gameMode === 'coop' && (b.ownerId === 0 || b.ownerId === 1) && (tank.id === 0 || tank.id === 1)) {
                    return;
                }

                if (b.ownerId === tank.id && b.life > 4.85) return;

                if (Math.hypot(b.x - tank.x, b.y - tank.y) < tank.radius + 4) {
                    const dmg = this.gameMode === 'stealth' ? 100 : 25;
                    if (tank.shield > 0) {
                        tank.shield--;
                        window.soundEngine.playShield();
                    } else {
                        tank.hp -= dmg;
                        if (b.ownerId >= 0 && this.stats[b.ownerId]) this.stats[b.ownerId].hits++;
                        window.soundEngine.playExplosion();
                        this.triggerScreenShake();
                        this.createExplosion(tank.x, tank.y, tank.color, 25);

                        if (tank.hp <= 0) {
                            tank.alive = false;
                            const victorId = b.ownerId >= 0 ? b.ownerId : (tank.id === 0 ? 1 : 0);
                            this.scores[victorId]++;
                            this.updateScoreUI();
                            
                            setTimeout(() => {
                                if (this.scores[victorId] >= this.winningScore) this.endMatch(victorId);
                                else this.nextRound();
                            }, 1200);
                        }
                    }
                    this.bullets.splice(i, 1);
                }
            });

            // Hit Co-op Drones
            for (let j = this.aiDrones.length - 1; j >= 0; j--) {
                const drone = this.aiDrones[j];
                if (Math.hypot(b.x - drone.x, b.y - drone.y) < drone.radius + 6) {
                    drone.hp -= 35;
                    window.soundEngine.playExplosion();
                    this.createExplosion(drone.x, drone.y, '#ffaa00', 15);

                    if (drone.hp <= 0) {
                        this.aiDrones.splice(j, 1);
                        if (this.aiDrones.length === 0) {
                            this.coopWave++;
                            this.spawnCoopWave();
                        }
                    }
                    this.bullets.splice(i, 1);
                    break;
                }
            }
        }

        // Powerups
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const p = this.powerups[i];
            this.tanks.forEach(tank => {
                if (tank.alive && Math.hypot(p.x - tank.x, p.y - tank.y) < tank.radius + 15) {
                    this.applyPowerup(tank, p.type);
                    if (this.stats[tank.id]) this.stats[tank.id].powerups++;
                    window.soundEngine.playPowerup();
                    this.createExplosion(p.x, p.y, p.color, 12);
                    this.powerups.splice(i, 1);
                }
            });
        }
    }

    applyPowerup(tank, type) {
        if (type === 'shield') tank.shield = 2;
        else if (type === 'speed') tank.speedBoostTimer = 6.0;
        else if (type === 'triple') tank.weaponType = 'triple';
    }

    updateCoopAI(dt) {
        this.aiDrones.forEach(drone => {
            const target = this.tanks[0].alive ? this.tanks[0] : (this.tanks[1].alive ? this.tanks[1] : null);
            if (!target) return;

            const dx = target.x - drone.x;
            const dy = target.y - drone.y;
            const dist = Math.hypot(dx, dy);

            drone.angle = Math.atan2(dy, dx);
            if (dist > 140) {
                drone.x += (dx / dist) * drone.speed;
                drone.y += (dy / dist) * drone.speed;
            }

            drone.cooldown -= dt;
            if (drone.cooldown <= 0 && dist < 420) {
                drone.cooldown = 1.8;
                this.bullets.push({
                    x: drone.x + Math.cos(drone.angle) * 20,
                    y: drone.y + Math.sin(drone.angle) * 20,
                    vx: Math.cos(drone.angle) * 7,
                    vy: Math.sin(drone.angle) * 7,
                    ownerId: -1,
                    color: '#ffaa00',
                    bounces: 1,
                    life: 4.0
                });
            }
        });
    }

    triggerScreenShake() {
        const app = document.getElementById('app-container');
        if (!app) return;
        app.classList.remove('shake-screen');
        void app.offsetWidth;
        app.classList.add('shake-screen');
        setTimeout(() => app.classList.remove('shake-screen'), 350);
    }

    showAnnouncer(text) {
        window.soundEngine.playAnnouncer();
        const existing = document.querySelectorAll('.announcer-overlay');
        existing.forEach(e => e.remove());

        const banner = document.createElement('div');
        banner.className = 'announcer-overlay';
        banner.textContent = text;
        const container = document.getElementById('app-container');
        if (container) container.appendChild(banner);
        setTimeout(() => banner.remove(), 1600);
    }

    updateUltUI(charge) {
        const fill = document.getElementById('ult-bar-fill');
        const btn = document.getElementById('ult-btn');
        if (fill) fill.style.width = `${charge}%`;
        if (btn) btn.classList.toggle('charging', charge < 100);
    }

    spawnPowerups(dt) {
        this.powerupSpawnTimer += dt;
        if (this.powerupSpawnTimer > 8.0 && this.powerups.length < 3) {
            this.powerupSpawnTimer = 0;
            const types = [
                { type: 'shield', color: '#00f3ff', label: '🛡️' },
                { type: 'speed', color: '#ffe600', label: '⚡' },
                { type: 'triple', color: '#ff0055', label: '🔫' }
            ];
            const p = types[Math.floor(Math.random() * types.length)];
            this.powerups.push({ x: 200 + Math.random() * 600, y: 150 + Math.random() * 400, type: p.type, color: p.color, label: p.label });
        }
    }

    checkWallCollision(x, y, radius) {
        for (let w of this.walls) {
            const closestX = Math.max(w.x, Math.min(x, w.x + w.w));
            const closestY = Math.max(w.y, Math.min(y, w.y + w.h));
            if ((x - closestX) ** 2 + (y - closestY) ** 2 < radius ** 2) return true;
        }
        return false;
    }

    createSparks(x, y, color) {
        for (let i = 0; i < 5; i++) {
            const ang = Math.random() * Math.PI * 2;
            this.particles.push({ x: x, y: y, vx: Math.cos(ang) * 4, vy: Math.sin(ang) * 4, color: color, size: 3, life: 0.25 });
        }
    }

    createExplosion(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            this.particles.push({ x: x, y: y, vx: Math.cos(ang) * 6, vy: Math.sin(ang) * 6, color: color, size: 4, life: 0.5 });
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; p.y += p.vy; p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    nextRound() { this.loadMap(this.currentMapIndex + 1); }

    updateScoreUI() {
        const s1 = document.getElementById('score-p1');
        const s2 = document.getElementById('score-p2');
        if (s1) s1.textContent = this.scores[0];
        if (s2) s2.textContent = this.scores[1];
    }

    endMatch(winnerId) {
        this.isRunning = false;
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }

        window.soundEngine.playVictory();

        const victoryModal = document.getElementById('victory-modal');
        const winnerBanner = document.getElementById('winner-banner');
        
        const net = window.networkManager;
        const winnerName = winnerId === 0 ? (net.p1Name || 'CYBER CYAN') : (net.p2Name || 'NEON PINK');
        
        if (winnerBanner) {
            winnerBanner.textContent = `👑 ${winnerName.toUpperCase()} VICTORY! 👑`;
            winnerBanner.className = `winner-banner ${winnerId === 0 ? 'p1' : 'p2'}`;
        }
        if (victoryModal) victoryModal.classList.remove('hidden');
    }

    render() {
        this.ctx.fillStyle = '#090c16';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Hazards
        this.hazards.forEach(h => {
            if (h.type === 'black_hole') {
                this.ctx.beginPath();
                this.ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(176, 0, 255, 0.15)';
                this.ctx.strokeStyle = '#b000ff';
                this.ctx.lineWidth = 2;
                this.ctx.fill();
                this.ctx.stroke();
            }
        });

        // Walls & Cracks
        this.walls.forEach(w => {
            this.ctx.fillStyle = w.destructible ? '#4a3b10' : '#141c33';
            this.ctx.strokeStyle = w.destructible ? '#ffe600' : '#00f3ff';
            this.ctx.lineWidth = 2;
            this.ctx.fillRect(w.x, w.y, w.w, w.h);
            this.ctx.strokeRect(w.x, w.y, w.w, w.h);

            if (w.destructible && w.hp < w.maxHp) {
                this.ctx.fillStyle = 'rgba(255, 230, 0, 0.5)';
                this.ctx.font = '12px Orbitron, sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`HP ${w.hp}`, w.x + w.w / 2, w.y + w.h / 2 + 4);
            }
        });

        // Portals
        this.portals.forEach(p => {
            this.ctx.beginPath(); this.ctx.arc(p.x1, p.y1, p.r, 0, Math.PI * 2);
            this.ctx.strokeStyle = p.color; this.ctx.lineWidth = 3; this.ctx.stroke();
            this.ctx.beginPath(); this.ctx.arc(p.x2, p.y2, p.r, 0, Math.PI * 2); this.ctx.stroke();
        });

        // Powerups
        this.powerups.forEach(p => {
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath(); this.ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); this.ctx.fill();
            this.ctx.font = '16px serif'; this.ctx.textAlign = 'center'; this.ctx.textBaseline = 'middle';
            this.ctx.fillText(p.label, p.x, p.y);
        });

        // Drones (Co-Op Mode)
        this.aiDrones.forEach(drone => {
            this.ctx.save();
            this.ctx.translate(drone.x, drone.y);
            this.ctx.rotate(drone.angle);
            this.ctx.fillStyle = drone.color;
            this.ctx.fillRect(-drone.radius, -drone.radius, drone.radius * 2, drone.radius * 2);
            this.ctx.restore();
        });

        // Tanks & Player Names
        this.tanks.forEach(tank => {
            if (!tank.alive) return;
            if (tank.cloakTimer > 0 && tank.id !== window.networkManager.playerIndex) return;

            this.ctx.save();
            this.ctx.translate(tank.x, tank.y);
            if (tank.cloakTimer > 0) this.ctx.globalAlpha = 0.35;

            if (tank.shield > 0) {
                this.ctx.beginPath(); this.ctx.arc(0, 0, tank.radius + 8, 0, Math.PI * 2);
                this.ctx.strokeStyle = '#00f3ff'; this.ctx.lineWidth = 3; this.ctx.stroke();
            }

            this.ctx.rotate(tank.angle);
            this.ctx.fillStyle = tank.color;
            this.ctx.fillRect(-tank.radius, -tank.radius + 4, tank.radius * 2, tank.radius * 2 - 8);
            this.ctx.restore();

            this.ctx.save();
            this.ctx.translate(tank.x, tank.y);
            this.ctx.rotate(tank.turretAngle);
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(0, -4, 26, 8);
            this.ctx.restore();

            // Laser Sight Aim Indicator for Local Player
            if (tank.id === window.networkManager.playerIndex) {
                this.ctx.save();
                this.ctx.beginPath();
                this.ctx.setLineDash([4, 6]);
                this.ctx.moveTo(tank.x + Math.cos(tank.turretAngle) * 26, tank.y + Math.sin(tank.turretAngle) * 26);
                this.ctx.lineTo(tank.x + Math.cos(tank.turretAngle) * 320, tank.y + Math.sin(tank.turretAngle) * 320);
                this.ctx.strokeStyle = tank.color;
                this.ctx.globalAlpha = 0.55;
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();
                this.ctx.restore();
            }

            // Name Above Tank
            const net = window.networkManager;
            const displayName = tank.id === 0 ? (net.p1Name || 'P1') : (net.p2Name || 'P2');
            this.ctx.fillStyle = tank.color;
            this.ctx.font = '11px Orbitron, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(displayName, tank.x, tank.y - 38);

            // Health Bar
            this.ctx.fillStyle = 'rgba(0,0,0,0.6)';
            this.ctx.fillRect(tank.x - 20, tank.y - 30, 40, 6);
            this.ctx.fillStyle = tank.hp > (tank.maxHp * 0.4) ? '#00ff66' : '#ff0055';
            this.ctx.fillRect(tank.x - 20, tank.y - 30, (Math.max(0, tank.hp) / tank.maxHp) * 40, 6);
        });

        // Bullets
        this.bullets.forEach(b => {
            this.ctx.fillStyle = b.color;
            this.ctx.beginPath(); this.ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); this.ctx.fill();
        });

        // Particles
        this.particles.forEach(p => {
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
        });
    }
}

window.game = new Game();
