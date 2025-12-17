// Kiro DOOM - Mini FPS Game
// Game state management and core systems

class KiroDoom {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state: 'start', 'playing', 'gameOver'
        this.gameState = 'start';
        
        // Player properties
        this.player = {
            x: 2.5,
            y: 2.5,
            angle: 0,
            health: 100,
            invulnerable: 0,
            keys: {
                red: false,
                yellow: false,
                blue: false
            }
        };
        
        // Game stats
        this.score = 0;
        this.frameCount = 0;
        this.currentStage = 1;
        
        // Exit properties
        this.exit = {
            x: 0,
            y: 0
        };
        
        // Keys and doors system
        this.keys = {
            red: { x: 0, y: 0, collected: false },
            yellow: { x: 0, y: 0, collected: false },
            blue: { x: 0, y: 0, collected: false }
        };
        
        // Colored doors (require keys and interaction)
        this.coloredDoors = {
            red: { x: 0, y: 0, orientation: 'horizontal', open: false, openProgress: 0, permanentlyOpen: false },
            yellow: { x: 0, y: 0, orientation: 'horizontal', open: false, openProgress: 0, permanentlyOpen: false },
            blue: { x: 0, y: 0, orientation: 'horizontal', open: false, openProgress: 0, permanentlyOpen: false }
        };
        
        // Common doors (automatic, proximity-based)
        this.commonDoors = [];
        
        // Door interaction
        this.nearestColoredDoor = null;
        this.interactionPromptVisible = false;
        
        // Input handling
        this.inputKeys = {};
        this.mouseX = 0;
        this.mouseY = 0;
        this.isPointerLocked = false;
        
        // Enemies array
        this.enemies = [];
        
        // Weapon properties
        this.weapon = {
            shootCooldown: 0,
            muzzleFlash: 0,
            recoilFrame: 0,
            currentFrame: 0,
            animationTimer: 0,
            isAnimating: false
        };
        
        // Images
        this.kiroLogo = null;
        this.invertedKiroLogo = null;
        this.weaponSprites = [];
        this.weaponSpritesLoaded = 0;
        this.monsterSprites = [];
        this.monsterSpritesLoaded = 0;
        
        // Audio
        this.sounds = {
            gunshot: null,
            enemyDeath: null
        };
        
