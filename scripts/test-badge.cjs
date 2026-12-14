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
const face=()=>render().find(n=>n.type==='img').props.alt.replace('Vishnu: ','');
const status=()=>render().find(n=>n.props?.role==='status').props.children;
// checks expression, caption and the single announcement together
const expect=(expr,text,announced=text)=>{assert.equal(face(),expr);assert.equal(caption(),text);assert.equal(status(),announced);};
const TAPS=[['smirk','Couldn’t resist, could you?'],['wink','Okay, you have my attention.'],['laugh','Now you’re just making me laugh.'],['grin','Good to meet you, too.']];
const PULLS=[['startled','Hey, I said don’t pull me!'],['playful frown','You did it again.'],['side-eye','Curiosity won, huh?'],['mock betrayal','And I thought we were friends.']];
// initial grin is separate from the recurring tap grin, and nothing is announced yet
expect('grin','Powered by coffee and curiosity.','');
// full tap loop, twice: returning to the grin shows the recurring caption, never the initial one
for(let round=0;round<2;round++)for(const [e,t] of TAPS){click(1);expect(e,t);}
// short drag and cancelled gesture change nothing
drag(12);expect(...TAPS[3]);
drag(60,{cancel:true,pointerType:'touch'});expect(...TAPS[3]);
// full pull loop, twice, mixing mouse, touch and keyboard
const pulls=[()=>drag(24),()=>drag(40,{pointerType:'touch'}),()=>key('ArrowDown'),()=>drag(40)];
for(let round=0;round<2;round++)PULLS.forEach(([e,t],i)=>{pulls[i]();expect(e,t);});
// a tap after a pull resumes the tap sequence where it left off (after the grin comes the smirk)
click(0);expect(...TAPS[0]);
drag(30);expect(...PULLS[0]);
click(0);expect(...TAPS[1]);
assert.equal(render().filter(n=>n.props?.role==='status').length,1);
assert.equal(card().props['aria-describedby'],'badge-instructions');
console.log('PASS: initial vs recurring grin, both full loops twice, captions match expressions, short drag and cancel ignored, 24px threshold, touch and keyboard pulls, tap resumes after pull, click suppression, single live region. Physics effects excluded (reduced-motion handler simulation).');
