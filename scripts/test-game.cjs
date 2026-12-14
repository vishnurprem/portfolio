const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require(path.join(process.cwd(), 'node_modules/typescript'));
const context = { exports: {} };
vm.runInNewContext(ts.transpile(fs.readFileSync('components/sketch/game-engine.ts', 'utf8'), { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }), context);
const { SketchGameEngine: Game, cardHits, segmentDistance, NAME_CHIPS, scoreFrom } = context.exports;
/** Holds the moving card over chip i until it breaks; returns the steps it took. */
function chipAt(g,i){const k=g.cell(i);for(let s=0;s<400;s++){if(g.chipGone[i])return s;g.doodles=[];g.card.x=k.x+k.w/2;g.card.y=k.y+k.h/2;g.card.vx=400;g.card.vy=0;g.target={x:g.card.x+20,y:g.card.y};g.step(1/120);}return -1;}
function fresh(w=1000,h=650) { const g=new Game(w,h,()=>.4); g.doodles=[]; return g; }
function target(x,y,extra={}) { return {id:1,x,y,vx:0,vy:0,r:20,shape:'star',warning:0,...extra}; }
assert.equal(segmentDistance({x:5,y:4},{x:0,y:0},{x:10,y:0}),4);
assert.ok(cardHits({x:0,y:0},1,{x:0,y:0},100,150,.5));
assert.ok(!cardHits({x:160,y:0},1,{x:0,y:0},100,150,0));
let g=fresh();
g.doodles=[target(g.card.x,g.card.y)];g.step(1/60);assert.equal(g.score,10);assert.equal(g.hits,1);g.step(1/60);assert.equal(g.score,10);
g=fresh();g.elapsed=7;g.doodles=[target(g.pivot.x,(g.pivot.y+g.anchor.y)/2)];g.step(1/60);assert.ok(g.over);const score=g.score;const elapsed=g.elapsed;g.step(1);assert.equal(g.score,score);assert.equal(g.elapsed,elapsed);
g=fresh();g.doodles=[target(g.pivot.x,(g.pivot.y+g.anchor.y)/2)];g.step(1/60);assert.ok(!g.over,'warm-up protects string');
g=fresh();g.elapsed=7;g.doodles=[target(g.anchor.x,g.anchor.y)];g.step(1/60);assert.ok(!g.over,'card has precedence');assert.equal(g.score,10);
g=fresh();g.elapsed=7;g.doodles=[target(g.pivot.x,(g.pivot.y+g.anchor.y)/2,{warning:1})];g.step(1/60);assert.ok(!g.over,'warning target cannot kill');
// a resting card over the name breaks nothing; a moving one breaks exactly one chip per hit
g=fresh();{const k=g.cell(10);g.card.x=k.x+k.w/2;g.card.y=k.y+k.h/2;g.card.vx=0;g.card.vy=0;g.target={x:g.card.x,y:g.card.y};g.doodles=[];g.step(1/120);assert.equal(g.chips,0,'resting card does not chip');
  g.target={x:g.card.x+20,y:g.card.y};g.step(1/120);assert.equal(g.chips,1);assert.equal(g.score,15,'a chip is 15');g.target={x:g.card.x+20,y:g.card.y};g.step(1/120);assert.equal(g.chips,1,'one chip per hit (cooldown)');assert.ok(g.debris.length>=1,'chip falls as debris');}
for(const [w,h] of [[1000,650],[360,620]]) {
  g=fresh(w,h);
  assert.ok(!g.grab({x:0,y:0}));assert.ok(g.grab(g.card));
  for(let i=0;i<NAME_CHIPS;i++) assert.ok(chipAt(g,i)>=0,`chip ${i} reachable`);
  const full=NAME_CHIPS*15+150;
  assert.equal(g.chips,NAME_CHIPS,'every chip breaks, including "hi, I\'m"');assert.equal(g.score,full,'15 a chip plus the 150 bonus once');assert.equal(scoreFrom(0,NAME_CHIPS),full);
  g.step(.02);assert.equal(g.score,full);
  g.release();assert.equal(g.target,null);
  g.resize(w*.9,h*.9);assert.ok(Number.isFinite(g.card.x));assert.equal(g.score,full);assert.equal(g.chipGone.filter(Boolean).length,NAME_CHIPS);
}
// warnings: none on the opening doodles, only on doodles that arrive during the 6s warm-up
g=new Game(1000,650,()=>.4);assert.ok(g.doodles.every(d=>d.warning===0),'no warning on opening doodles');
g=fresh();g.elapsed=7;for(let i=0;i<400;i++)g.step(1/60);assert.ok(g.doodles.every(d=>d.warning===0),'no warnings after warm-up');
g=fresh();g.score=100000;assert.equal(g.speed,165,'speed capped');
g=fresh();for(let i=0;i<800;i++){g.elapsed=0;g.step(1/60);}assert.ok(g.doodles.some(d=>d.warning>0||d.x<0||d.x>g.width),'new targets spawn');assert.ok(g.doodles.length<=14);
const reset=fresh();assert.equal(reset.score,0);assert.equal(reset.hits,0);assert.ok(!reset.over);assert.equal(reset.chips,0);assert.equal(reset.chipGone.filter(Boolean).length,0);
console.log('PASS: card hits, rope loss, warm-up, warm-up-only warnings, card-over-rope priority, once-only scoring, one chip per moving hit, 15 a chip + 150 whole-name bonus, falling debris, desktop/mobile reach of every chip, difficulty cap, resize and reset. Pure simulation.');