        // Map will be generated procedurally
        this.map = [];
        this.mapWidth = 30;
        this.mapHeight = 30;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadAssets();
        this.gameLoop();
    }
    
    // Input event setup
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.inputKeys[e.code] = true;
            
            if (this.gameState === 'start' && e.code === 'Enter') {
                this.startGame();
            } else if (this.gameState === 'gameOver' && e.code === 'KeyR') {
                this.restartGame();
            } else if (this.gameState === 'playing' && e.code === 'Escape') {
                document.exitPointerLock();
            } else if (this.gameState === 'playing' && e.code === 'KeyE') {
                this.tryInteractWithDoor();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.inputKeys[e.code] = false;
        });
        
        // Mouse events
        this.canvas.addEventListener('click', () => {
            if (this.gameState === 'playing') {
                if (!this.isPointerLocked) {
                    this.canvas.requestPointerLock();
                } else {
                    this.shoot();
                }
            }
        });
        
        // Mouse movement
        document.addEventListener('mousemove', (e) => {
            if (this.isPointerLocked && this.gameState === 'playing') {
                this.player.angle += e.movementX * 0.002;
            }
        });
        
        // Pointer lock events
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === this.canvas;
        });
    }
    
    // Start the game
    startGame() {
        this.generateProceduralMap();
        this.canvas.requestPointerLock();
        this.gameState = 'playing';
        document.getElementById('startScreen').classList.add('hidden');
    }
    
    // Generate fixed map based on design layout
    generateProceduralMap() {
        // Initialize empty map (40x30 for better layout)
        this.mapWidth = 40;
        this.mapHeight = 30;
        this.map = [];
        for (let y = 0; y < this.mapHeight; y++) {
            this.map[y] = [];
            for (let x = 0; x < this.mapWidth; x++) {
                this.map[y][x] = 1; // Start with all walls
            }
        }
        
        // Define fixed areas based on the image layout
        const areas = {
            // Sala Preta (inicial) - bottom left
            blackRoom: { x: 2, y: 18, width: 8, height: 10 },
            blackSubRoom: { x: 4, y: 14, width: 4, height: 4 },
            
            // Sala Vermelha - top left
            redRoom: { x: 2, y: 2, width: 18, height: 12 },
            redSubRoom: { x: 12, y: 8, width: 6, height: 6 },
            
            // Sala Amarela - right side
            yellowRoom: { x: 22, y: 2, width: 8, height: 20 },
            
            // Sala Azul (Boss) - far right
            bossRoom: { x: 32, y: 10, width: 6, height: 8 }
        };
        
        // Create all rooms
        this.createRoom(areas.blackRoom);
        this.createRoom(areas.blackSubRoom);
        this.createRoom(areas.redRoom);
        this.createRoom(areas.redSubRoom);
        this.createRoom(areas.yellowRoom);
        this.createRoom(areas.bossRoom);
        
        // Create corridors
        // Black room to red room (vertical corridor)
        this.createCorridor(6, 18, 6, 14);
        
        // Red room to yellow room (horizontal corridor at top)
        this.createCorridor(20, 6, 22, 6);
        
        // Yellow room to boss room (horizontal corridor)
        this.createCorridor(30, 14, 32, 14);
        
        // PLAYER START - Purple star position (bottom left of black room)
        this.player.x = 4.5;
        this.player.y = 24.5;
        
        // RED KEY - Red star position (right side of black room)
        this.keys.red.x = 8.5;
        this.keys.red.y = 24.5;
        this.keys.red.collected = false;
        
        // RED DOOR - Red circle (between black and red rooms)
        this.coloredDoors.red.x = 6;
        this.coloredDoors.red.y = 17;
        this.coloredDoors.red.orientation = 'horizontal';
        this.coloredDoors.red.open = false;
        this.coloredDoors.red.openProgress = 0;
        this.coloredDoors.red.permanentlyOpen = false;
        
        // YELLOW KEY - Yellow star position (in red room, top right area)
        this.keys.yellow.x = 15.5;
        this.keys.yellow.y = 10.5;
        this.keys.yellow.collected = false;
        
        // YELLOW DOOR - Yellow circle (between red and yellow rooms)
        this.coloredDoors.yellow.x = 21;
        this.coloredDoors.yellow.y = 6;
        this.coloredDoors.yellow.orientation = 'vertical';
        this.coloredDoors.yellow.open = false;
        this.coloredDoors.yellow.openProgress = 0;
        this.coloredDoors.yellow.permanentlyOpen = false;
        
        // BLUE KEY - Blue star position (bottom of yellow room)
        this.keys.blue.x = 26.5;
        this.keys.blue.y = 18.5;
        this.keys.blue.collected = false;
        
        // BLUE DOOR - Blue circle (between yellow and boss rooms)
        this.coloredDoors.blue.x = 31;
        this.coloredDoors.blue.y = 14;
        this.coloredDoors.blue.orientation = 'vertical';
        this.coloredDoors.blue.open = false;
        this.coloredDoors.blue.openProgress = 0;
        this.coloredDoors.blue.permanentlyOpen = false;
        
        // COMMON DOORS (Green lines - automatic doors)
        this.commonDoors = [];
        
        // Green door 1 - in black room (left side)
        this.commonDoors.push({
            x: 3,
            y: 22,
            orientation: 'vertical',
            open: false,
            openProgress: 0
        });
        
        // Green door 2 - between black subroom and main black room
        this.commonDoors.push({
            x: 6,
            y: 18,
            orientation: 'horizontal',
            open: false,
            openProgress: 0
        });
        
        // Green door 3 - in red room (left corridor)
        this.commonDoors.push({
            x: 7,
            y: 10,
            orientation: 'horizontal',
            open: false,
            openProgress: 0
        });
        
        // Green door 4 - in red room (right corridor)
        this.commonDoors.push({
            x: 15,
            y: 13,
            orientation: 'horizontal',
            open: false,
            openProgress: 0
        });
        
        // EXIT - In boss room
        this.exit.x = 35;
        this.exit.y = 14;
        
        // Spawn enemies in specific rooms
        this.spawnEnemiesInRooms(areas);
    }
    
    // Spawn enemies in specific rooms based on design
    spawnEnemiesInRooms(areas) {
        this.enemies = [];
        
        // Enemy stats scale with stage
        const damageMultiplier = 1 + Math.floor((this.currentStage - 1) / 2) * 0.15;
        const healthBonus = Math.floor((this.currentStage - 1) / 2);
        
        // BLACK ROOM - 2 enemies
        this.spawnEnemyInArea(areas.blackRoom, 2, damageMultiplier, healthBonus);
        
        // RED ROOM - 2 enemies
        this.spawnEnemyInArea(areas.redRoom, 2, damageMultiplier, healthBonus);
        
        // YELLOW ROOM - Many enemies (6+)
        const yellowEnemyCount = 6 + this.currentStage;
        this.spawnEnemyInArea(areas.yellowRoom, yellowEnemyCount, damageMultiplier, healthBonus);
    }
    
    // Spawn enemies in a specific area
    spawnEnemyInArea(area, count, damageMultiplier, healthBonus) {
        for (let i = 0; i < count; i++) {
            let attempts = 0;
            while (attempts < 50) {
                const x = area.x + Math.random() * area.width;
                const y = area.y + Math.random() * area.height;
                
                if (!this.isWall(x, y)) {
                    const distanceToPlayer = Math.sqrt(
                        (x - this.player.x) ** 2 + (y - this.player.y) ** 2
                    );
                    
                    if (distanceToPlayer > 3) {
                        const isGreenEnemy = Math.random() < 0.3;
                        this.enemies.push({
                            x, 
                            y, 
                            canSeePlayer: false,
                            hasSeenPlayer: false,
                            alertTimer: 0,
                            patrolDirection: Math.random() * Math.PI * 2,
                            type: isGreenEnemy ? 'green' : 'red',
                            health: (isGreenEnemy ? 2 : 1) + healthBonus,
                            maxHealth: (isGreenEnemy ? 2 : 1) + healthBonus,
                            damage: Math.floor(20 * damageMultiplier),
                            damaged: 0,
                            spriteFrame: 0,
                            animationTimer: 0,
                            lastX: x,
                            lastY: y
                        });
                        break;
                    }
                }
                attempts++;
            }
        }
    }
    

    // Create a room in the map
    createRoom(area) {
        for (let y = area.y; y < area.y + area.height; y++) {
            for (let x = area.x; x < area.x + area.width; x++) {
                if (y >= 0 && y < this.mapHeight && x >= 0 && x < this.mapWidth) {
                    this.map[y][x] = 0;
                }
            }
        }
    }
    
    // Create a corridor between two points
    createCorridor(x1, y1, x2, y2) {
        let currentX = x1;
        let currentY = y1;
        
        // Move horizontally first
        while (currentX !== x2) {
            if (currentX >= 0 && currentX < this.mapWidth && currentY >= 0 && currentY < this.mapHeight) {
                this.map[currentY][currentX] = 0;
            }
            currentX += (x2 > x1) ? 1 : -1;
        }
        
        // Then move vertically
        while (currentY !== y2) {
            if (currentX >= 0 && currentX < this.mapWidth && currentY >= 0 && currentY < this.mapHeight) {
                this.map[currentY][currentX] = 0;
            }
            currentY += (y2 > y1) ? 1 : -1;
        }
    }
    

    // Load and process images and sounds
    loadAssets() {
        // Load Kiro logo
        this.kiroLogo = new Image();
        this.kiroLogo.onload = () => {
            this.createInvertedLogo();
        };
        this.kiroLogo.src = 'kiro-logo.png';
        
        // Load weapon sprites
        for (let i = 1; i <= 4; i++) {
            const weaponImg = new Image();
            weaponImg.onload = () => {
                this.weaponSpritesLoaded++;
            };
            weaponImg.src = `revolver/armas-${i}.png`;
            this.weaponSprites.push(weaponImg);
        }
        
        // Load monster sprites (carregamento direto sem processamento)
        const monsterImg1 = new Image();
        monsterImg1.onload = () => {
            this.monsterSprites[0] = monsterImg1;
            this.monsterSpritesLoaded++;
            console.log('Monstro sprite 1 carregado. Total:', this.monsterSpritesLoaded);
        };
        monsterImg1.onerror = () => {
            console.error('Erro ao carregar monstro-1.jpg');
        };
        monsterImg1.src = 'monstro/monstro-1.jpg';
        
        const monsterImg2 = new Image();
        monsterImg2.onload = () => {
            this.monsterSprites[1] = monsterImg2;
            this.monsterSpritesLoaded++;
            console.log('Monstro sprite 2 carregado. Total:', this.monsterSpritesLoaded);
        };
        monsterImg2.onerror = () => {
            console.error('Erro ao carregar monstro 2.jpg');
        };
        monsterImg2.src = 'monstro/monstro 2.jpg';
        
        // Load sounds
        this.sounds.gunshot = new Audio('revolver/gunshot.mp3');
        this.sounds.gunshot.volume = 0.3;
        
        this.sounds.enemyDeath = new Audio('revolver/enemy_death.mp3');
        this.sounds.enemyDeath.volume = 0.4;
    }
    
    // Process monster sprite to improve quality
    processMonsterSprite(originalImg) {
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = originalImg.width;
        tempCanvas.height = originalImg.height;
        
        // Desenhar imagem original
        tempCtx.drawImage(originalImg, 0, 0);
        
        // Obter dados da imagem
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const data = imageData.data;
        
        // Remover fundo branco/claro (opcional - pode ser ajustado)
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Se o pixel for muito claro (próximo do branco), torná-lo transparente
            const brightness = (r + g + b) / 3;
            if (brightness > 240) { // Ajuste este valor conforme necessário
                data[i + 3] = 0; // Tornar transparente
            }
        }
        
        // Aplicar dados processados
        tempCtx.putImageData(imageData, 0, 0);
        
        // Criar nova imagem processada
        const processedImg = new Image();
        processedImg.src = tempCanvas.toDataURL();
        return processedImg;
    }
    
    // Create inverted logo for enemies
    createInvertedLogo() {
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = this.kiroLogo.width;
        tempCanvas.height = this.kiroLogo.height;
        
        tempCtx.drawImage(this.kiroLogo, 0, 0);
        
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
                data[i] = 255 - data[i];
                data[i + 1] = 255 - data[i + 1];
                data[i + 2] = 255 - data[i + 2];
            }
        }
        
        tempCtx.putImageData(imageData, 0, 0);
        
        this.invertedKiroLogo = new Image();
        this.invertedKiroLogo.src = tempCanvas.toDataURL();
    }
    
    // Restart the game
    restartGame() {
        this.player.x = 2.5;
        this.player.y = 2.5;
        this.player.angle = 0;
        this.player.health = 100;
        this.player.invulnerable = 0;
        this.player.keys = {
            red: false,
            yellow: false,
            blue: false
        };
        this.score = 0;
        this.frameCount = 0;
        this.currentStage = 1;
        this.enemies = [];
        this.weapon.shootCooldown = 0;
        this.weapon.muzzleFlash = 0;
        this.weapon.recoilFrame = 0;
        this.weapon.currentFrame = 0;
        this.weapon.animationTimer = 0;
        this.weapon.isAnimating = false;
        
        this.gameState = 'start';
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('startScreen').classList.remove('hidden');
        
        this.updateHUD();
    }
    
    // Main game loop
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    // Update game logic
    update() {
        if (this.gameState !== 'playing') return;
        
        this.frameCount++;
        
        this.updatePlayer();
        this.updateEnemies();
        this.updateWeapon();
        this.checkExit();
        this.updateHUD();
        
        if (this.player.health <= 0) {
            this.gameOver();
        }
    }
    
    // Update weapon state
    updateWeapon() {
        if (this.weapon.shootCooldown > 0) {
            this.weapon.shootCooldown--;
        }
        if (this.weapon.muzzleFlash > 0) {
            this.weapon.muzzleFlash--;
        }
        if (this.weapon.recoilFrame > 0) {
            this.weapon.recoilFrame--;
        }
        
        if (this.weapon.isAnimating) {
            this.weapon.animationTimer++;
            
            if (this.weapon.animationTimer >= 3) {
                this.weapon.animationTimer = 0;
                this.weapon.currentFrame++;
                
                if (this.weapon.currentFrame >= 4) {
                    this.weapon.currentFrame = 0;
                    this.weapon.isAnimating = false;
                }
            }
        }
    }
    
    // Update player movement and collision
    updatePlayer() {
        const moveSpeed = 0.05;
        
        if (this.player.invulnerable > 0) {
            this.player.invulnerable--;
        }
        
        let newX = this.player.x;
        let newY = this.player.y;
        
        if (this.inputKeys['KeyW'] || this.inputKeys['ArrowUp']) {
            newX += Math.cos(this.player.angle) * moveSpeed;
            newY += Math.sin(this.player.angle) * moveSpeed;
        }
        if (this.inputKeys['KeyS'] || this.inputKeys['ArrowDown']) {
            newX -= Math.cos(this.player.angle) * moveSpeed;
            newY -= Math.sin(this.player.angle) * moveSpeed;
        }
        if (this.inputKeys['KeyA']) {
            const strafeSpeed = moveSpeed * 0.6;
            newX += Math.cos(this.player.angle - Math.PI/2) * strafeSpeed;
            newY += Math.sin(this.player.angle - Math.PI/2) * strafeSpeed;
        }
        if (this.inputKeys['KeyD']) {
            const strafeSpeed = moveSpeed * 0.6;
            newX += Math.cos(this.player.angle + Math.PI/2) * strafeSpeed;
            newY += Math.sin(this.player.angle + Math.PI/2) * strafeSpeed;
        }
        
        // Check door collision
        if (!this.isWall(newX, this.player.y) && !this.isDoorBlocking(newX, this.player.y)) {
            this.player.x = newX;
        }
        if (!this.isWall(this.player.x, newY) && !this.isDoorBlocking(this.player.x, newY)) {
            this.player.y = newY;
        }
        
        // Check key collection
        this.checkKeyCollection();
        
        // Update door opening animations
        this.updateDoors();
    }
    
    // Check if a door is blocking the position
    isDoorBlocking(x, y) {
        // Check colored doors
        for (const color in this.coloredDoors) {
            const door = this.coloredDoors[color];
            if (!door.permanentlyOpen) {
                const dx = Math.abs(x - door.x);
                const dy = Math.abs(y - door.y);
                
                if (dx < 0.5 && dy < 0.5) {
                    return true;
                }
            }
        }
        
        // Check common doors (only block if not fully open)
        for (const door of this.commonDoors) {
            if (door.openProgress < 0.9) { // Allow passage when mostly open
                const dx = Math.abs(x - door.x);
                const dy = Math.abs(y - door.y);
                
                if (dx < 0.5 && dy < 0.5) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    // Check if player collected any keys
    checkKeyCollection() {
        for (const color in this.keys) {
            const key = this.keys[color];
            if (!key.collected) {
                const dx = this.player.x - key.x;
                const dy = this.player.y - key.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 0.5) {
                    key.collected = true;
                    this.player.keys[color] = true;
                    this.score += 100;
                    
                    // Keys do NOT automatically open doors anymore
                    this.showMessage(`Chave ${color.toUpperCase()} coletada!`);
                }
            }
        }
    }
    
    // Update door opening animations
    updateDoors() {
        // Update colored doors
        for (const color in this.coloredDoors) {
            const door = this.coloredDoors[color];
            if (door.open && door.openProgress < 1) {
                door.openProgress += 0.03; // Smooth opening animation
                if (door.openProgress >= 1) {
                    door.openProgress = 1;
                    door.permanentlyOpen = true; // Mark as permanently open
                }
            }
        }
        
        // Update common doors (automatic proximity-based)
        for (const door of this.commonDoors) {
            const dx = this.player.x - door.x;
            const dy = this.player.y - door.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Open when player is close
            if (distance < 2.5) {
                door.open = true;
            } else {
                door.open = false;
            }
            
            // Animate opening/closing
            if (door.open && door.openProgress < 1) {
                door.openProgress += 0.08; // Fast opening
                if (door.openProgress > 1) door.openProgress = 1;
            } else if (!door.open && door.openProgress > 0) {
                door.openProgress -= 0.08; // Fast closing
                if (door.openProgress < 0) door.openProgress = 0;
            }
        }
        
        // Check for nearby colored doors for interaction prompt
        this.checkNearbyColoredDoors();
    }
    
    // Check for nearby colored doors to show interaction prompt
    checkNearbyColoredDoors() {
        this.nearestColoredDoor = null;
        let nearestDistance = 2.0; // Interaction range
        
        for (const color in this.coloredDoors) {
            const door = this.coloredDoors[color];
            
            // Skip if already permanently open
            if (door.permanentlyOpen) continue;
            
            const dx = this.player.x - door.x;
            const dy = this.player.y - door.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < nearestDistance) {
                nearestDistance = distance;
                this.nearestColoredDoor = { color, door, distance };
            }
        }
        
        this.interactionPromptVisible = this.nearestColoredDoor !== null;
    }
    
    // Try to interact with a colored door
    tryInteractWithDoor() {
        if (!this.nearestColoredDoor) return;
        
        const { color, door } = this.nearestColoredDoor;
        
        // Check if player has the key
        if (this.player.keys[color]) {
            // Open the door permanently
            door.open = true;
            this.showMessage(`Porta ${color.toUpperCase()} aberta!`);
            this.score += 50;
        } else {
            // Show message that key is needed
            this.showMessage(`Chave ${color.toUpperCase()} necessária!`);
        }
    }
    
    // Show temporary message
    showMessage(text) {
        const msg = document.createElement('div');
        msg.style.position = 'absolute';
        msg.style.top = '30%';
        msg.style.left = '50%';
        msg.style.transform = 'translate(-50%, -50%)';
        msg.style.color = '#790ECB';
        msg.style.fontSize = '32px';
        msg.style.fontWeight = 'bold';
        msg.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        msg.style.zIndex = '200';
        msg.textContent = text;
        
        document.getElementById('gameContainer').appendChild(msg);
        
        setTimeout(() => {
            if (msg.parentNode) {
                msg.parentNode.removeChild(msg);
            }
        }, 2000);
    }
    
    // Check if position is a wall
    isWall(x, y) {
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);
        
        if (mapX < 0 || mapX >= this.mapWidth || mapY < 0 || mapY >= this.mapHeight) {
            return true;
        }
        
        return this.map[mapY][mapX] === 1;
    }
    
    // Update enemies with improved AI
    updateEnemies() {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            if (enemy.damaged > 0) {
                enemy.damaged--;
            }
            
            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            const canSeePlayer = this.hasLineOfSight(enemy.x, enemy.y, this.player.x, this.player.y) && distance < 8;
            enemy.canSeePlayer = canSeePlayer;
            
            if (canSeePlayer) {
                enemy.hasSeenPlayer = true;
                enemy.alertTimer = 300;
            } else if (enemy.alertTimer > 0) {
                enemy.alertTimer--;
            }
            
            // Salvar posição anterior para detectar movimento
            const oldX = enemy.x;
            const oldY = enemy.y;
            
            if (enemy.canSeePlayer || enemy.alertTimer > 0) {
                if (distance > 0.2) {
                    const moveSpeed = 0.02;
                    const newX = enemy.x + (dx / distance) * moveSpeed;
                    const newY = enemy.y + (dy / distance) * moveSpeed;
                    
                    if (!this.isWall(newX, enemy.y)) {
                        enemy.x = newX;
                    }
                    if (!this.isWall(enemy.x, newY)) {
                        enemy.y = newY;
                    }
                }
            } else {
                const patrolSpeed = 0.01;
                const newX = enemy.x + Math.cos(enemy.patrolDirection) * patrolSpeed;
                const newY = enemy.y + Math.sin(enemy.patrolDirection) * patrolSpeed;
                
                if (this.isWall(newX, newY)) {
                    enemy.patrolDirection = Math.random() * Math.PI * 2;
                } else {
                    enemy.x = newX;
                    enemy.y = newY;
                }
                
                if (Math.random() < 0.01) {
                    enemy.patrolDirection = Math.random() * Math.PI * 2;
                }
            }
            
            // Verificar se o inimigo se moveu DEPOIS do movimento
            const hasMoved = Math.abs(enemy.x - oldX) > 0.001 || Math.abs(enemy.y - oldY) > 0.001;
            
            // Animar sprite quando se move
            if (hasMoved) {
                enemy.animationTimer++;
                if (enemy.animationTimer >= 20) { // Trocar sprite a cada 20 frames (mais visível)
                    enemy.spriteFrame = enemy.spriteFrame === 0 ? 1 : 0;
                    enemy.animationTimer = 0;
                }
            } else {
                // Se não está se movendo, manter o frame atual por um tempo antes de voltar ao padrão
                if (enemy.animationTimer > 0) {
                    enemy.animationTimer--;
                } else {
                    enemy.spriteFrame = 0;
                }
            }
            
            if (distance < 0.3 && this.player.invulnerable === 0) {
                this.player.health -= enemy.damage;
                this.player.invulnerable = 60;
                this.enemies.splice(i, 1);
            }
        }
    }
    
    // No more periodic enemy spawning - enemies are placed at stage start
    
    // Shooting mechanics
    shoot() {
        if (this.weapon.shootCooldown > 0) return;
        
        if (this.sounds.gunshot) {
            this.sounds.gunshot.currentTime = 0;
            this.sounds.gunshot.play().catch(e => console.log('Audio play failed:', e));
        }
        
        this.weapon.shootCooldown = 15;
        this.weapon.muzzleFlash = 5;
        this.weapon.recoilFrame = 8;
        
        this.weapon.isAnimating = true;
        this.weapon.currentFrame = 1;
        this.weapon.animationTimer = 0;
        
        const centerTolerance = 0.4;
        
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            const dx = enemy.x - this.player.x;
            const dy = enemy.y - this.player.y;
            const angleToEnemy = Math.atan2(dy, dx);
            
            let angleDiff = angleToEnemy - this.player.angle;
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            if (Math.abs(angleDiff) < centerTolerance) {
                if (this.hasLineOfSight(this.player.x, this.player.y, enemy.x, enemy.y)) {
                    enemy.health--;
                    
                    if (enemy.health <= 0) {
                        // Delay de 200ms entre o som do tiro e o som de morte
                        setTimeout(() => {
                            if (this.sounds.enemyDeath) {
                                this.sounds.enemyDeath.currentTime = 0;
                                this.sounds.enemyDeath.play().catch(e => console.log('Audio play failed:', e));
                            }
                        }, 200);
                        
                        this.enemies.splice(i, 1);
                        this.score += enemy.type === 'green' ? 200 : 100;
                    } else {
                        enemy.damaged = 10;
                        // Som de acerto (mais suave) com delay menor
                        setTimeout(() => {
                            if (this.sounds.enemyDeath) {
                                const hitSound = this.sounds.enemyDeath.cloneNode();
                                hitSound.volume = 0.2; // Volume mais baixo para acerto
                                hitSound.currentTime = 0;
                                hitSound.play().catch(e => console.log('Audio play failed:', e));
                            }
                        }, 100);
                    }
                    
                    break;
                }
            }
        }
    }
    
    // Check line of sight
    hasLineOfSight(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const steps = Math.floor(distance * 10);
        
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = x1 + dx * t;
            const y = y1 + dy * t;
            
            if (this.isWall(x, y)) {
                return false;
            }
        }
        
        return true;
    }
    
    // Check if player reached exit
    checkExit() {
        const dx = this.player.x - this.exit.x;
        const dy = this.player.y - this.exit.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 0.5) {
            this.nextStage();
        }
    }
    
    // Advance to next stage
    nextStage() {
        this.currentStage++;
        this.score += 1000;
        
        // Reset player keys
        this.player.keys = {
            red: false,
            yellow: false,
            blue: false
        };
        
        // Restore some health
        this.player.health = Math.min(100, this.player.health + 30);
        
        // Generate new map
        this.generateProceduralMap();
        
        this.showStageMessage();
    }
    
    // Show stage transition message
    showStageMessage() {
        const msg = document.createElement('div');
        msg.style.position = 'absolute';
        msg.style.top = '50%';
        msg.style.left = '50%';
        msg.style.transform = 'translate(-50%, -50%)';
        msg.style.color = '#790ECB';
        msg.style.fontSize = '48px';
        msg.style.fontWeight = 'bold';
        msg.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        msg.style.zIndex = '200';
        msg.textContent = `ESTÁGIO ${this.currentStage}`;
        
        document.getElementById('gameContainer').appendChild(msg);
        
        setTimeout(() => {
            if (msg.parentNode) {
                msg.parentNode.removeChild(msg);
            }
        }, 2000);
    }

    
    // Update HUD display
    updateHUD() {
        document.getElementById('healthDisplay').textContent = Math.max(0, this.player.health);
        document.getElementById('scoreDisplay').textContent = this.score;
        document.getElementById('levelDisplay').textContent = this.currentStage;
    }
    
    // Game over
    gameOver() {
        this.gameState = 'gameOver';
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        document.exitPointerLock();
    }
    
    // Render the game
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.gameState !== 'playing') return;
        
        this.renderRaycasting();
        this.renderMinimap();
        this.renderWeapon();
        this.renderCrosshair();
        this.renderInteractionPrompt();
    }
    
    // Raycasting renderer
    renderRaycasting() {
        const fov = Math.PI / 3;
        const numRays = this.width;
        const rayAngleStep = fov / numRays;
        
        for (let i = 0; i < numRays; i++) {
            const rayAngle = this.player.angle - fov/2 + i * rayAngleStep;
            const distance = this.castRay(rayAngle);
            
            // Calculate wall height
            const wallHeight = (this.height / distance) * 0.6;
            const wallTop = (this.height - wallHeight) / 2;
            
            // Wall color based on distance (marrom kaki)
            const brightness = Math.max(0.1, 1 - distance / 15);
            const wallColor = `rgb(${Math.floor(139 * brightness)}, ${Math.floor(119 * brightness)}, ${Math.floor(101 * brightness)})`;
            
            // Draw wall slice
            this.ctx.fillStyle = wallColor;
            this.ctx.fillRect(i, wallTop, 1, wallHeight);
            
            // Draw floor
            this.ctx.fillStyle = '#333';
            this.ctx.fillRect(i, wallTop + wallHeight, 1, this.height - (wallTop + wallHeight));
            
            // Draw ceiling
            this.ctx.fillStyle = '#111';
            this.ctx.fillRect(i, 0, 1, wallTop);
        }
        
        // Render doors
        this.renderDoors();
        
        // Render enemies
        this.renderEnemies();
        
        // Render keys
        this.renderKeys();
        
        // Render exit
        this.renderExit();
    }
    
    // Cast a ray and return distance to wall
    castRay(angle) {
        const rayDirX = Math.cos(angle);
        const rayDirY = Math.sin(angle);
        
        let rayX = this.player.x;
        let rayY = this.player.y;
        
        const stepSize = 0.02;
        let distance = 0;
        
        while (distance < 20) {
            rayX += rayDirX * stepSize;
            rayY += rayDirY * stepSize;
            distance += stepSize;
            
            if (this.isWall(rayX, rayY)) {
                return distance;
            }
        }
        
        return 20;
    }
    
    // Render doors in 3D view
    renderDoors() {
        // Render colored doors (key-locked)
        for (const color in this.coloredDoors) {
            const door = this.coloredDoors[color];
            
            // Skip if door is permanently open
            if (door.permanentlyOpen) continue;
            
            const dx = door.x - this.player.x;
            const dy = door.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 15) continue;
            
            const angleToObject = Math.atan2(dy, dx);
            let angleDiff = angleToObject - this.player.angle;
            
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            if (Math.abs(angleDiff) < Math.PI/2) {
                const screenX = (angleDiff / (Math.PI/3)) * (this.width/2) + this.width/2;
                const objectSize = Math.max(20, 300 / distance);
                
                // Door color
                const colors = {
                    red: '#ff0000',
                    yellow: '#ffff00',
                    blue: '#0000ff'
                };
                
                // Calculate door visibility based on opening progress
                const doorAlpha = 1 - door.openProgress;
                
                // Draw door with sliding effect
                const slideOffset = door.openProgress * objectSize;
                
                this.ctx.fillStyle = colors[color];
                this.ctx.globalAlpha = doorAlpha;
                this.ctx.fillRect(
                    screenX - objectSize/2 + slideOffset,
                    this.height/2 - objectSize,
                    objectSize,
                    objectSize * 2
                );
                this.ctx.globalAlpha = 1;
                
                // Draw lock icon and interaction prompt
                if (!door.open) {
                    this.ctx.fillStyle = '#ffffff';
                    this.ctx.font = `${objectSize/2}px Arial`;
                    this.ctx.textAlign = 'center';
                    this.ctx.fillText('🔒', screenX, this.height/2);
                    
                    // Show interaction prompt if this is the nearest door
                    if (this.nearestColoredDoor && this.nearestColoredDoor.color === color) {
                        this.ctx.fillStyle = this.player.keys[color] ? '#00ff00' : '#ff0000';
                        this.ctx.font = 'bold 16px Courier New';
                        this.ctx.fillText('[E] Interagir', screenX, this.height/2 + objectSize + 20);
                    }
                    
                    this.ctx.textAlign = 'left';
                }
            }
        }
        
        // Render common doors (automatic)
        for (const door of this.commonDoors) {
            const dx = door.x - this.player.x;
            const dy = door.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 15) continue;
            
            const angleToObject = Math.atan2(dy, dx);
            let angleDiff = angleToObject - this.player.angle;
            
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            if (Math.abs(angleDiff) < Math.PI/2) {
                const screenX = (angleDiff / (Math.PI/3)) * (this.width/2) + this.width/2;
                const objectSize = Math.max(20, 300 / distance);
                
                // Calculate door visibility based on opening progress
                const doorAlpha = 1 - door.openProgress * 0.8; // Common doors fade more
                
                if (doorAlpha > 0.1) { // Only render if somewhat visible
                    // Draw door with sliding effect
                    const slideOffset = door.openProgress * objectSize;
                    
                    this.ctx.fillStyle = '#666666'; // Gray for common doors
                    this.ctx.globalAlpha = doorAlpha;
                    this.ctx.fillRect(
                        screenX - objectSize/2 + slideOffset,
                        this.height/2 - objectSize,
                        objectSize,
                        objectSize * 2
                    );
                    this.ctx.globalAlpha = 1;
                }
            }
        }
    }
    
    // Render keys in 3D view
    renderKeys() {
        for (const color in this.keys) {
            const key = this.keys[color];
            
            if (key.collected) continue;
            
            const dx = key.x - this.player.x;
            const dy = key.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 15) continue;
            
            const angleToObject = Math.atan2(dy, dx);
            let angleDiff = angleToObject - this.player.angle;
            
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            if (Math.abs(angleDiff) < Math.PI/2) {
                const screenX = (angleDiff / (Math.PI/3)) * (this.width/2) + this.width/2;
                const objectSize = Math.max(15, 150 / distance);
                
                // Floating animation
                const floatOffset = Math.sin(this.frameCount * 0.1) * 10;
                
                // Key color
                const colors = {
                    red: '#ff0000',
                    yellow: '#ffff00',
                    blue: '#0000ff'
                };
                
                // Draw key glow
                this.ctx.fillStyle = colors[color];
                this.ctx.globalAlpha = 0.3;
                this.ctx.beginPath();
                this.ctx.arc(screenX, this.height/2 + floatOffset, objectSize * 1.5, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.globalAlpha = 1;
                
                // Draw key
                this.ctx.fillStyle = colors[color];
                this.ctx.font = `${objectSize}px Arial`;
                this.ctx.textAlign = 'center';
                this.ctx.fillText('🔑', screenX, this.height/2 + floatOffset);
                this.ctx.textAlign = 'left';
            }
        }
    }
    
    // Render enemies in 3D view
    renderEnemies() {
        // Debug: verificar se há inimigos
        if (this.frameCount % 120 === 0 && this.enemies.length > 0) {
            console.log('Inimigos ativos:', this.enemies.length, 'Sprites carregados:', this.monsterSpritesLoaded);
        }
        
        for (const enemy of this.enemies) {
            const dx = enemy.x - this.player.x;
            const dy = enemy.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 15) continue;
            
            // Verificar se há linha de visão (não pode ver através das paredes)
            if (!this.hasLineOfSight(this.player.x, this.player.y, enemy.x, enemy.y)) continue;
            
            const angleToEnemy = Math.atan2(dy, dx);
            let angleDiff = angleToEnemy - this.player.angle;
            
            // Normalize angle
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            // Check if enemy is in view
            if (Math.abs(angleDiff) < Math.PI/2) {
                const screenX = (angleDiff / (Math.PI/3)) * (this.width/2) + this.width/2;
                const enemySize = Math.max(10, 200 / distance);
                
                // Enemy color based on type and state
                let enemyColor;
                if (enemy.damaged > 0) {
                    enemyColor = '#fff';
                } else if (enemy.type === 'green') {
                    enemyColor = enemy.canSeePlayer ? '#ff0000' : '#00ff00';
                } else {
                    enemyColor = enemy.canSeePlayer ? '#ff0000' : '#ff4444';
                }
                
                // Draw enemy sprite
                if (this.monsterSpritesLoaded >= 2) {
                    const spriteImg = this.monsterSprites[enemy.spriteFrame];
                    if (spriteImg) {
                        // Debug: confirmar que está renderizando sprite
                        if (this.frameCount % 120 === 0) {
                            console.log('Renderizando sprite frame:', enemy.spriteFrame);
                        }

                        // Desenhar sprite do monstro com melhor qualidade
                        this.ctx.save();
                        
                        const spriteWidth = enemySize;
                        const spriteHeight = enemySize;
                        
                        // Aplicar filtros baseados no estado
                        if (enemy.damaged > 0) {
                            // Flash branco para dano
                            this.ctx.filter = 'brightness(300%) saturate(0%)';
                        } else if (enemy.canSeePlayer) {
                            // Tint vermelho para alerta
                            this.ctx.filter = 'hue-rotate(0deg) saturate(150%) brightness(120%)';
                        } else if (enemy.type === 'green') {
                            // Tint verde para inimigos verdes
                            this.ctx.filter = 'hue-rotate(120deg) saturate(120%)';
                        } else {
                            // Normal
                            this.ctx.filter = 'none';
                        }
                        
                        // Melhorar qualidade da imagem
                        this.ctx.imageSmoothingEnabled = true;
                        this.ctx.imageSmoothingQuality = 'high';
                        
                        // Desenhar sprite do monstro
                        this.ctx.drawImage(
                            spriteImg,
                            screenX - spriteWidth/2,
                            this.height/2 - spriteHeight/2,
                            spriteWidth,
                            spriteHeight
                        );
                        
                        this.ctx.restore();
                    }
                } else {
                    // Fallback para círculo se sprites não carregaram
                    this.ctx.fillStyle = enemyColor;
                    this.ctx.beginPath();
                    this.ctx.arc(screenX, this.height/2, enemySize/2, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        }
    }
    
    // Render exit portal
    renderExit() {
        const dx = this.exit.x - this.player.x;
        const dy = this.exit.y - this.player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 25) return; // Aumentar distância de visibilidade da saída
        
        // No modo guiado, sempre mostrar a saída se estiver próximo (para debug)
        const hasLineOfSight = this.hasLineOfSight(this.player.x, this.player.y, this.exit.x, this.exit.y);
        
        // Se não há linha de visão no modo guiado e está próximo, mostrar mesmo assim (mais transparente)
        if (!hasLineOfSight && this.gameMode === 'guided' && distance > 5) return;
        if (!hasLineOfSight && this.gameMode === 'random') return;
        
        const angleToExit = Math.atan2(dy, dx);
        let angleDiff = angleToExit - this.player.angle;
        
        while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
        while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
        
        if (Math.abs(angleDiff) < Math.PI/2) {
            const screenX = (angleDiff / (Math.PI/3)) * (this.width/2) + this.width/2;
            const exitSize = Math.max(40, 400 / distance); // Maior e mais visível
            
            // Portal físico com bordas sólidas
            const pulse = Math.sin(this.frameCount * 0.15) * 0.4 + 0.6;
            const glow = Math.sin(this.frameCount * 0.08) * 0.2 + 0.8;
            
            // No modo guiado, tornar mais visível se não há linha de visão
            const alpha = (!hasLineOfSight && this.gameMode === 'guided') ? 0.6 : 1.0;
            
            // Borda externa escura (estrutura física)
            this.ctx.fillStyle = `rgba(68, 68, 68, ${alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(screenX, this.height/2, exitSize/2 + 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Borda interna metálica
            this.ctx.fillStyle = `rgba(136, 136, 136, ${alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(screenX, this.height/2, exitSize/2 + 4, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Portal principal amarelo brilhante
            this.ctx.fillStyle = `rgba(255, 255, 0, ${pulse * alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(screenX, this.height/2, exitSize/2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Centro do portal (mais brilhante)
            this.ctx.fillStyle = `rgba(255, 255, 150, ${glow * alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(screenX, this.height/2, exitSize/3, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Núcleo central super brilhante
            this.ctx.fillStyle = `rgba(255, 255, 255, ${pulse * 0.8 * alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(screenX, this.height/2, exitSize/6, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Efeito de partículas ao redor
            for (let i = 0; i < 8; i++) {
                const angle = (this.frameCount * 0.02 + i * Math.PI / 4) % (Math.PI * 2);
                const sparkX = screenX + Math.cos(angle) * (exitSize/2 + 15);
                const sparkY = this.height/2 + Math.sin(angle) * (exitSize/2 + 15);
                const sparkSize = Math.sin(this.frameCount * 0.1 + i) * 3 + 4;
                
                this.ctx.fillStyle = `rgba(255, 255, 0, ${(Math.sin(this.frameCount * 0.1 + i) * 0.5 + 0.5) * alpha})`;
                this.ctx.beginPath();
                this.ctx.arc(sparkX, sparkY, sparkSize, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // Texto indicativo quando próximo
            if (distance < 3) {
                this.ctx.fillStyle = '#ffff00';
                this.ctx.font = 'bold 16px Courier New';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('SAÍDA', screenX, this.height/2 + exitSize/2 + 25);
                this.ctx.textAlign = 'left';
            }
        }
    }
    
    // Render minimap
    renderMinimap() {
        const minimapSize = 120;
        const minimapX = this.width - minimapSize - 10;
        const minimapY = 10;
        const scale = minimapSize / Math.max(this.mapWidth, this.mapHeight);
        
        // Minimap background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(minimapX, minimapY, minimapSize, minimapSize);
        
        // Draw map
        for (let y = 0; y < this.mapHeight; y++) {
            for (let x = 0; x < this.mapWidth; x++) {
                if (this.map[y][x] === 1) {
                    this.ctx.fillStyle = '#666';
                    this.ctx.fillRect(
                        minimapX + x * scale,
                        minimapY + y * scale,
                        scale, scale
                    );
                }
            }
        }
        
        // Draw doors
        const doorColors = {
            red: '#ff0000',
            yellow: '#ffff00',
            blue: '#0000ff'
        };
        
        // Draw colored doors (key-locked)
        for (const color in this.coloredDoors) {
            const door = this.coloredDoors[color];
            if (!door.permanentlyOpen) {
                this.ctx.fillStyle = doorColors[color];
                this.ctx.fillRect(
                    minimapX + (door.x - 0.3) * scale,
                    minimapY + (door.y - 0.3) * scale,
                    scale * 0.6,
                    scale * 0.6
                );
            }
        }
        
        // Draw common doors (automatic)
        for (const door of this.commonDoors) {
            if (door.openProgress < 0.5) { // Only show when mostly closed
                this.ctx.fillStyle = '#888888';
                this.ctx.fillRect(
                    minimapX + (door.x - 0.2) * scale,
                    minimapY + (door.y - 0.2) * scale,
                    scale * 0.4,
                    scale * 0.4
                );
            }
        }
        
        // Draw keys
        for (const color in this.keys) {
            const key = this.keys[color];
            if (!key.collected) {
                this.ctx.fillStyle = doorColors[color];
                this.ctx.beginPath();
                this.ctx.arc(
                    minimapX + key.x * scale,
                    minimapY + key.y * scale,
                    2, 0, Math.PI * 2
                );
                this.ctx.fill();
            }
        }
        
        // Draw exit
        this.ctx.fillStyle = '#00ff00';
        this.ctx.beginPath();
        this.ctx.arc(
            minimapX + this.exit.x * scale,
            minimapY + this.exit.y * scale,
            3, 0, Math.PI * 2
        );
        this.ctx.fill();
        
        // Draw enemies
        for (const enemy of this.enemies) {
            this.ctx.fillStyle = enemy.type === 'green' ? '#00ff00' : '#ff0000';
            this.ctx.beginPath();
            this.ctx.arc(
                minimapX + enemy.x * scale,
                minimapY + enemy.y * scale,
                2, 0, Math.PI * 2
            );
            this.ctx.fill();
        }
        
        // Draw player
        this.ctx.fillStyle = '#790ECB';
        this.ctx.beginPath();
        this.ctx.arc(
            minimapX + this.player.x * scale,
            minimapY + this.player.y * scale,
            3, 0, Math.PI * 2
        );
        this.ctx.fill();
        
        // Draw player direction
        const dirLength = 8;
        this.ctx.strokeStyle = '#790ECB';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(
            minimapX + this.player.x * scale,
            minimapY + this.player.y * scale
        );
        this.ctx.lineTo(
            minimapX + this.player.x * scale + Math.cos(this.player.angle) * dirLength,
            minimapY + this.player.y * scale + Math.sin(this.player.angle) * dirLength
        );
        this.ctx.stroke();
        
        // Draw key inventory
        let keyY = minimapY + minimapSize + 10;
        this.ctx.font = 'bold 14px Courier New';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText('Chaves:', minimapX, keyY);
        
        keyY += 20;
        for (const color in this.player.keys) {
            if (this.player.keys[color]) {
                this.ctx.fillStyle = doorColors[color];
                this.ctx.fillText(`🔑 ${color.toUpperCase()}`, minimapX, keyY);
                keyY += 18;
            }
        }
    }
    
    // Render weapon
    renderWeapon() {
        if (this.weaponSpritesLoaded < 4) return;
        
        const weaponImg = this.weaponSprites[this.weapon.currentFrame];
        if (!weaponImg) return;
        
        const weaponWidth = 200;
        const weaponHeight = 150;
        const weaponX = this.width - weaponWidth - 20;
        let weaponY = this.height - weaponHeight - 100;
        
        // Recoil effect
        if (this.weapon.recoilFrame > 0) {
            weaponY -= this.weapon.recoilFrame * 2;
        }
        
        this.ctx.drawImage(weaponImg, weaponX, weaponY, weaponWidth, weaponHeight);
        
        // Muzzle flash
        if (this.weapon.muzzleFlash > 0) {
            this.ctx.fillStyle = `rgba(255, 255, 0, ${this.weapon.muzzleFlash / 5})`;
            this.ctx.beginPath();
            this.ctx.arc(weaponX + weaponWidth/2, weaponY + 20, 30, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    // Render crosshair
    renderCrosshair() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const crosshairLength = 20;
        const crosshairGap = 6;
        const lineWidth = 3;
        
        this.ctx.fillStyle = '#00ff00'; // Verde brilhante como na imagem
        
        // Linha horizontal esquerda
        this.ctx.fillRect(
            centerX - crosshairLength - crosshairGap, 
            centerY - lineWidth/2, 
            crosshairLength, 
            lineWidth
        );
        
        // Linha horizontal direita
        this.ctx.fillRect(
            centerX + crosshairGap, 
            centerY - lineWidth/2, 
            crosshairLength, 
            lineWidth
        );
        
        // Linha vertical superior
        this.ctx.fillRect(
            centerX - lineWidth/2, 
            centerY - crosshairLength - crosshairGap, 
            lineWidth, 
            crosshairLength
        );
        
        // Linha vertical inferior
        this.ctx.fillRect(
            centerX - lineWidth/2, 
            centerY + crosshairGap, 
            lineWidth, 
            crosshairLength
        );
    }
    
    // Render interaction prompt for colored doors
    renderInteractionPrompt() {
        if (!this.interactionPromptVisible || !this.nearestColoredDoor) return;
        
        const { color, door, distance } = this.nearestColoredDoor;
        
        // Position at bottom center of screen
        const promptX = this.width / 2;
        const promptY = this.height - 150;
        
        // Background box
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(promptX - 150, promptY - 40, 300, 80);
        
        // Border
        const doorColors = {
            red: '#ff0000',
            yellow: '#ffff00',
            blue: '#0000ff'
        };
        
        this.ctx.strokeStyle = doorColors[color];
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(promptX - 150, promptY - 40, 300, 80);
        
        // Door name
        this.ctx.fillStyle = doorColors[color];
        this.ctx.font = 'bold 20px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Porta ${color.toUpperCase()}`, promptX, promptY - 10);
        
        // Interaction text
        if (this.player.keys[color]) {
            this.ctx.fillStyle = '#00ff00';
            this.ctx.font = 'bold 18px Courier New';
            this.ctx.fillText('[E] Abrir Porta', promptX, promptY + 20);
        } else {
            this.ctx.fillStyle = '#ff0000';
            this.ctx.font = 'bold 16px Courier New';
            this.ctx.fillText('🔒 Chave Necessária', promptX, promptY + 20);
        }
        
        this.ctx.textAlign = 'left';
    }
    

}

// Initialize game when page loads
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new KiroDoom();
});