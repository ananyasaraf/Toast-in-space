import Phaser from 'phaser';
import { makeArt } from './art.js';

const FONT = { fontFamily: 'Trebuchet MS, sans-serif', fontStyle: 'bold', fontSize: '32px', color: '#eafcff', align: 'center' };

export default class Game extends Phaser.Scene
{
    constructor () { super('Game'); }

    create (data)
    {
        const { width, height } = this.scale;
        makeArt(this);

        this.score = 0;
        this.lives = 3;
        this.wave = 0;
        this.nextShot = 0;
        this.safeUntil = 0;
        this.state = data.play ? 'play' : 'title';

        //  Starfield and horizon grid
        this.add.particles(0, 0, 'dot', {
            x: { min: 0, max: width }, speedY: { min: 30, max: 120 }, scale: { min: 0.2, max: 0.6 },
            alpha: 0.6, lifespan: 30000, frequency: 250, advance: 30000
        });
        const grid = this.add.graphics().lineStyle(2, 0x7a3cff, 0.45);
        for (let x = -360; x <= 1080; x += 90) { grid.lineBetween(360 + (x - 360) * 0.3, 830, x, height); }
        for (const y of [ 830, 848, 875, 912, 958 ]) { grid.lineBetween(0, y, width, y); }

        this.toaster = this.physics.add.image(width / 2, 860, 'toaster').setDepth(2);
        this.toaster.body.setSize(70, 50).setOffset(17, 26);
        this.toaster.setCollideWorldBounds(true);

        this.toasts = this.physics.add.group();
        this.birds = this.physics.add.group();
        this.eggs = this.physics.add.group();

        this.sparks = this.add.particles(0, 0, 'dot', {
            emitting: false, speed: { min: 80, max: 330 }, lifespan: 550, scale: { start: 1.2, end: 0 },
            color: [ 0xffffff, 0xff3ea5, 0x7a3cff ], blendMode: 'ADD'
        }).setDepth(3);

        this.physics.add.overlap(this.toasts, this.birds, this.hitBird, undefined, this);
        this.physics.add.overlap(this.toaster, this.eggs, (t, egg) => this.hurt(egg));
        this.physics.add.overlap(this.toaster, this.birds, (t, bird) => this.hurt(bird));

        this.scoreText = this.add.text(24, 20, 'Score 0', FONT).setDepth(4);
        this.livesText = this.add.text(width - 24, 20, '', FONT).setOrigin(1, 0).setDepth(4);
        this.message = this.add.text(width / 2, 450, '', FONT).setOrigin(0.5).setDepth(4);
        this.drawLives();

        this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,A,D,SPACE,ENTER');
        this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.begin());
        this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN + 'SPACE', () => this.begin());
        this.input.keyboard.on(Phaser.Input.Keyboard.Events.KEY_DOWN + 'ENTER', () => this.begin());

        if (this.state === 'title')
        {
            this.message.setText('TOAST IN SPACE\n\nArrows or A / D to move\nHold Space to fire\nor touch and drag\n\nPress Space or tap to start');
        }
        else
        {
            this.nextWave();
        }
    }

    begin ()
    {
        if (this.state === 'title')
        {
            this.state = 'play';
            this.message.setText('');
            this.nextWave();
        }
        else if (this.state === 'over' && this.time.now > this.restartAt)
        {
            this.scene.restart({ play: true });
        }
    }

    nextWave ()
    {
        this.wave++;
        const rows = Math.min(2 + Math.floor(this.wave / 2), 4);

        for (let row = 0; row < rows; row++)
        {
            for (let col = 0; col < 6; col++)
            {
                const bird = this.birds.create(110 + col * 100, 130 + row * 80, 'birdUp');
                bird.body.setSize(56, 36);
                bird.homeX = bird.x;
                bird.homeY = bird.y;
            }
        }

        this.waveStart = this.time.now;
        this.nextEgg = this.time.now + 1500;
        this.message.setText(`Wave ${this.wave}`);
        this.time.delayedCall(1200, () => { if (this.state === 'play') { this.message.setText(''); } });
    }

    hitBird (toast, bird)
    {
        if (!toast.active || !bird.active) { return; }

        this.sparks.explode(24, bird.x, bird.y);
        toast.destroy();
        bird.destroy();
        this.score += 10 * this.wave;
        this.scoreText.setText(`Score ${this.score}`);
    }

    hurt (thing)
    {
        if (this.state !== 'play' || !thing.active || this.time.now < this.safeUntil) { return; }

        this.sparks.explode(40, this.toaster.x, this.toaster.y);
        thing.destroy();
        this.lives--;
        this.drawLives();
        this.cameras.main.shake(250, 0.012);

        if (this.lives === 0)
        {
            this.state = 'over';
            this.restartAt = this.time.now + 800;
            this.toaster.disableBody(true, true);
            this.physics.pause();
            this.toasts.clear(true, true);
            this.eggs.clear(true, true);
            this.message.setText(`GAME OVER\n\nScore ${this.score}\n\nPress Space or tap to play again`);
            return;
        }

        this.safeUntil = this.time.now + 2000;
        this.tweens.add({ targets: this.toaster, alpha: 0.2, duration: 125, yoyo: true, repeat: 7 });
    }

    drawLives ()
    {
        this.livesText.setText(`Lives ${this.lives}`);
    }

    update (time)
    {
        if (this.state !== 'play') { return; }

        const { LEFT, RIGHT, A, D, SPACE } = this.keys;
        const pointer = this.input.activePointer;
        let dir = (RIGHT.isDown || D.isDown ? 1 : 0) - (LEFT.isDown || A.isDown ? 1 : 0);
        let speed = dir * 480;

        if (!dir && pointer.isDown) { speed = Phaser.Math.Clamp((pointer.worldX - this.toaster.x) * 10, -600, 600); }
        this.toaster.setVelocityX(speed);

        if ((SPACE.isDown || pointer.isDown) && time > this.nextShot)
        {
            const toast = this.toasts.create(this.toaster.x, this.toaster.y - 40, 'toast');
            toast.body.setSize(26, 30);
            toast.setVelocityY(-650).setAngularVelocity(420);
            this.nextShot = time + 260;
        }

        //  The flock sways, sinks, and comes round again from the top
        const t = (time - this.waveStart) / 1000;
        const sink = t * (10 + this.wave * 4);
        const birds = this.birds.getChildren();

        for (const bird of birds)
        {
            const x = bird.homeX + Math.sin(t * (1 + this.wave * 0.1)) * 70;
            const y = 90 + (bird.homeY - 90 + sink) % 800;
            bird.body.reset(x, y);
            bird.setTexture(Math.floor(time / 220) % 2 ? 'birdUp' : 'birdDown');
        }

        if (time > this.nextEgg && birds.length)
        {
            const shooters = birds.filter((b) => b.y < 650);
            if (shooters.length)
            {
                const bird = Phaser.Utils.Array.GetRandom(shooters);
                this.eggs.create(bird.x, bird.y + 24, 'egg').setVelocityY(230 + this.wave * 25);
            }
            this.nextEgg = time + Math.max(350, 1200 - this.wave * 130);
        }

        for (const group of [ this.toasts, this.eggs ])
        {
            for (const item of [ ...group.getChildren() ])
            {
                if (item.y < -40 || item.y > 1000) { item.destroy(); }
            }
        }

        if (!birds.length) { this.nextWave(); }
    }
}
