import test from 'node:test';
import assert from 'node:assert/strict';
import * as garment from '../src/characters/petrovich-garment.mjs';
import {walkPose} from '../src/characters/petrovich-motion.mjs';
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const rad=a=>a*Math.PI/180;
test('closed trouser contour follows the boot opening throughout profile gait and front stance',()=>{
 const cases=[{joint:[-1,91],bend:0,foot:0},{joint:[0,91],bend:0,foot:0}];
 for(let f=0;f<90;f+=.125){const p=walkPose(f);for(const side of ['left','right'])cases.push({joint:[0,91],bend:p.angles[side+'Shin'],foot:p.angles[side+'Foot']});}
 for(const {joint,bend,foot} of cases){const g=garment.trouserGeometry(joint,[0,101],bend,foot);assert.match(g.path,/^M.* Z$/);assert.ok(!/NaN|Infinity/.test(g.path));const ankle=rot([0,101],rad(bend)).map((v,i)=>v+joint[i]);for(const [i,p] of g.hem.entries()){const local=rot(sub(p,ankle),-rad(bend+foot));near(local[0],i===0?-23:23);near(local[1],8);}
 assert.ok(g.path.includes(' Q')&&g.path.includes(' C'));}
});
test('knee transition is tangent to thigh and shin and preserves hip joining width',()=>{
 for(const joint of [[-1,91],[0,91]])for(let bend=-10;bend<=60;bend+=.5){const g=garment.trouserGeometry(joint,[0,101],bend,-bend/2);for(const e of g.edges){near(Math.hypot(...e.hip),27.5);near(Math.hypot(...sub(e.before,e.control))>0?0:1,0);const a=sub(e.control,e.before),b=sub(e.after,e.control),u=joint,v=rot([0,101],rad(bend));near(a[0]*u[1]-a[1]*u[0],0);near(b[0]*v[1]-b[1]*v[0],0);assert.ok(a[0]*u[0]+a[1]*u[1]>0&&b[0]*v[0]+b[1]*v[1]>0);}}
});
