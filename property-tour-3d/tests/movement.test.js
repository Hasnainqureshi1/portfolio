import test from "node:test";
import assert from "node:assert/strict";
import {isPositionValid,resolveMovement,normalizeInput,currentRoom} from "../movement.js";

const floors=[{bounds:[0,4.2,0,6.2]},{bounds:[0,2.4,6.2,7.6]},{bounds:[4.35,7.75,3.2,7.6]},{bounds:[4.2,4.35,4.6,5.6]}];
const colliders=[{minX:-.075,maxX:.075,minZ:0,maxZ:6.2},{minX:4.125,maxX:4.275,minZ:0,maxZ:4.6},{minX:4.125,maxX:4.275,minZ:5.6,maxZ:6.2},{minX:4.275,maxX:4.425,minZ:3.2,maxZ:4.6},{minX:4.275,maxX:4.425,minZ:5.6,maxZ:7.6},{minX:7.675,maxX:7.825,minZ:3.2,maxZ:7.6}];
const config={radius:.22,maxSubstep:.05,floors,colliders};

test("spawns are valid",()=>{assert.equal(isPositionValid(1.7,1.8,.22,floors,colliders),true);assert.equal(isPositionValid(6,4.1,.22,floors,colliders),true)});
test("solid walls block movement",()=>{assert.equal(isPositionValid(.1,2,.22,floors,colliders),false);assert.equal(isPositionValid(7.7,5,.22,floors,colliders),false)});
test("doorway permits walking both ways",()=>{let p=resolveMovement({x:4,z:5.1},.8,0,config);assert.ok(p.x>4.5);p=resolveMovement({x:4.55,z:5.1},-.8,0,config);assert.ok(p.x<4.1)});
test("jamb blocks diagonal corner tunneling",()=>{const p=resolveMovement({x:3.9,z:4.4},.8,.3,config);assert.ok(p.z<4.6||p.x<4.2)});
test("input normalizes diagonals and room detection works",()=>{assert.ok(Math.abs(Math.hypot(...Object.values(normalizeInput(1,1)))-1)<1e-9);assert.equal(currentRoom(6,5),"bedroom")});
