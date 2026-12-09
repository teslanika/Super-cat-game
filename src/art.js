// All game art is drawn here as pixel matrices: one character = one pixel.
// '.' is transparent; every other character is a colour from PALETTE.
// Textures are built once at boot into canvas textures, so the game loads no image files.

export const PALETTE = {
    k: '#1b1b2f', // outline
    o: '#f28c28', // cat fur
    O: '#c25e14', // cat stripes
    w: '#fff4e0', // muzzle, belly, mushroom stem
    p: '#ff8fa3', // nose, inner ears
    g: '#7ee07e', // cat eyes
    e: '#ffffff', // eye white, clouds
    q: '#d4eeff', // cloud shade
    b: '#3a6ff7', // cape, flag, window glass
    B: '#2445a8',
    y: '#ffd23f', // gold
    Y: '#c99500',
    n: '#8b4a2b', // brown: chestnut, dirt, bark
    N: '#5a2d17',
    c: '#f6d7a7', // cream
    C: '#d9b07a',
    t: '#2bb3a3', // turtle shell
    T: '#17766c',
    l: '#6abe30', // grass
    L: '#3b7d23',
    v: '#4fa83d', // hills and bushes
    V: '#2f6e2a',
    r: '#c4603a', // brick, roof
    R: '#7a2e17',
    s: '#a7a7bd', // stone
    S: '#5c5c70',
    h: '#d6d6e6', // stone highlight
    m: '#9b5de5', // mushroom cap
    M: '#6a2fb5'
};

export const TILE = 16;

// Tile indexes in the generated tileset
export const T = {
    GRASS: 0,
    DIRT: 1,
    BRICK: 2,
    BONUS: 3,
    USED: 4,
    STONE: 5,
    STUMP_TOP_L: 6,
    STUMP_TOP_R: 7,
    STUMP_L: 8,
    STUMP_R: 9
};

// ---------------------------------------------------------------- characters

const CAT_HEAD = [
    '......kk.....kk.',
    '......kpk...kpk.',
    '......koooooook.',
    '......kooOoOook.',
    '......kokgokgok.',
    '......kowwwwpwk.',
    '....b.kowwwwwwk.',
    '...bb..kkkkkkk..'
];

const CAT_BODY = [
    'k.bbbkoowwook...',
    'ko.bbkoowwwok...',
    'ko.bkooowwwok...',
    '.kokkooowwwok...',
    '...kooOowwwok...'
];

const CAT_LEGS = {
    stand: ['...kooookooook..', '...kook...kook..', '...kkk....kkk...'],
    walk1: ['...koooookoook..', '..kook....kook..', '..kkk......kkk..'],
    walk2: ['...kooookooook..', '....kookkook....', '....kkk.kkk.....'],
    jump: ['...kooooooook...', '..kok......kok..', '................']
};

const catSmall = (legs) => [ ...CAT_HEAD, ...CAT_BODY, ...CAT_LEGS[legs] ];

// The big cat is the same cat with a longer body: 8 head + 13 body + 3 legs = 24 rows
const catBig = (legs) => [
    ...CAT_HEAD,
    CAT_BODY[0], CAT_BODY[0], CAT_BODY[1], CAT_BODY[1], CAT_BODY[2], CAT_BODY[2],
    CAT_BODY[3], CAT_BODY[3], CAT_BODY[4], CAT_BODY[4], CAT_BODY[4], CAT_BODY[4], CAT_BODY[4],
    ...CAT_LEGS[legs]
];

// Grumpnut: an angry walking chestnut
const NUT_TOP = [
    '........kk......',
    '......kkLlk.....',
    '.....knkkkk.....',
    '....knncnnnk....',
    '...knnnnnnnnk...',
    '..knkknnnnkknk..',
    '..knekknnkkenk..',
    '.knnekknnkkennk.',
    '.knnnnnnnnnnnnk.',
    '.knnnkkkkkknnnk.',
    '.kNNNNNNNNNNNNk.',
    '..kcccccccccck..',
    '...kcccccccck...',
    '....kkkkkkkk....'
];

const NUT_WALK1 = [ ...NUT_TOP, '..kNNk....kNNk..', '..kkkk....kkkk..' ];
const NUT_WALK2 = [ ...NUT_TOP, '....kNNkkNNk....', '....kkkkkkkk....' ];
const NUT_FLAT = [
    ...Array(10).fill('................'),
    '..kkkkkkkkkkkk..',
    '.knnekknnkkennk.',
    '.knnnnnnnnnnnnk.',
    '.kcccccccccccck.',
    '..kkkkkkkkkkkk..',
    '................'
];

