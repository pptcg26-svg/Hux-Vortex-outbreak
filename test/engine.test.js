const test = require('node:test');
const assert = require('node:assert/strict');
const { Run, levels, step } = require('../engine.js');

function advance(run, seconds, dir = 0) {
  for (let i = 0; i < Math.round(seconds / step); i++) run.update(step, dir);
}

test('only two jumps are available until landing', () => {
  const run = new Run();
  run.press('jump');
  advance(run, .25);
  run.press('jump');
  advance(run, .15);
  const speed = run.player.vy;
  assert.equal(run.player.jumps, 2);
  run.press('jump');
  advance(run, .1);
  assert.ok(run.player.vy > speed);
  advance(run, 1);
  assert.equal(run.player.jumps, 0);
  assert.equal(run.player.floor, 0);
});

test('jump grace after leaving a ledge and buffer before landing', () => {
  const run = new Run();
  while (run.player.floor === 0) run.update(step, 1);
  advance(run, .05, 1);
  run.press('jump');
  advance(run, .06, 1);
  assert.equal(run.player.jumps, 1);
  assert.ok(run.player.vy < 0);
  Object.assign(run.player, {x: 80, y: 200, vy: 120, jumps: 2});
  run.press('jump');
  advance(run, .08);
  assert.equal(run.player.jumps, 1);
  assert.ok(run.player.vy < 0);
});

test('dash defeats a bat and cannot be repeated while recharging', () => {
  const run = new Run();
  run.bats = [{ox: 108, oy: 190, range: 0}];
  run.press('dash');
  advance(run, .2);
  assert.equal(run.bats[0].dead, true);
  assert.equal(run.player.hp, 4);
  assert.equal(run.score, 150);
  run.press('dash');
  advance(run, .05);
  assert.equal(run.player.dash, 0);
  advance(run, .8);
  run.press('dash');
  advance(run, .01);
  assert.ok(run.player.dash > 0);
});

test('each shard heals once and becomes the new respawn point', () => {
  const run = new Run();
  const shard = run.shards[0];
  Object.assign(run.player, {x: shard.x, y: shard.y + 25, floor: shard.id, hp: 2});
  advance(run, .2);
  assert.equal(run.player.hp, 3);
  assert.equal(run.gems, 1);
  run.player.y = 310;
  advance(run, .1);
  assert.equal(run.player.hp, 2);
  assert.equal(run.player.floor, shard.id);
  assert.equal(run.gems, 1);
  assert.equal(run.score, 500);
});

test('a locked rift blocks completion and a loss stops the clock', () => {
  const run = new Run();
  Object.assign(run.player, {x: run.gate.x, y: run.gate.y + 38});
  advance(run, .1);
  assert.ok(run.hints.has('locked'));
  assert.equal(run.status, 'live');
  run.player.hp = 1;
  run.player.y = 310;
  advance(run, .1);
  assert.equal(run.status, 'lost');
  const time = run.time;
  advance(run, 1);
  assert.equal(run.time, time);
});

// A simple player traverses every island using only direction and jump.
// No teleports or state edits. These tests exercise the actual collision code.
for (const [index, level] of levels.entries()) {
  test('a complete run through ' + level.name, () => {
    const run = new Run(index);
    const p = run.player;
    let next = 1, secondJump = -1;
    for (let frame = 0; frame < 60 / step && run.status === 'live'; frame++) {
      let dir = 1;
      if (p.floor >= 0) {
        if (p.floor === next) next++;
        const tile = run.platforms[p.floor];
        const ahead = run.platforms[p.floor + 1];
        const feet = p.x - tile.x;
        if (tile.kind === 'spikes' && feet < tile.w / 2 && feet >= tile.w / 2 - 49) {
          run.press('jump');
          secondJump = -1;
        } else if (ahead && feet >= tile.w - 16) {
          run.press('jump');
          const gap = ahead.x - tile.x - tile.w;
          const rise = tile.y - ahead.y;
          const moving = ['lift', 'slide'].includes(ahead.kind);
          const high = gap > 85 || moving || rise > 39 || (gap > 64 && rise > 18);
          secondJump = high ? frame + 42 : -1;
        }
      } else {
        if (frame === secondJump && p.jumps === 1) run.press('jump');
        const target = run.platforms[next];
        if (target) {
          const landing = target.x + target.w * (target.kind === 'spikes' ? .12 : .37);
          if (p.x > landing - 6) dir = 0;
        }
      }
      run.update(step, dir);
    }
    assert.equal(run.gems, 3);
    assert.equal(run.status, 'clear');
    assert.ok(run.score >= 1500 + run.bonus);
  });
}
