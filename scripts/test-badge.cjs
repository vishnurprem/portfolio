// Component-handler simulation with reduced motion; no browser or touch hardware is implied.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.cwd();
const ts = require(path.join(root,'node_modules/typescript'));
const source = fs.readFileSync(path.join(root,'components/sketch/HangingBadge.tsx'),'utf8');
const slots=[];
let cursor=0;
const react={
  useRef(v){const i=cursor++;return slots[i]??(slots[i]={current:v});},
  useState(v){const i=cursor++;if(!(i in slots))slots[i]=v;return [slots[i],n=>{slots[i]=typeof n==='function'?n(slots[i]):n;}];},
  useEffect(){}
};
const jsx=(type,props)=>({type,props});
const context={exports:{},require(id){if(id==='react')return react;if(id==='react/jsx-runtime')return {jsx,jsxs:jsx};if(id==='next/image')return {default:'img',__esModule:true};if(id.endsWith('.css'))return {default:new Proxy({},{get:(_,k)=>k}),__esModule:true};throw Error(id);}};
vm.runInNewContext(ts.transpile(source+'\nexport { CAPTION_OPTIONS };',{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}),context);
const nodes=n=>!n?[]:Array.isArray(n)?n.flatMap(nodes):typeof n==='object'?[n,...nodes(n.props?.children)]:[];
function render(){cursor=0;return nodes(context.exports.HangingBadge());}
const card=()=>render().find(n=>n.type==='button');
const caption=()=>render().find(n=>n.props?.className==='badgeRoast').props.children;
const click=detail=>card().props.onClick({detail});
const key=key=>card().props.onKeyDown({key,repeat:false,preventDefault(){}});
const captures=new Set();
const target={setPointerCapture:id=>captures.add(id),hasPointerCapture:id=>captures.has(id),releasePointerCapture:id=>captures.delete(id)};
const event=(y,id=1,pointerType='mouse')=>({pointerId:id,clientX:100,clientY:y,button:0,isPrimary:true,pointerType,currentTarget:target});
function drag(distance,{cancel=false,pointerType='mouse'}={}){card().props.onPointerDown(event(100,1,pointerType));card().props.onPointerMove(event(100+distance,1,pointerType));if(cancel)card().props.onPointerCancel();else card().props.onPointerUp(event(100+distance,1,pointerType));click(1);}
const face=()=>render().find(n=>n.type==='img').props.alt.replace('Vishnu: ','');
const status=()=>render().find(n=>n.props?.role==='status').props.children;
// checks expression, caption and the single announcement together
const expect=(expr,text,announced=text)=>{assert.equal(face(),expr);assert.equal(caption(),text);assert.equal(status(),announced);};
const pools=context.exports.CAPTION_OPTIONS;
assert.equal(pools.length,8);
assert.equal(new Set(pools.flat()).size,64);
assert.ok(pools.every(p=>p.length===8));
expect('grin','Powered by coffee and curiosity.','');
const expressions=['grin','smirk','wink','laugh','startled','playful frown','side-eye','mock betrayal'];
const last=Array(8).fill(null);
function check(frame){
  assert.equal(face(),expressions[frame]);
  assert.ok(pools[frame].includes(caption()));
  assert.notEqual(caption(),last[frame]);
  assert.equal(status(),caption());
  last[frame]=caption();
}
for(let round=0;round<32;round++){
  for(const frame of [1,2,3,0]){click(1);check(frame);}
  const before=caption();
  drag(12);assert.equal(caption(),before);
  drag(60,{cancel:true,pointerType:'touch'});assert.equal(caption(),before);
  for(const frame of [4,5,6,7]){drag(24,{pointerType:frame%2?'touch':'mouse'});check(frame);}
}
click(0);check(1);
key('ArrowDown');check(4);
click(0);check(2);
// the strings: same 24px pull, short drags and cancels ignored, tap sequence resumes afterwards
const strapGrab=()=>render().find(n=>n.props?.['data-strap-grab']);
function stringDrag(distance,{cancel=false,pointerType='mouse'}={}){const g=strapGrab();g.props.onPointerDown(event(50,2,pointerType));g.props.onPointerMove(event(50+distance,2,pointerType));if(cancel)g.props.onPointerCancel();else g.props.onPointerUp(event(50+distance,2,pointerType));}
assert.ok(strapGrab(),'strings have a grab target');
{const before=caption();stringDrag(12);assert.equal(caption(),before);stringDrag(60,{cancel:true,pointerType:'touch'});assert.equal(caption(),before);}
stringDrag(24);check(5);
stringDrag(40,{pointerType:'touch'});check(6);
drag(30);check(7);
stringDrag(30);check(4);
click(0);check(3);
assert.equal(render().filter(n=>n.props?.role==='status').length,1);
assert.equal(card().props['aria-describedby'],'badge-instructions');
console.log('PASS: 64 unique captions; expression matching; no immediate repeat per expression; independent sequences; initial greeting; short/cancelled drags; click suppression; keyboard and synthetic touch; pulls on the strings; live announcement. Handler simulation, physics excluded.');
