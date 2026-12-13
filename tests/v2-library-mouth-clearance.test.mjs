import test from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../src/v2/library/acting.mjs';

// Conservative y bounds of the authored SVG control polygon, including the 5-unit stroke.
// The shared moustache in Costume.tsx reaches y=258.5 before its 2.5-unit stroke.
// The central lower-face outline reaches beyond y=325. Keep all mouth shapes inside it.
function bounds(form, offset){
 const coords=engine.speechForms[form].mouth.match(/-?\d+(?:\.\d+)?/g).map(Number);
 const ys=coords.filter((_,i)=>i%2===1);
 return [Math.min(...ys)+offset-2.5,Math.max(...ys)+offset+2.5];
}
test('narrow speech shapes clear the shared moustache without leaving the lower face',()=>{
 for(const role of ['semenych','mihalych']){
  const offset=engine.mouthOffsetY?.(role)??0;
  for(const form of ['seal','consonant']){
   assert.ok(bounds(form,offset)[0]>=260.5,role+' '+form+' overlaps moustache');
  }
  for(const form of Object.keys(engine.speechForms)){
   assert.ok(bounds(form,offset)[1]<=325,role+' '+form+' extends too far down');
  }
 }
});
test('existing Dima and Petrovich and other roles keep the original mouth coordinates',()=>{
 for(const role of ['dima','petrovich','viktor','alexander','anna','elena',undefined]){
  assert.equal(engine.mouthOffsetY?.(role)??0,0);
 }
});
