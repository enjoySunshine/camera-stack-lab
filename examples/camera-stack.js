'use strict';
var numbers = require('../lib/utils/numbers.js');
var MP4 = require('../lib/mp4/mp4-generator.js');

function check(value, hi, lo) {
  var b = numbers.pairBytes(value);
  if (!b || b[0] !== hi || b[1] !== lo) throw new Error('pair ' + value);
}
check(0, 0, 0);
check(1, 0, 1);
check(-1, 255, 255);
check(-2, 255, 254);
check(2, 0, 2);

function cam(id, layer, group) {
  var t = { id: id, type: 'video', width: 320, height: 180, sps: [new Uint8Array([1])], pps: [new Uint8Array([2])] };
  if (layer !== undefined) t.layer = layer;
  if (group !== undefined) t.altGroup = group;
  return t;
}
function signed(b0, b1) {
  var n = (b0 << 8) | b1;
  if (n >= 32768) n -= 65536;
  return n;
}
function stacks(tracks) {
  var bytes = MP4.initSegment(tracks);
  var found = [];
  var i;
  for (i = 0; i < bytes.length - 4; i++) {
    if (bytes[i] === 0x74 && bytes[i+1] === 0x6b && bytes[i+2] === 0x68 && bytes[i+3] === 0x64) {
      found.push(signed(bytes[i+36], bytes[i+37]) + ',' + signed(bytes[i+38], bytes[i+39]));
    }
  }
  return found;
}
function row(name, tracks) {
  var v = stacks(tracks);
  process.stdout.write([name, v[0] || '', v[1] || ''].join('\t') + '\n');
}
row('plain', [cam(1), cam(2)]);
row('front', [cam(1), cam(2, -1)]);
row('group', [cam(1), cam(2, undefined, 1)]);
row('both', [cam(1, 0, 1), cam(2, -1, 1)]);
row('deep', [cam(1), cam(2, 2, 0)]);
row('swap', [cam(1, -1, 2), cam(2, 1, 0)]);
row('wide', [cam(1), cam(2, -2, 3)]);