// Shellback: a low four-legged turtle, head to the right
const TURTLE_BODY = [
    '...kkkkkkk......',
    '..kttTttTtk..kk.',
    '.kttTttTttTk.klk',
    '.ktTttTttTtkklek',
    '.kTTTTTTTTTkllLk',
    'kcccccccccccckk.',
    '.kkkkkkkkkkkk...'
];

const TURTLE_WALK1 = [ ...Array(7).fill('................'), ...TURTLE_BODY, '..klk....klk....', '..kkk....kkk....' ];
const TURTLE_WALK2 = [ ...Array(7).fill('................'), ...TURTLE_BODY, '...klk....klk...', '...kkk....kkk...' ];
const TURTLE_SHELL = [
    ...Array(8).fill('................'),
    '....kkkkkkkk....',
    '...kttTttTttk...',
    '..kttTttTttTtk..',
    '..ktTTTTTTTTtk..',
    '..kTttTttTttTk..',
    '..kcccccccccck..',
    '...kkkkkkkkkk...',
    '................'
];

// Coin: three frames of a spin
const COIN_FULL = [
    '................',
    '......kkkk......',
    '.....kyyyyk.....',
    '....kyyYYyyk....',
    ...Array(6).fill('....kyYyyyyk....'),
    '....kyyYYyyk....',
    '.....kyyyyk.....',
    '......kkkk......',
    '................',
    '................',
    '................'
];
const COIN_NARROW = [
    '................',
    '.......kk.......',
    '......kyyk......',
    ...Array(8).fill('......kyYk......'),
    '......kyyk......',
    '.......kk.......',
    '................',
    '................',
    '................'
];
const COIN_THIN = [
    '................',
    '.......kk.......',
    ...Array(10).fill('.......kk.......'),
    '.......kk.......',
    '................',
    '................',
    '................'
];

// Power-up mushroom
const MUSHROOM = [
    '................',
    '.....kkkkkk.....',
    '...kkmmccmmkk...',
    '..kmmmccccmmmk..',
    '.kmccmmccmmmcck.',
    '.kcccmmmmmmccck.',
    'kmcccmmmmmmcccmk',
    'kmmmmMMMMMMmmmmk',
    '.kkkkkkkkkkkkkk.',
    '...kwwwwwwwwk...',
    '...kwwkwwkwwk...',
    '...kwwkwwkwwk...',
    '...kwwwwwwwwk...',
    '....kwwwwwwk....',
    '.....kkkkkk.....',
    '................'
];

// Goal flag with a fish on it
const FLAG = [
    'kkkkkkkkkkkkkk..',
    'kbbbbbbbbbbbbk..',
    'kbbbbbbbbbbbbk..',
    'kbbbyyyyybbybk..',
    'kbbyykyyyyyybk..',
    'kbbyyyyyyyybbk..',
    'kbbbyyyyybbybk..',
    'kbbbbbbbbbbbbk..',
    'kbbbbbbbbbbbbk..',
    'kkkkkkkkkkkkkk..'
];

// Bonus block: gold with a paw print
const BONUS = [
    '.kkkkkkkkkkkkkk.',
    'kyyyyyyyyyyyyyyk',
    'kyYyyyyyyyyyyYyk',
    'kyyyyNNyyNNyyyyk',
    'kyyyyNNyyNNyyyyk',
    'kyyNNyyyyyyNNyyk',
    'kyyNNyNNNNyNNyyk',
    'kyyyyNNNNNNyyyyk',
    'kyyyNNNNNNNNyyyk',
    'kyyyNNNNNNNNyyyk',
    'kyyyyNNNNNNyyyyk',
    'kyyyyyyyyyyyyyyk',
    'kyyyyyyyyyyyyyyk',
    'kyYyyyyyyyyyyYyk',
    'kYYYYYYYYYYYYYYk',
    '.kkkkkkkkkkkkkk.'
];

// ---------------------------------------------------------------- generators

const grid = (w, h, fn) =>
{
    const rows = [];

    for (let y = 0; y < h; y++)
    {
        let row = '';

        for (let x = 0; x < w; x++)
        {
            row += fn(x, y) || '.';
        }

        rows.push(row);
    }

    return rows;
};

