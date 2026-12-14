const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require(path.join(process.cwd(), 'node_modules/typescript'));
const context = { exports: {} };
vm.runInNewContext(ts.transpile(fs.readFileSync('components/sketch/game-engine.ts', 'utf8'), { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }), context);
const { SketchGameEngine: Game, cardHits, segmentDistance } = context.exports;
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
for(const [w,h] of [[1000,650],[360,620]]) {
  g=fresh(w,h);
  assert.ok(!g.grab({x:0,y:0}));assert.ok(g.grab(g.card));
  for(let i=0;i<9;i++){
    const l=g.logo;
    g.aim({x:l.x+(i%3+.5)*l.w/3,y:l.y+(Math.floor(i/3)+.5)*l.h/3});
    for(let j=0;j<55;j++){g.doodles=[];g.step(1/120);}
  }
  assert.ok(g.logoGone.every(Boolean),'all logo pieces reachable');assert.equal(g.score,375,'9 x 25 plus 150 bonus once');
  g.step(.02);assert.equal(g.score,375);assert.equal(g.level,4);
  g.release();assert.equal(g.target,null);
  g.resize(w*.9,h*.9);assert.ok(Number.isFinite(g.card.x));assert.equal(g.score,375);assert.equal(g.logoGone.filter(Boolean).length,9);
}
g=fresh();g.score=100000;assert.equal(g.speed,165,'speed capped');
g=fresh();for(let i=0;i<800;i++){g.elapsed=0;g.step(1/60);}assert.ok(g.doodles.some(d=>d.warning>0||d.x<0||d.x>g.width),'new targets spawn');assert.ok(g.doodles.length<=14);
const reset=fresh();assert.equal(reset.score,0);assert.equal(reset.hits,0);assert.ok(!reset.over);assert.equal(reset.logoGone.filter(Boolean).length,0);
console.log('PASS: card hits, rope loss, warm-up, spawn warnings, card-over-rope priority, once-only scoring, complete logo bonus, desktop/mobile reach, difficulty cap, resize and reset. Pure simulation.');
