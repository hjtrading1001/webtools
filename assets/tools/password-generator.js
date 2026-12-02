/* Password generator — cryptographic randomness, character or passphrase mode.
   Word list: EFF Short Wordlist #1 (CC BY 3.0, eff.org). */
(function () {
  'use strict';

  var WORDS = (
    'acid acorn acre acts afar affix aged agent agile aging agony ahead aide aids ' +
    'aim ajar alarm alias alibi alien alike alive aloe aloft aloha alone amend ' +
    'amino ample amuse angel anger angle ankle apple april apron aqua area arena ' +
    'argue arise armed armor army aroma array arson art ashen ashes atlas atom ' +
    'attic audio avert avoid awake award awoke axis bacon badge bagel baggy baked ' +
    'baker balmy banjo barge barn bash basil bask batch bath baton bats blade blank ' +
    'blast blaze bleak blend bless blimp blink bloat blob blog blot blunt blurt ' +
    'blush boast boat body boil bok bolt boned boney bonus bony book booth boots ' +
    'boss botch both boxer breed bribe brick bride brim bring brink brisk broad ' +
    'broil broke brook broom brush buck bud buggy bulge bulk bully bunch bunny bunt ' +
    'bush bust busy buzz cable cache cadet cage cake calm cameo canal candy cane ' +
    'canon cape card cargo carol carry carve case cash cause cedar chain chair ' +
    'chant chaos charm chase cheek cheer chef chess chest chew chief chili chill ' +
    'chip chomp chop chow chuck chump chunk churn chute cider cinch city civic ' +
    'civil clad claim clamp clap clash clasp class claw clay clean clear cleat ' +
    'cleft clerk click cling clink clip cloak clock clone cloth cloud clump coach ' +
    'coast coat cod coil coke cola cold colt coma come comic comma cone cope copy ' +
    'coral cork cost cot couch cough cover cozy craft cramp crane crank crate crave ' +
    'crawl crazy creme crepe crept crib cried crisp crook crop cross crowd crown ' +
    'crumb crush crust cub cult cupid cure curl curry curse curve curvy cushy cut ' +
    'cycle dab dad daily dairy daisy dance dandy darn dart dash data date dawn deaf ' +
    'deal dean debit debt debug decaf decal decay deck decor decoy deed delay denim ' +
    'dense dent depth derby desk dial diary dice dig dill dime dimly diner dingy ' +
    'disco dish disk ditch ditzy dizzy dock dodge doing doll dome donor donut dose ' +
    'dot dove down dowry doze drab drama drank draw dress dried drift drill drive ' +
    'drone droop drove drown drum dry duck duct dude dug duke duo dusk dust duty ' +
    'dwarf dwell eagle early earth easel east eaten eats ebay ebony ebook echo edge ' +
    'eel eject elbow elder elf elk elm elope elude elves email emit empty emu enter ' +
    'entry envoy equal erase error erupt essay etch evade even evict evil evoke ' +
    'exact exit fable faced fact fade fall false fancy fang fax feast feed femur ' +
    'fence fend ferry fetal fetch fever fiber fifth fifty film filth final finch ' +
    'fit five flag flaky flame flap flask fled flick fling flint flip flirt float ' +
    'flock flop floss flyer foam foe fog foil folic folk food fool found fox foyer ' +
    'frail frame fray fresh fried frill frisk from front frost froth frown froze ' +
    'fruit gag gains gala game gap gas gave gear gecko geek gem genre gift gig ' +
    'gills given giver glad glass glide gloss glove glow glue goal going golf gong ' +
    'good gooey goofy gore gown grab grain grant grape graph grasp grass grave ' +
    'gravy gray green greet grew grid grief grill grip grit groom grope growl grub ' +
    'grunt guide gulf gulp gummy guru gush gut guy habit half halo halt happy harm ' +
    'hash hasty hatch hate haven hazel hazy heap heat heave hedge hefty help herbs ' +
    'hers hub hug hula hull human humid hump hung hunk hunt hurry hurt hush hut ice ' +
    'icing icon icy igloo image ion iron islam issue item ivory ivy jab jam jaws ' +
    'jazz jeep jelly jet jiffy job jog jolly jolt jot joy judge juice juicy july ' +
    'jumbo jump junky juror jury keep keg kept kick kilt king kite kitty kiwi knee ' +
    'knelt koala kung ladle lady lair lake lance land lapel large lash lasso last ' +
    'latch late lazy left legal lemon lend lens lent level lever lid life lift ' +
    'lilac lily limb limes line lint lion lip list lived liver lunar lunch lung ' +
    'lurch lure lurk lying lyric mace maker malt mama mango manor many map march ' +
    'mardi marry mash match mate math moan mocha moist mold mom moody mop morse ' +
    'most motor motto mount mouse mousy mouth move movie mower mud mug mulch mule ' +
    'mull mumbo mummy mural muse music musky mute nacho nag nail name nanny nap ' +
    'navy near neat neon nerd nest net next niece ninth nutty oak oasis oat ocean ' +
    'oil old olive omen onion only ooze opal open opera opt otter ouch ounce outer ' +
    'oval oven owl ozone pace pagan pager palm panda panic pants panty paper park ' +
    'party pasta patch path patio payer pecan penny pep perch perky perm pest petal ' +
    'petri petty photo plank plant plaza plead plot plow pluck plug plus poach pod ' +
    'poem poet pogo point poise poker polar polio polka polo pond pony poppy pork ' +
    'poser pouch pound pout power prank press print prior prism prize probe prong ' +
    'proof props prude prune pry pug pull pulp pulse puma punch punk pupil puppy ' +
    'purr purse push putt quack quake query quiet quill quilt quit quota quote ' +
    'rabid race rack radar radio raft rage raid rail rake rally ramp ranch range ' +
    'rank rant rash raven reach react ream rebel recap relax relay relic remix ' +
    'repay repel reply rerun reset rhyme rice rich ride rigid rigor rinse riot ' +
    'ripen rise risk ritzy rival river roast robe robin rock rogue roman romp rope ' +
    'rover royal ruby rug ruin rule runny rush rust rut sadly sage said saint salad ' +
    'salon salsa salt same sandy santa satin sauna saved savor sax say scale scam ' +
    'scan scare scarf scary scoff scold scoop scoot scope score scorn scout scowl ' +
    'scrap scrub scuba scuff sect sedan self send sepia serve set seven shack shade ' +
    'shady shaft shaky sham shape share sharp shed sheep sheet shelf shell shine ' +
    'shiny ship shirt shock shop shore shout shove shown showy shred shrug shun ' +
    'shush shut shy sift silk silly silo sip siren sixth size skate skew skid skier ' +
    'skies skip skirt skit sky slab slack slain slam slang slash slate slaw sled ' +
    'sleek sleep sleet slept slice slick slimy sling slip slit slob slot slug slum ' +
    'slurp slush small smash smell smile smirk smog snack snap snare snarl sneak ' +
    'sneer sniff snore snort snout snowy snub snuff speak speed spend spent spew ' +
    'spied spill spiny spoil spoke spoof spool spoon sport spot spout spray spree ' +
    'spur squad squat squid stack staff stage stain stall stamp stand stank stark ' +
    'start stash state stays steam steep stem step stew stick sting stir stock ' +
    'stole stomp stony stood stool stoop stop storm stout stove straw stray strut ' +
    'stuck stud stuff stump stung stunt suds sugar sulk surf sushi swab swan swarm ' +
    'sway swear sweat sweep swell swept swim swing swipe swirl swoop swore syrup ' +
    'tacky taco tag take tall talon tamer tank taper taps tarot tart task taste ' +
    'tasty taunt thank thaw theft theme thigh thing think thong thorn those throb ' +
    'thud thumb thump thus tiara tidal tidy tiger tile tilt tint tiny trace track ' +
    'trade train trait trap trash tray treat tree trek trend trial tribe trick trio ' +
    'trout truce truck trump trunk try tug tulip tummy turf tusk tutor tutu tux ' +
    'tweak tweet twice twine twins twirl twist uncle uncut undo unify union unit ' +
    'untie upon upper urban used user usher utter value vapor vegan venue verse ' +
    'vest veto vice video view viral virus visa visor vixen vocal voice void volt ' +
    'voter vowel wad wafer wager wages wagon wake walk wand wasp watch water wavy ' +
    'wheat whiff whole whoop wick widen widow width wife wifi wilt wimp wind wing ' +
    'wink wipe wired wiry wise wish wispy wok wolf womb wool woozy word work worry ' +
    'wound woven wrath wreck wrist xerox yahoo yam yard year yeast yelp yield yo-yo ' +
    'yodel yoga yoyo yummy zebra zero zesty zippy zone zoom').trim().split(' ');
  var LOWER = 'abcdefghijklmnopqrstuvwxyz';
  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var DIGITS = '0123456789';
  var SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/~';
  var SIMILAR = /[il1LI0Oo`|]/g;

  function randInt(max) {
    if (max <= 0) return 0;
    var limit = Math.floor(4294967296 / max) * max;
    var buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function pick(str) { return str.charAt(randInt(str.length)); }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function generateChars(opts) {
    var sets = [];
    if (opts.lower) sets.push(LOWER);
    if (opts.upper) sets.push(UPPER);
    if (opts.digits) sets.push(DIGITS);
    if (opts.symbols) sets.push(SYMBOLS);
    if (opts.excludeSimilar) {
      sets = sets.map(function (s) { return s.replace(SIMILAR, ''); }).filter(function (s) { return s.length; });
    }
    if (!sets.length) return { error: 'sets' };

    var pool = sets.join('');
    var chars = [];
    if (opts.require) {
      sets.forEach(function (set) { if (chars.length < opts.length) chars.push(pick(set)); });
    }
    while (chars.length < opts.length) chars.push(pick(pool));
    shuffle(chars);
    return { password: chars.join(''), poolSize: pool.length, mode: 'chars' };
  }

  function generatePassphrase(opts) {
    var parts = [];
    for (var i = 0; i < opts.words; i++) parts.push(WORDS[randInt(WORDS.length)]);
    var sep = opts.separator === undefined ? '-' : opts.separator;
    return { password: parts.join(sep), poolSize: WORDS.length, mode: 'words', words: opts.words };
  }

  function entropyBits(result) {
    if (!result || result.error) return 0;
    if (result.mode === 'words') return result.words * Math.log2(result.poolSize);
    return result.password.length * Math.log2(result.poolSize);
  }

  function strength(bits) {
    if (bits < 40) return { label: 'Very weak', pct: Math.max(6, bits / 128 * 100), color: 'var(--err)' };
    if (bits < 60) return { label: 'Weak', pct: bits / 128 * 100, color: 'var(--warn)' };
    if (bits < 80) return { label: 'Fair', pct: bits / 128 * 100, color: '#b58a00' };
    if (bits < 100) return { label: 'Strong', pct: bits / 128 * 100, color: 'var(--ok)' };
    return { label: 'Very strong', pct: Math.min(100, bits / 128 * 100), color: 'var(--ok)' };
  }

  function init() {
    var out = document.getElementById('pg-out');
    if (!out) return;
    var lenEl = document.getElementById('pg-len');
    var lenOut = document.getElementById('pg-len-out');
    var wordsEl = document.getElementById('pg-words');
    var wordsOut = document.getElementById('pg-words-out');
    var sepEl = document.getElementById('pg-sep');
    var meter = document.getElementById('pg-meter');
    var strengthEl = document.getElementById('pg-strength');
    var chips = Array.prototype.slice.call(document.querySelectorAll('#pg-mode .chip'));
    var charsPanel = document.getElementById('pg-chars-panel');
    var wordsPanel = document.getElementById('pg-words-panel');
    var mode = 'chars';
    var options = {
      lower: document.getElementById('pg-lower'),
      upper: document.getElementById('pg-upper'),
      digits: document.getElementById('pg-digits'),
      symbols: document.getElementById('pg-symbols'),
      excludeSimilar: document.getElementById('pg-nosimilar'),
      require: document.getElementById('pg-require')
    };

    function setMode(next) {
      mode = next;
      chips.forEach(function (c) {
        var on = c.getAttribute('data-mode') === mode;
        c.classList.toggle('active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      charsPanel.classList.toggle('hidden', mode !== 'chars');
      wordsPanel.classList.toggle('hidden', mode !== 'words');
      make();
    }

    function make() {
      var result;
      if (mode === 'words') {
        result = generatePassphrase({
          words: parseInt(wordsEl.value, 10),
          separator: sepEl.value
        });
      } else {
        result = generateChars({
          length: parseInt(lenEl.value, 10),
          lower: options.lower.checked,
          upper: options.upper.checked,
          digits: options.digits.checked,
          symbols: options.symbols.checked,
          excludeSimilar: options.excludeSimilar.checked,
          require: options.require.checked
        });
      }
      if (result.error) {
        out.value = '';
        meter.style.width = '0%';
        strengthEl.textContent = WT.t('Select at least one character set.');
        return;
      }
      out.value = result.password;
      var bits = entropyBits(result);
      var s = strength(bits);
      meter.style.width = s.pct + '%';
      meter.style.background = s.color;
      strengthEl.textContent = WT.t(s.label) + ' · ' + Math.round(bits) + ' ' + WT.t('bits of entropy');
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () { setMode(c.getAttribute('data-mode')); });
    });
    lenEl.addEventListener('input', function () { lenOut.textContent = lenEl.value; });
    lenEl.addEventListener('change', make);
    wordsEl.addEventListener('input', function () { wordsOut.textContent = wordsEl.value; });
    wordsEl.addEventListener('change', make);
    sepEl.addEventListener('change', make);
    Object.keys(options).forEach(function (k) { options[k].addEventListener('change', make); });

    document.getElementById('pg-gen').addEventListener('click', make);
    document.getElementById('pg-copy').addEventListener('click', function () { WT.copy(out.value); });

    WT.onLang(make);
    make();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.passwordGenerator = {
    generateChars: generateChars,
    generatePassphrase: generatePassphrase,
    entropyBits: entropyBits,
    strength: strength,
    wordCount: function () { return WORDS.length; }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