const speck = (x, y) => ((x * 7 + y * 13) % 11) === 0;

const GRASS = grid(16, 16, (x, y) =>
{
    if (y <= 2) { return 'l'; }
    if (y === 3) { return x % 2 === 0 ? 'L' : 'l'; }
    if (y === 4) { return x % 3 === 0 ? 'L' : 'n'; }

    return speck(x, y) ? 'N' : 'n';
});

const DIRT = grid(16, 16, (x, y) => (speck(x, y) ? 'N' : 'n'));

const BRICK = grid(16, 16, (x, y) =>
{
    if (y % 4 === 3) { return 'R'; }

    const seam = Math.floor(y / 4) % 2 === 0 ? 3 : 11;

    if (x === seam) { return 'R'; }
    if (y % 4 === 0 && x !== seam) { return x % 8 === 5 ? 'r' : 'o'; }

    return 'r';
});

const USED = BONUS.map((row) => row.replace(/y/g, 's').replace(/[YN]/g, 'S'));

const STONE = grid(16, 16, (x, y) =>
{
    if (x === 15 || y === 15) { return 'S'; }
    if (x === 0 || y === 0) { return 'h'; }
    if ((x === 4 && y > 3 && y < 8) || (y === 8 && x > 3 && x < 9) || (x === 11 && y > 9 && y < 13)) { return 'S'; }

    return 's';
});

// A tree stump, two tiles wide: the cap row and the trunk row
const STUMP_TOP = grid(32, 16, (x, y) =>
{
    if (x === 0 || x === 31 || y === 0 || y === 7) { return 'k'; }

    if (y < 7)
    {
        const dx = (x - 15.5) / 15;
        const dy = (y - 3.5) / 3.5;
        const r = dx * dx + dy * dy;

        if (r > 0.8) { return 'n'; }

        return Math.floor(r * 6) % 2 ? 'C' : 'c';
    }

    if (y === 8 && x % 3 === 0) { return 'l'; }

    return x % 5 === 2 || x === 1 || x === 30 ? 'N' : 'n';
});

const STUMP_BODY = grid(32, 16, (x) =>
{
    if (x === 0 || x === 31) { return 'k'; }

    return x % 5 === 2 || x === 1 || x === 30 ? 'N' : 'n';
});

const half = (rows, side) => rows.map((row) => (side === 0 ? row.slice(0, 16) : row.slice(16)));

const DEBRIS = [
    '.kkkkkk.',
    'kooorrrk',
    'korrrrRk',
    'krrrrrRk',
    'kRRRRRRk',
    'krrrRrrk',
    'krrrRrrk',
    '.kkkkkk.'
];

const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

const CLOUD = grid(48, 24, (x, y) =>
{
    const inside = (px, py) =>
        inEllipse(px, py, 13, 15, 10, 8) || inEllipse(px, py, 24, 10, 12, 9) ||
        inEllipse(px, py, 35, 15, 10, 8) || (py >= 14 && py <= 21 && px >= 7 && px <= 41);

    if (!inside(x, y)) { return null; }

    return y >= 19 ? 'q' : 'e';
});

const HILL = grid(96, 40, (x, y) =>
{
    const inside = (px, py) => inEllipse(px, py, 48, 44, 46, 42);

    if (!inside(x, y)) { return null; }
    if (!inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y)) { return 'V'; }
    if ((x % 14 === 5 && y % 11 === 6) || (x % 14 === 6 && y % 11 === 6)) { return 'V'; }

    return 'v';
});

const BUSH = grid(48, 16, (x, y) =>
{
    const inside = (px, py) =>
        inEllipse(px, py, 12, 12, 10, 8) || inEllipse(px, py, 24, 9, 11, 9) ||
        inEllipse(px, py, 36, 12, 10, 8) || (py >= 12 && py <= 15 && px >= 4 && px <= 44);

    if (!inside(x, y)) { return null; }
    if (!inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y)) { return 'V'; }

    return 'v';
});

