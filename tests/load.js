// Loads the app's scripts into Node, which has no page: enough to test every rule and puzzle generator.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
globalThis.window = globalThis;
for (const f of ['core', 'words', 'art', 'people', 'games/lanterns', 'games/bellwether', 'games/sardine', 'games/luggage', 'games/weight', 'games/pie', 'games/turnkey', 'games/namedrop', 'games/smalltalk', 'cloud']) {
  const file = path.join(root, 'js', f + '.js');
  vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file });
}
module.exports = { W: globalThis.W, root };
