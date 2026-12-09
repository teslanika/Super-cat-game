import Phaser from 'phaser';
import { buildTextures, TILE, T } from './art.js';
import { buildLevel1, WIDTH, GROUND_Y } from './level1.js';

const VIEW_W = 384;
const VIEW_H = 240;

const WALK = 100;
const RUN = 165;
const ACCEL = 650;
const JUMP = 360;
const JUMP_CUT = 120;
const STOMP_BOUNCE = 230;
const SHELL_SPEED = 190;

const SOLID = [
    T.GRASS, T.DIRT, T.BRICK, T.BONUS, T.USED, T.STONE,
    T.STUMP_TOP_L, T.STUMP_TOP_R, T.STUMP_L, T.STUMP_R
];

const TEXT = {
    fontFamily: 'monospace',
    fontSize: '10px',
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#1b1b2f',
    strokeThickness: 3
};

export class GameScene extends Phaser.Scene
{
    constructor ()
    {
        super('Game');
    }

    create ()
    {
        buildTextures(this);
        this.makeAnims();

        if (this.registry.get('lives') === undefined) { this.resetRun(); }

        this.level = buildLevel1();
        this.worldW = WIDTH * TILE;

        this.dead = false;
        this.won = false;
        this.winPhase = null;
        this.big = false;
        this.invulnUntil = 0;
        this.jumping = false;
        this.jumpHeld = false;
        this.headHit = false;
        this.touch = { left: false, right: false, jump: false };

        this.addBackground();
        this.addMap();
        this.addGoal();
        this.addPickups();
        this.addEnemies();
        this.addPlayer();
        this.addHud();
        this.addInput();

        this.physics.world.setBounds(0, 0, this.worldW, VIEW_H + 120);
        this.physics.world.setBoundsCollision(true, true, false, false);

        const cam = this.cameras.main;

        cam.setBackgroundColor('#8fd3ff');
        cam.setBounds(0, 0, this.worldW, VIEW_H);
        cam.startFollow(this.player, true, 0.2, 0);
        cam.fadeIn(300);
    }

    resetRun ()
    {
        this.registry.set('score', 0);
        this.registry.set('coins', 0);
        this.registry.set('lives', 3);
    }

    // ------------------------------------------------------------------ setup

    makeAnims ()
    {
        const anim = (key, texture, frames, frameRate, repeat = -1) =>
        {
            if (this.anims.exists(key)) { return; }

            this.anims.create({
                key,
                frames: this.anims.generateFrameNumbers(texture, { frames }),
                frameRate,
                repeat
            });
        };

        anim('cat-walk', 'cat', [ 1, 0, 2, 0 ], 12);
        anim('catBig-walk', 'catBig', [ 1, 0, 2, 0 ], 12);
        anim('nut-walk', 'nut', [ 0, 1 ], 5);
        anim('turtle-walk', 'turtle', [ 0, 1 ], 4);
        anim('coin-spin', 'coin', [ 0, 1, 2, 1 ], 8);
    }

    addBackground ()
    {
        for (let x = 10, i = 0; x < this.worldW * 0.3 + VIEW_W + 60; x += 115, i++)
        {
            this.add.image(x, 14 + (i * 37) % 52, 'cloud').setOrigin(0, 0).setScrollFactor(0.3, 0).setDepth(0);
        }

        for (let x = -30; x < this.worldW * 0.6 + VIEW_W + 60; x += 220)
        {
            this.add.image(x, GROUND_Y * TILE, 'hill').setOrigin(0, 1).setScrollFactor(0.6, 1).setDepth(1);
        }

        this.level.decor.bushes.forEach((b) =>
        {
            this.add.image(b.x * TILE, GROUND_Y * TILE, 'bush').setOrigin(0, 1).setDepth(5);
        });

        this.add.text(3 * TILE, 6 * TILE, '← →  move     ↑ / SPACE  jump     SHIFT  run', TEXT)
            .setDepth(6)
            .setAlpha(0.9);
    }

    addMap ()
    {
        this.map = this.make.tilemap({ data: this.level.tiles, tileWidth: TILE, tileHeight: TILE });

        const tileset = this.map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0);

