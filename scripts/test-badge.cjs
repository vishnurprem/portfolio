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
vm.runInNewContext(ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}),context);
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
assert.equal(caption(),'Powered by coffee and curiosity.');
click(1);assert.equal(caption(),'I might have a prototype for that.');
drag(12);assert.equal(caption(),'I might have a prototype for that.');
drag(24);assert.equal(caption(),'Hey, I said don’t pull me!');
drag(40,{pointerType:'touch'});assert.equal(caption(),'You did it again.');
drag(40);assert.equal(caption(),'Curiosity won, huh?');
drag(40);assert.equal(caption(),'I’m telling the QA team.');
drag(40);assert.equal(caption(),'Hey, I said don’t pull me!');
click(0);assert.equal(caption(),'One more coffee?');
drag(60,{cancel:true,pointerType:'touch'});assert.equal(caption(),'One more coffee?');
key('ArrowDown');assert.equal(caption(),'You did it again.');
click(0);assert.equal(caption(),'Yes, I tested the hover state.');
click(0);assert.equal(caption(),'Powered by coffee and curiosity.');
assert.equal(render().filter(n=>n.props?.role==='status').length,1);
assert.equal(card().props['aria-describedby'],'badge-instructions');
console.log('PASS: initial frame, taps, short drag, 24px threshold, independent sequences, repeated pulls, synthetic touch, cancellation, keyboard pull, click suppression, single live region. Physics effects excluded (reduced-motion handler simulation).');
