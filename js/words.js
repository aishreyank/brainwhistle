/* Words for Printer's Pie, grouped by length. */
(function () {
  'use strict';
  const W = window.W, list = t => t.trim().split(/\s+/);
  W.words = {
    4: list(`bird lamp frog milk drum gold jump kite lion moon pond rain sand tree wolf yarn coin desk fern gift hill king leaf
      navy oven quiz ruby soup tent vase wind bold calm dawn echo farm glow harp iron jazz knot lime mint opal rust snow tuna
      undo wave yoga zoom cube duck flag hawk jury lawn maze plum silk twig verb`),
    5: list(`apple beach cloud dance eagle flame grape house ivory jelly knife lemon mango night ocean piano queen river stone
      tiger uncle vivid whale youth zebra brave candy dream earth fairy ghost happy index judge koala light money noise olive
      pearl quiet robot sugar table voice water bread chair daisy elbow frost globe honey juice kayak laugh music north onion
      paint storm train wheat bloom crown field plant brick shelf clock smile`),
    6: list(`animal bridge candle desert engine forest garden hammer island jungle kitten ladder magnet napkin orange pencil
      quartz rabbit saddle tunnel violin window yellow zipper anchor basket castle dragon energy flower guitar honest jacket
      kernel legend mirror needle oyster parrot rocket silver turtle velvet walnut winter bottle circle donkey expert famous
      gentle helmet copper marble puzzle ribbon spider throne planet butter meadow`),
    7: list(`balance cabinet diamond evening fiction giraffe harvest impulse journey kitchen lantern monster network octopus
      penguin quarter rainbow sparrow thunder unicorn victory whisper cushion dolphin feather gallery history justice kingdom
      library morning nothing orchard pattern popcorn sailing teacher village weather blanket captain compass freedom glacier
      horizon lobster mustard pyramid station trumpet volcano curtain`),
    8: list(`aircraft birthday calendar dinosaur elephant festival greeting hospital keyboard language mountain notebook
      opposite painting question reminder sandwich treasure umbrella vacation backpack carnival daughter envelope firework
      goldfish homework infinity junction landmark magazine necklace overcoat porridge research scissors shoulder spectrum
      squirrel starfish sunshine together triangle universe windmill wildlife yourself`)
  };
  // Other real words made of exactly the same letters. These count as right too.
  const also = list(`palm loin mono rani flow fowl nary icon cion gink flea feal bury opus save aves clam wand noir nori inro
    mile owns sown wons aunt lump ilks ruts tonk
    could caned acned pager gaper parge melon among thing canoe notes onset tones steno seton wheal braze armed madre derma
    heart hater rathe nixed eosin voile paler parle quite guars gaurs bleat blate beard bared debar ardeb below bowel forts
    bogle thorn inapt pinta patin morts riant tarin filed flied felid flesh limes miles slime
    manila lamina lanced rested deters foster softer fortes danger gander ranged larded raddle onager addles archon rancho
    cleats gyrene fowler reflow wolfer ethnos storey toyers tyroes raptor sliver livers livres twiner cleric ramble ambler
    blamer lamber prides spired redips hornet platen
    thicken mentors allergy largely regally cheater hectare recheat reteach whereat wreathe gracile bolster nilgais
    evocator searcher integral altering alerting relating tanglier austerer crumpets`);
  const key = w => [...w].sort().join(''), real = {};
  Object.values(W.words).flat().concat(also).forEach(w => { (real[key(w)] = real[key(w)] || new Set()).add(w); });
  W.isWord = w => !!real[key(w)] && real[key(w)].has(w);
  W.alsoWords = also;
})();
