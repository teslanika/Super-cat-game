// Level 1: "Meadow Run".
// The level is a grid of 176 x 15 tiles. Ground is rows 13 and 14, so standing height is row 12.
// Coordinates below are in tiles: x from the left, y from the top.

import { T } from './art.js';

export const WIDTH = 176;
export const HEIGHT = 15;
export const GROUND_Y = 13;

export function buildLevel1 ()
{
    const tiles = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(-1));
    const bonus = new Map(); // "x,y" -> 'coin' | 'mushroom'
    const coins = [];
    const enemies = [];
    const decor = { bushes: [] }; // clouds and hills are spread by the scene, with parallax

    const put = (x, y, index) => { tiles[y][x] = index; };

    const ground = (from, to) =>
    {
        for (let x = from; x <= to; x++)
        {
            put(x, GROUND_Y, T.GRASS);
            put(x, GROUND_Y + 1, T.DIRT);
        }
    };

    // A row of blocks from a pattern: B brick, ? coin block, M mushroom block, X stone, space = gap
    const blocks = (x, y, pattern) =>
    {
        [ ...pattern ].forEach((ch, i) =>
        {
            const bx = x + i;

            if (ch === 'B') { put(bx, y, T.BRICK); }
            if (ch === 'X') { put(bx, y, T.STONE); }
            if (ch === '?') { put(bx, y, T.BONUS); bonus.set(`${bx},${y}`, 'coin'); }
            if (ch === 'M') { put(bx, y, T.BONUS); bonus.set(`${bx},${y}`, 'mushroom'); }
        });
    };

    // A tree stump, two tiles wide, standing on the ground
    const stump = (x, height) =>
    {
        const top = GROUND_Y - height;

        put(x, top, T.STUMP_TOP_L);
        put(x + 1, top, T.STUMP_TOP_R);

        for (let y = top + 1; y < GROUND_Y; y++)
        {
            put(x, y, T.STUMP_L);
            put(x + 1, y, T.STUMP_R);
        }
    };

    // A staircase of stone blocks. dir 1 climbs to the right, -1 descends to the right
    const stairs = (x, steps, dir) =>
    {
        for (let i = 0; i < steps; i++)
        {
            const h = dir > 0 ? i + 1 : steps - i;

            for (let j = 0; j < h; j++) { put(x + i, GROUND_Y - 1 - j, T.STONE); }
        }
    };

    const coin = (x, y) => coins.push({ x, y });
    const coinRow = (x, y, count) => { for (let i = 0; i < count; i++) { coin(x + i, y); } };
    const nut = (x, y = GROUND_Y - 1) => enemies.push({ kind: 'nut', x, y });
    const turtle = (x, y = GROUND_Y - 1) => enemies.push({ kind: 'turtle', x, y });

    // ---- ground with three pits
    ground(0, 68);
    ground(71, 86);
    ground(90, 175);

    // ---- 1. warm-up: first blocks, the mushroom, the first grumpnut
    blocks(12, 9, '?');
    blocks(17, 9, 'B?BMB');
    blocks(19, 5, '?');
    nut(22);

    // ---- 2. stumps of growing height, coins arc over them
    stump(26, 2);
    coin(29, 8); coin(30, 7); coin(31, 8);
    stump(33, 3);
    nut(37);
    stump(41, 4);
    nut(46); nut(48);

    // ---- 3. floating bricks with a coin row, the first turtle
    blocks(52, 9, 'BBB?BBB');
    coinRow(52, 7, 3);
    coinRow(56, 7, 3);
    turtle(60);
    blocks(64, 9, '?B?');

    // ---- 4. first pit, an upper brick shelf with a hidden mushroom
    coinRow(69, 9, 2);
    blocks(74, 9, 'BBBBBBBB');
    coinRow(75, 8, 6);
    blocks(78, 5, 'BB?BBM');
    nut(79, 8);
    turtle(84);

    // ---- 5. wide pit, block row, a crowd
    coinRow(87, 8, 3);
    blocks(94, 9, '?B?B');
    turtle(100);
    nut(103); nut(105);

    // ---- 6. stone stairs up and down with a gap between
    stairs(110, 4, 1);
    stairs(116, 4, -1);
    coinRow(113, 6, 4);
    nut(124); nut(126);
    blocks(128, 9, 'B?B');
    coinRow(131, 10, 5);
    turtle(136);

    // ---- 7. the big staircase and the goal
    stairs(142, 8, 1);
    for (let j = 0; j < 8; j++) { put(150, GROUND_Y - 1 - j, T.STONE); } // top step is two wide

    const flag = { x: 157, baseY: GROUND_Y - 1 };
    put(flag.x, flag.baseY, T.STONE); // the flagpole stands on one stone block
    const house = { x: 164 };

    // ---- background
    [ 9, 23, 44, 58, 77, 97, 121, 133, 160 ].forEach((x) => decor.bushes.push({ x }));

    return { tiles, bonus, coins, enemies, decor, flag, house, start: { x: 3, y: GROUND_Y - 1 } };
}
