//  Neon textures drawn in code: wide faint strokes under a bright core make the glow
function neon (scene, key, w, h, color, draw)
{
    const g = scene.make.graphics({}, false);
    for (const [ width, alpha, c ] of [ [ 14, 0.1, color ], [ 9, 0.22, color ], [ 4, 1, color ], [ 1.5, 0.9, 0xffffff ] ])
    {
        g.lineStyle(width, c, alpha);
        draw(g);
    }
    g.generateTexture(key, w, h);
    g.destroy();
}

export function makeArt (scene)
{
    if (scene.textures.exists('toaster')) { return; }

    neon(scene, 'toaster', 110, 90, 0x35f2ff, (g) =>
    {
        g.strokeRoundedRect(10, 24, 84, 56, { tl: 24, tr: 24, bl: 8, br: 8 });
        g.lineBetween(28, 34, 76, 34);
        g.lineBetween(100, 40, 100, 62);
        g.strokeCircle(36, 56, 5);
        g.strokeCircle(66, 56, 5);
    });

    neon(scene, 'toast', 44, 48, 0xffb52e, (g) =>
    {
        g.strokeRoundedRect(10, 10, 24, 28, { tl: 11, tr: 11, bl: 3, br: 3 });
    });

    for (const [ key, color, lift ] of [ [ 'birdUp', 0xff3ea5, -18 ], [ 'birdDown', 0xff3ea5, 14 ] ])
    {
        neon(scene, key, 100, 70, color, (g) =>
        {
            g.strokeCircle(50, 36, 15);
            g.lineBetween(36, 34, 10, 34 + lift);
            g.lineBetween(10, 34 + lift, 36, 44);
            g.lineBetween(64, 34, 90, 34 + lift);
            g.lineBetween(90, 34 + lift, 64, 44);
            g.strokeTriangle(45, 45, 55, 45, 50, 57);
            g.strokeCircle(45, 32, 2);
            g.strokeCircle(55, 32, 2);
        });
    }

    neon(scene, 'egg', 32, 38, 0xb6ff3c, (g) => g.strokeEllipse(16, 19, 13, 18));

    const g = scene.make.graphics({}, false);
    g.fillStyle(0xffffff);
    g.fillCircle(4, 4, 4);
    g.generateTexture('dot', 8, 8);
    g.destroy();
}