// The cat's home at the end of the level
const HOUSE = grid(64, 64, (x, y) =>
{
    // chimney
    if (x >= 44 && x <= 50 && y >= 3 && y <= 16)
    {
        if (x === 44 || x === 50 || y === 3) { return 'k'; }

        return y % 3 === 0 ? 'S' : 's';
    }

    // roof
    if (y < 24)
    {
        const halfWidth = y * 1.35 + 2;
        const d = Math.abs(x - 31.5);

        if (d > halfWidth) { return null; }
        if (d > halfWidth - 1.5 || y === 0) { return 'k'; }

        return y % 4 === 3 ? 'R' : 'r';
    }

    // walls
    if (x < 5 || x > 58) { return null; }
    if (x === 5 || x === 58 || y === 24 || y === 63) { return 'k'; }

    // door with a round top
    if (x >= 26 && x <= 37 && y >= 38)
    {
        if (y < 42 && !inEllipse(x, y, 31.5, 42, 6, 5)) { return 'c'; }
        if (x === 26 || x === 37 || (y < 42 && !inEllipse(x, y, 31.5, 42, 5, 4))) { return 'k'; }
        if (x === 35 && y === 51) { return 'y'; }

        return x % 3 === 0 ? 'N' : 'n';
    }

    // two windows
    for (const wx of [ 10, 42 ])
    {
        if (x >= wx && x <= wx + 11 && y >= 32 && y <= 43)
        {
            if (x === wx || x === wx + 11 || y === 32 || y === 43 || x === wx + 5 || y === 37) { return 'k'; }

            return (x + y) % 7 === 0 ? 'e' : 'b';
        }
    }

    return y % 6 === 0 ? 'C' : 'c';
});

// ---------------------------------------------------------------- texture builder

function paint (ctx, rows, ox, oy, key)
{
    rows.forEach((row, y) =>
    {
        for (let x = 0; x < row.length; x++)
        {
            const ch = row[x];

            if (ch === '.') { continue; }

            const colour = PALETTE[ch];

            if (!colour)
            {
                console.warn(`art: unknown colour '${ch}' in ${key} at ${x},${y}`);
                continue;
            }

            ctx.fillStyle = colour;
            ctx.fillRect(ox + x, oy + y, 1, 1);
        }
    });
}

function check (key, rows, w, h)
{
    if (rows.length !== h) { console.warn(`art: ${key} has ${rows.length} rows, expected ${h}`); }

    rows.forEach((row, i) =>
    {
        if (row.length !== w) { console.warn(`art: ${key} row ${i} is ${row.length} wide, expected ${w}`); }
    });
}

// A horizontal strip of equal frames, named 0, 1, 2 ...
function sheet (scene, key, frames, w, h)
{
    if (scene.textures.exists(key)) { return; }

    const tex = scene.textures.createCanvas(key, w * frames.length, h);
    const ctx = tex.getContext();

    frames.forEach((rows, i) =>
    {
        check(`${key}[${i}]`, rows, w, h);
        paint(ctx, rows, i * w, 0, key);
        tex.add(i, 0, i * w, 0, w, h);
    });

    tex.refresh();
}

export function buildTextures (scene)
{
    sheet(scene, 'cat', [ catSmall('stand'), catSmall('walk1'), catSmall('walk2'), catSmall('jump') ], 16, 16);
    sheet(scene, 'catBig', [ catBig('stand'), catBig('walk1'), catBig('walk2'), catBig('jump') ], 16, 24);
    sheet(scene, 'nut', [ NUT_WALK1, NUT_WALK2, NUT_FLAT ], 16, 16);
    sheet(scene, 'turtle', [ TURTLE_WALK1, TURTLE_WALK2, TURTLE_SHELL ], 16, 16);
    sheet(scene, 'coin', [ COIN_FULL, COIN_NARROW, COIN_THIN ], 16, 16);
    sheet(scene, 'mushroom', [ MUSHROOM ], 16, 16);
    sheet(scene, 'flag', [ FLAG ], 16, 10);
    sheet(scene, 'debris', [ DEBRIS ], 8, 8);
    sheet(scene, 'cloud', [ CLOUD ], 48, 24);
    sheet(scene, 'hill', [ HILL ], 96, 40);
    sheet(scene, 'bush', [ BUSH ], 48, 16);
    sheet(scene, 'house', [ HOUSE ], 64, 64);

    // The tileset: indexes follow T
    sheet(scene, 'tiles', [
        GRASS, DIRT, BRICK, BONUS, USED, STONE,
        half(STUMP_TOP, 0), half(STUMP_TOP, 1), half(STUMP_BODY, 0), half(STUMP_BODY, 1)
    ], 16, 16);
}
