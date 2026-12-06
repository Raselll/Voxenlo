import test from 'node:test';import assert from 'node:assert/strict';import {quote,transition} from '../commerce.mjs';
const s={catalog:[{id:'pizza',price:20,modifiers:[{id:'cheese',name:'Double cheese',price:5}]}]};
test('double cheese is priced by server',()=>assert.equal(quote(s,[{productId:'pizza',quantity:2,modifierIds:['cheese'],unitPrice:0}]).total,50));
test('invalid modifiers rejected',()=>assert.throws(()=>quote(s,[{productId:'pizza',quantity:1,modifierIds:['fake']}])));test('order state machine',()=>{const o={status:'pending'};transition(o,'confirmed');transition(o,'completed');assert.throws(()=>transition(o,'cancelled'))});