        this.layer = this.map.createLayer(0, tileset, 0, 0).setDepth(10);
        this.layer.setCollision(SOLID);
    }

    addGoal ()
    {
        const { flag, house } = this.level;

        this.poleX = flag.x * TILE + 8;
        this.poleTop = 2 * TILE;
        this.poleBottom = flag.baseY * TILE;

        const g = this.add.graphics().setDepth(9);

        g.fillStyle(0x1b1b2f).fillRect(this.poleX - 1, this.poleTop, 3, this.poleBottom - this.poleTop);
        g.fillStyle(0xe8e8f0).fillRect(this.poleX, this.poleTop, 1, this.poleBottom - this.poleTop);
        g.fillStyle(0x1b1b2f).fillRect(this.poleX - 3, this.poleTop - 6, 7, 7);
        g.fillStyle(0xffd23f).fillRect(this.poleX - 2, this.poleTop - 5, 5, 5);

        this.flag = this.add.image(this.poleX + 2, this.poleTop + 2, 'flag').setOrigin(0, 0).setDepth(9);

        this.flagZone = this.add.zone(this.poleX, this.poleTop - 8, 6, this.poleBottom - this.poleTop + 8).setOrigin(0.5, 0);
        this.physics.add.existing(this.flagZone, true);

        this.doorX = house.x * TILE + 32;
        this.add.image(house.x * TILE, GROUND_Y * TILE, 'house').setOrigin(0, 1).setDepth(5);
    }

    addPickups ()
    {
        this.coins = this.physics.add.group({ allowGravity: false, immovable: true });

        this.level.coins.forEach((c) =>
        {
            const coin = this.coins.create(c.x * TILE + 8, c.y * TILE + 8, 'coin', 0).setDepth(20);

            coin.body.setSize(8, 12);
            coin.play('coin-spin');
        });

        this.items = this.physics.add.group();
    }

    addEnemies ()
    {
        this.enemies = this.physics.add.group();

        this.level.enemies.forEach((e) =>
        {
            const sprite = this.enemies.create(e.x * TILE + 8, (e.y + 1) * TILE, e.kind, 0);

            sprite.setOrigin(0.5, 1).setDepth(20);
            sprite.kind = e.kind;
            sprite.state = 'walk';
            sprite.dir = -1;
            sprite.awake = false;
            sprite.speed = e.kind === 'nut' ? 30 : 24;
            sprite.safeUntil = 0;

            if (e.kind === 'nut') { sprite.body.setSize(12, 14, false).setOffset(2, 2); }
            else { sprite.body.setSize(14, 9, false).setOffset(1, 7); }

            sprite.play(`${e.kind}-walk`);
        });
    }

    addPlayer ()
    {
        const { start } = this.level;

        this.player = this.physics.add.sprite(start.x * TILE + 8, (start.y + 1) * TILE, 'cat', 0);
        this.player.setOrigin(0.5, 1).setDepth(30);
        this.player.setCollideWorldBounds(true);
        this.player.body.setMaxVelocity(RUN, 600);
        this.setPlayerSize(false);

        this.physics.add.collider(this.player, this.layer);
        this.physics.add.collider(this.enemies, this.layer);
        this.physics.add.collider(this.items, this.layer);
        this.physics.add.collider(this.enemies, this.enemies,
            (a, b) => this.enemiesBump(a, b),
            (a, b) => this.enemiesMayCollide(a, b));

        this.physics.add.overlap(this.player, this.enemies, (_p, e) => this.touchEnemy(e));
        this.physics.add.overlap(this.player, this.coins, (_p, c) => this.collectCoin(c));
        this.physics.add.overlap(this.player, this.items, (_p, m) => this.eatMushroom(m));
        this.physics.add.overlap(this.player, this.flagZone, () => this.reachFlag());
    }

    addHud ()
    {
        this.hud = this.add.text(6, 4, '', TEXT).setScrollFactor(0).setDepth(100);

        const title = this.add.text(VIEW_W / 2, 52, 'SUPER CAT\nLEVEL 1 · MEADOW RUN', { ...TEXT, fontSize: '14px', align: 'center' })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(100);

        this.tweens.add({ targets: title, alpha: 0, delay: 1400, duration: 600, onComplete: () => title.destroy() });
    }

    addInput ()
    {
        this.keys = this.input.keyboard.addKeys({
            left: 'LEFT', right: 'RIGHT', up: 'UP', a: 'A', d: 'D', w: 'W',
            space: 'SPACE', z: 'Z', shift: 'SHIFT', x: 'X', enter: 'ENTER', r: 'R'
        });

        if (this.sys.game.device.input.touch) { this.addTouchControls(); }
    }

    addTouchControls ()
    {
        this.input.addPointer(2);

        const button = (x, label, key) =>
        {
            const pad = this.add.circle(x, VIEW_H - 28, 18, 0xffffff, 0.25)
                .setStrokeStyle(2, 0x1b1b2f, 0.6)
                .setScrollFactor(0)
                .setDepth(200)
                .setInteractive();

            this.add.text(x, VIEW_H - 28, label, { ...TEXT, fontSize: '14px' }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

            pad.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { this.touch[key] = true; });
            pad.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => { this.touch[key] = false; });
            pad.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OUT, () => { this.touch[key] = false; });
        };

        button(30, '◀', 'left');
        button(76, '▶', 'right');
        button(VIEW_W - 30, '▲', 'jump');
    }

    // ------------------------------------------------------------------ loop

    update ()
    {
        this.updateHud();

        if (this.won)
        {
            this.updateWin();

            return;
        }

        if (this.dead)
        {
            return;
        }

        this.updatePlayer();
        this.updateEnemies();
        this.updateItems();

        if (this.player.y > VIEW_H + 40) { this.die(true); }
    }

    updateHud ()
    {
        const r = this.registry;
        const score = String(r.get('score')).padStart(6, '0');
        const coins = String(r.get('coins')).padStart(2, '0');

        this.hud.setText(`SCORE ${score}   COINS x${coins}   LIVES ${r.get('lives')}   LEVEL 1`);
    }

    updatePlayer ()
    {
        const k = this.keys;
        const body = this.player.body;
        const left = k.left.isDown || k.a.isDown || this.touch.left;
        const right = k.right.isDown || k.d.isDown || this.touch.right;
        const jump = k.up.isDown || k.w.isDown || k.space.isDown || k.z.isDown || this.touch.jump;
        const run = k.shift.isDown || k.x.isDown;
        const onFloor = body.blocked.down;
        const max = run ? RUN : WALK;
        const vx = body.velocity.x;

        if (left && !right)
        {
            body.setAccelerationX(vx > 0 && onFloor ? -ACCEL * 2 : -ACCEL);
            this.player.setFlipX(true);
        }
        else if (right && !left)
        {
            body.setAccelerationX(vx < 0 && onFloor ? ACCEL * 2 : ACCEL);
            this.player.setFlipX(false);
        }
        else
        {
            body.setAccelerationX(0);
        }

        body.setDragX(onFloor ? 900 : 150);

        if (Math.abs(body.velocity.x) > max)
        {
            body.velocity.x = Phaser.Math.Linear(body.velocity.x, Math.sign(body.velocity.x) * max, 0.15);
        }

        // Jump on press, a shorter hop when released early
        if (jump && !this.jumpHeld && onFloor)
        {
            body.setVelocityY(-(JUMP + Math.abs(body.velocity.x) * 0.12));
            this.jumping = true;
        }

        if (!jump && this.jumping && body.velocity.y < -JUMP_CUT)
        {
            body.setVelocityY(-JUMP_CUT);
        }

        if (onFloor && body.velocity.y >= 0) { this.jumping = false; }

        this.jumpHeld = jump;

        // Bonk a block from below
        if (body.blocked.up && !this.headHit)
        {
            this.headHit = true;
            this.bumpAbove();
        }
        else if (!body.blocked.up)
        {
            this.headHit = false;
        }

        // Animation
        const tex = this.big ? 'catBig' : 'cat';

        if (!onFloor)
        {
            this.showFrame(3);
        }
        else if (Math.abs(body.velocity.x) > 8)
        {
            this.player.play(`${tex}-walk`, true);
            this.player.anims.timeScale = Phaser.Math.Clamp(Math.abs(body.velocity.x) / WALK, 0.6, 1.8);
        }
        else
        {
            this.showFrame(0);
        }
    }

    showFrame (index)
    {
        this.player.anims.stop();
        this.player.setTexture(this.big ? 'catBig' : 'cat', index);
    }

    setPlayerSize (big)
    {
        this.big = big;

        const frame = Number(this.player.frame.name) || 0;

        this.player.anims.stop();
        this.player.setTexture(big ? 'catBig' : 'cat', frame);
        this.player.body.setSize(10, big ? 22 : 14, false).setOffset(3, 2);
    }

    updateEnemies ()
    {
        const cam = this.cameras.main;
        const wakeX = cam.scrollX + cam.width + 32;

        this.enemies.getChildren().slice().forEach((e) =>
        {
            if (!e.active) { return; }
            if (e.y > VIEW_H + 64) { e.destroy(); return; }
            if (e.state === 'dead') { return; }

            if (!e.awake)
            {
                if (e.x > wakeX) { return; }

                e.awake = true;
            }

            const b = e.body;

            if (b.blocked.left) { e.dir = 1; }
            else if (b.blocked.right) { e.dir = -1; }

            if (e.state === 'walk') { e.setVelocityX(e.dir * e.speed); }
            else if (e.state === 'shellMove') { e.setVelocityX(e.dir * SHELL_SPEED); }
            else { e.setVelocityX(0); }

            if (e.kind === 'turtle') { e.setFlipX(e.dir < 0); }
        });
    }

    updateItems ()
    {
        this.items.getChildren().slice().forEach((m) =>
        {
            if (!m.body || !m.body.enable) { return; }
            if (m.y > VIEW_H + 64) { m.destroy(); return; }

            if (m.body.blocked.left) { m.dir = 1; }
            else if (m.body.blocked.right) { m.dir = -1; }

            m.setVelocityX(55 * m.dir);
        });
    }

    // ------------------------------------------------------------------ blocks

    bumpAbove ()
    {
        const body = this.player.body;
        const y = body.top - 2;
        let tile = null;

        for (const x of [ body.center.x, body.left + 1, body.right - 1 ])
        {
            const t = this.layer.getTileAtWorldXY(x, y);

            if (t && t.collides) { tile = t; break; }
        }

        if (!tile) { return; }

        const { x: tx, y: ty } = tile;

        if (tile.index === T.BONUS)
        {
            const content = this.level.bonus.get(`${tx},${ty}`);

            this.layer.putTileAt(T.USED, tx, ty);
            this.bounceTile(tx, ty, T.USED);

            if (content === 'mushroom') { this.spawnMushroom(tx, ty); }
            else { this.popCoin(tx, ty); }
        }
        else if (tile.index === T.BRICK)
        {
            if (this.big) { this.breakBrick(tx, ty); }
            else { this.bounceTile(tx, ty, T.BRICK); }
        }
        else
        {
            return;
        }

        this.hitEnemiesOn(tx, ty);
    }

    bounceTile (tx, ty, index)
    {
        const tile = this.layer.getTileAt(tx, ty);

        if (tile) { tile.visible = false; }

        const img = this.add.image(tx * TILE + 8, ty * TILE + 8, 'tiles', index).setDepth(11);

        this.tweens.add({
            targets: img,
            y: img.y - 5,
            duration: 70,
            yoyo: true,
            onComplete: () =>
            {
                img.destroy();

                const t = this.layer.getTileAt(tx, ty);

                if (t) { t.visible = true; }
            }
        });
    }

    breakBrick (tx, ty)
    {
        this.layer.removeTileAt(tx, ty);

        const cx = tx * TILE + 8;
        const cy = ty * TILE + 8;

        [ [ -1, -230 ], [ 1, -230 ], [ -1, -160 ], [ 1, -160 ] ].forEach(([ dir, vy ]) =>
        {
            const piece = this.physics.add.image(cx + dir * 4, cy + (vy < -200 ? -4 : 4), 'debris').setDepth(40);

            piece.setVelocity(dir * 70, vy);
            piece.body.setAngularVelocity(dir * 540);
            this.time.delayedCall(1200, () => piece.destroy());
        });

        this.addScore(50);
    }

    popCoin (tx, ty)
    {
        const coin = this.add.sprite(tx * TILE + 8, ty * TILE - 8, 'coin').setDepth(9);

        coin.play('coin-spin');
        coin.anims.timeScale = 3;

        this.tweens.add({
            targets: coin,
            y: coin.y - 36,
            duration: 220,
            yoyo: true,
            onComplete: () => coin.destroy()
        });

        this.addCoin(coin.x, coin.y - 20);
    }

    spawnMushroom (tx, ty)
    {
        const m = this.items.create(tx * TILE + 8, (ty + 1) * TILE, 'mushroom').setOrigin(0.5, 1).setDepth(5);

        m.dir = 1;
        m.disableBody(false, false);

        this.tweens.add({
            targets: m,
            y: ty * TILE,
            duration: 650,
            onComplete: () =>
            {
                m.enableBody(true, m.x, m.y, true, true);
                m.body.setSize(14, 14, false).setOffset(1, 1);
                m.setDepth(25);
            }
        });
    }

    hitEnemiesOn (tx, ty)
    {
        const left = tx * TILE - 4;
        const right = (tx + 1) * TILE + 4;
        const top = ty * TILE;

        this.enemies.getChildren().slice().forEach((e) =>
        {
            if (e.state === 'dead') { return; }

            if (e.x > left && e.x < right && Math.abs(e.body.bottom - top) < 3)
            {
                this.flipKill(e);
                this.addScore(100, e.x, e.y - 16);
            }
        });
    }

    // ------------------------------------------------------------------ pickups

    collectCoin (coin)
    {
        this.addCoin(coin.x, coin.y - 8);
        coin.destroy();
    }

    addCoin (x, y)
    {
        const coins = this.registry.get('coins') + 1;

        if (coins >= 100)
        {
            this.registry.set('coins', 0);
            this.registry.inc('lives', 1);
            this.popup('1UP', x, y);
        }
        else
        {
            this.registry.set('coins', coins);
        }

        this.addScore(200);
    }

    eatMushroom (m)
    {
        if (this.dead || !m.body.enable) { return; }

        m.destroy();
        this.addScore(1000, this.player.x, this.player.y - 24);

        if (!this.big) { this.flicker(true); }
    }

    // Alternate between sizes, ending on the new one, with physics paused
    flicker (toBig)
    {
        this.physics.pause();

        let step = 0;

        this.time.addEvent({
            delay: 80,
            repeat: 6,
            callback: () =>
            {
                step++;
                this.setPlayerSize(step % 2 === 1 ? toBig : !toBig);

                if (step === 7) { this.physics.resume(); }
            }
        });
    }

    // ------------------------------------------------------------------ enemies

    touchEnemy (e)
    {
        if (this.dead || this.won || e.state === 'dead') { return; }

        const pb = this.player.body;
        const eb = e.body;
        const now = this.time.now;
        const stomp = pb.velocity.y > 0 && pb.bottom <= eb.top + Math.max(8, pb.velocity.y / 50);

        if (stomp)
        {
            if (e.kind === 'nut')
            {
                this.squash(e);
                this.addScore(100, e.x, e.y - 16);
            }
            else if (e.state === 'shell')
            {
                this.kickShell(e, this.player.x < e.x ? 1 : -1);
            }
            else
            {
                this.toShell(e);
                this.addScore(200, e.x, e.y - 16);
            }

            pb.setVelocityY(this.jumpHeld ? -JUMP * 0.9 : -STOMP_BOUNCE);
            this.jumping = this.jumpHeld;

            return;
        }

        if (e.state === 'shell')
        {
            this.kickShell(e, this.player.x < e.x ? 1 : -1);

            return;
        }

        if (now < e.safeUntil) { return; }

        this.hurt();
    }

    squash (e)
    {
        e.state = 'dead';
        e.anims.stop();
        e.setFrame(2);
        e.setVelocity(0, 0);
        e.body.enable = false;
        this.time.delayedCall(450, () => e.destroy());
    }

    toShell (e)
    {
        e.state = 'shell';
        e.anims.stop();
        e.setFrame(2);
        e.setVelocityX(0);
        e.body.setSize(12, 8, false).setOffset(2, 8);
        e.safeUntil = this.time.now + 250;

        // A turtle left alone climbs out of its shell after a while
        this.time.delayedCall(7000, () =>
        {
            if (e.active && e.state === 'shell')
            {
                e.state = 'walk';
                e.body.setSize(14, 9, false).setOffset(1, 7);
                e.play('turtle-walk');
            }
        });
    }

    kickShell (e, dir)
    {
        e.state = 'shellMove';
        e.dir = dir;
        e.awake = true;
        e.safeUntil = this.time.now + 250;
        this.addScore(100, e.x, e.y - 16);
    }

    flipKill (e)
    {
        e.state = 'dead';
        e.anims.stop();
        e.setFlipY(true);
        e.body.checkCollision.none = true;
        e.setVelocity((e.dir || 1) * 40, -200);
        this.time.delayedCall(1500, () => e.destroy());
    }

    enemiesMayCollide (a, b)
    {
        if (a.state === 'dead' || b.state === 'dead') { return false; }

        if (a.state === 'shellMove' && b.state !== 'shellMove')
        {
            this.flipKill(b);
            this.addScore(200, b.x, b.y - 16);

            return false;
        }

        if (b.state === 'shellMove' && a.state !== 'shellMove')
        {
            this.flipKill(a);
            this.addScore(200, a.x, a.y - 16);

            return false;
        }

        return true;
    }

    enemiesBump (a, b)
    {
        a.dir = a.x < b.x ? -1 : 1;
        b.dir = -a.dir;
    }

    // ------------------------------------------------------------------ player fate

    hurt ()
    {
        if (this.time.now < this.invulnUntil || this.dead || this.won) { return; }

        if (!this.big)
        {
            this.die(false);

            return;
        }

        this.invulnUntil = this.time.now + 2000;
        this.flicker(false);

        this.tweens.add({
            targets: this.player,
            alpha: 0.25,
            duration: 100,
            yoyo: true,
            repeat: 9,
            onComplete: () => this.player.setAlpha(1)
        });
    }

    die (fellInPit)
    {
        if (this.dead) { return; }

        this.dead = true;

        const p = this.player;

        p.body.setAcceleration(0, 0);
        this.cameras.main.stopFollow();

        if (!fellInPit)
        {
            this.showFrame(3);
            p.setFlipY(true);
            p.body.checkCollision.none = true;
            p.setCollideWorldBounds(false);
            p.setVelocity(0, -300);
        }

        this.registry.inc('lives', -1);

        this.time.delayedCall(fellInPit ? 1000 : 1800, () =>
        {
            if (this.registry.get('lives') > 0)
            {
                this.scene.restart();

                return;
            }

            this.endScreen('GAME OVER', 'press ENTER or tap to try again', () => this.resetRun());
        });
    }

    reachFlag ()
    {
        if (this.won || this.dead) { return; }

        this.won = true;
        this.winPhase = 'slide';

        const p = this.player;
        const heightBonus = Math.max(1, Math.round((this.poleBottom - p.y) / TILE)) * 400;

        this.addScore(heightBonus, this.poleX, p.y - 24);

        p.body.setAcceleration(0, 0);
        p.body.setVelocity(0, 0);
        p.body.setAllowGravity(false);
        p.x = this.poleX - 6;
        p.setFlipX(false);
        this.showFrame(3);

        const duration = Math.max(250, (this.poleBottom - p.y) * 6);

        this.tweens.add({ targets: this.flag, y: this.poleBottom - 12, duration });
        this.tweens.add({
            targets: p,
            y: this.poleBottom,
            duration,
            onComplete: () =>
            {
                p.x = this.poleX + 8;
                p.body.setAllowGravity(true);
                p.body.setDragX(0);
                this.winPhase = 'walk';
            }
        });
    }

    updateWin ()
    {
        if (this.winPhase !== 'walk') { return; }

        const p = this.player;

        p.setVelocityX(60);

        if (p.body.blocked.down) { p.play(`${this.big ? 'catBig' : 'cat'}-walk`, true); }
        else { this.showFrame(3); }

        if (p.x >= this.doorX)
        {
            this.winPhase = 'done';
            p.setVisible(false);
            p.body.enable = false;

            this.endScreen('LEVEL CLEAR!', 'the cat is home · ENTER or tap to play again', () => this.resetRun());
        }
    }

    endScreen (title, hint, beforeRestart)
    {
        const box = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, 70, 0x1b1b2f, 0.75).setScrollFactor(0).setDepth(150);

        this.add.text(VIEW_W / 2, VIEW_H / 2 - 10, title, { ...TEXT, fontSize: '18px' })
            .setOrigin(0.5).setScrollFactor(0).setDepth(151);
        this.add.text(VIEW_W / 2, VIEW_H / 2 + 16, hint, TEXT)
            .setOrigin(0.5).setScrollFactor(0).setDepth(151);

        const restart = () =>
        {
            beforeRestart();
            this.scene.restart();
        };

        this.time.delayedCall(400, () =>
        {
            this.keys.enter.once(Phaser.Input.Keyboard.Events.DOWN, restart);
            this.keys.r.once(Phaser.Input.Keyboard.Events.DOWN, restart);
            this.input.once(Phaser.Input.Events.POINTER_DOWN, restart);
        });

        return box;
    }

    // ------------------------------------------------------------------ score

    addScore (points, x, y)
    {
        this.registry.inc('score', points);

        if (x !== undefined) { this.popup(String(points), x, y); }
    }

    popup (label, x, y)
    {
        const text = this.add.text(x, y, label, { ...TEXT, fontSize: '8px', strokeThickness: 2 }).setOrigin(0.5).setDepth(90);

        this.tweens.add({ targets: text, y: y - 20, alpha: 0, duration: 700, onComplete: () => text.destroy() });
    }
}
