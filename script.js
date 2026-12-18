/* ==========================================================================
   KING'S TABLE — Official Movie Promotional Game (KING 2026)
   Pure Vanilla JS (Works directly via file:// without a server)
   ========================================================================== */

(function (globalScope) {
  "use strict";

  /* ------------------------------------------------------------------------
     1. CONFIGURABLE ASSETS, ROUNDS & PROMOTIONAL LINKS (EASY TO EDIT)
     ------------------------------------------------------------------------ */
  const PROMO_LINKS = {
    // Replace these placeholder URLs with the official movie trailer & booking links
    trailerUrl: "https://example.com/king-2026-trailer",
    bookingUrl: "https://example.com/king-2026-book-tickets"
  };

  const SOUND_FILES = {
    click: "assets/sounds/click.wav",
    deal: "assets/sounds/deal.wav",
    flip: "assets/sounds/flip.wav",
    shuffle: "assets/sounds/shuffle.wav",
    victory: "assets/sounds/victory.wav",
    defeat: "assets/sounds/defeat.wav",
    kingReveal: "assets/sounds/king-reveal.wav"
  };

  // Official movie photographs featured inside Court & Ace cards (no crop/stretch)
  const CARD_ARTWORK_MAP = {
    13: {
      hearts: "assets/king-character.png",
      spades: "assets/opponents/king.jpg",
      diamonds: "assets/opponents/king-boss-intro.jpg",
      clubs: "assets/poster.jpg"
    },
    14: {
      spades: "assets/poster.jpg",
      hearts: "assets/king-character.png",
      diamonds: "assets/opponents/king-boss-intro.jpg",
      clubs: "assets/promo-still.jpg"
    },
    12: {
      hearts: "assets/opponents/king-defeat.jpg",
      diamonds: "assets/opponents/king-defeat.jpg",
      spades: "assets/promo-still.jpg",
      clubs: "assets/promo-still.jpg"
    },
    11: {
      hearts: "assets/promo-still.jpg",
      diamonds: "assets/promo-still.jpg",
      spades: "assets/opponents/king-defeat.jpg",
      clubs: "assets/opponents/king-defeat.jpg"
    }
  };

  const ROUNDS_CONFIG = [
    {
      round: 1,
      roman: "I",
      name: "The Rookie",
      portrait: "assets/opponents/rookie.png",
      difficultyLabel: "DIFFICULTY ★☆☆☆☆",
      difficultyLevel: 1,
      targetHandWins: 2,
      duelLabel: "BEST OF 3",
      baseBonus: 200,
      quote: "Everyone starts somewhere. Few survive the table."
    },
    {
      round: 2,
      roman: "II",
      name: "The Gambler",
      portrait: "assets/opponents/gambler.png",
      difficultyLabel: "DIFFICULTY ★★☆☆☆",
      difficultyLevel: 2,
      targetHandWins: 2,
      duelLabel: "BEST OF 3",
      baseBonus: 350,
      quote: "High risk, ruthless instincts. Never blink first."
    },
    {
      round: 3,
      roman: "III",
      name: "The Deceiver",
      portrait: "assets/opponents/deceiver.png",
      difficultyLabel: "DIFFICULTY ★★★☆☆",
      difficultyLevel: 3,
      targetHandWins: 2,
      duelLabel: "BEST OF 3",
      baseBonus: 500,
      quote: "Every card tells a lie until it hits the felt."
    },
    {
      round: 4,
      roman: "IV",
      name: "The Rival",
      portrait: "assets/opponents/rival.png",
      difficultyLabel: "DIFFICULTY ★★★★☆",
      difficultyLevel: 4,
      targetHandWins: 2,
      duelLabel: "BEST OF 3",
      baseBonus: 700,
      quote: "One seat stands between you and the crown."
    },
    {
      round: 5,
      roman: "V",
      name: "THE KING",
      portrait: "assets/opponents/king.jpg",
      bossIntroImage: "assets/opponents/king-boss-intro.jpg",
      difficultyLabel: "DIFFICULTY ★★★★★",
      difficultyLevel: 5,
      targetHandWins: 3,
      duelLabel: "BEST OF 5",
      baseBonus: 1000,
      quote: "Everyone has a game to play. Let's see yours."
    }
  ];

  const STORAGE_KEY = "kings_table_save_v1";
  const MAX_EXCHANGES = 3;
  const TOTAL_ROUNDS = 5;
  const WINS_REQUIRED = 3;

  /* ------------------------------------------------------------------------
     2. STANDARD 52-CARD DECK & PURE POKER EVALUATION ENGINE
     ------------------------------------------------------------------------ */
  const SUITS = [
    { id: "hearts", symbol: "♥", color: "red", label: "Hearts" },
    { id: "diamonds", symbol: "♦", color: "red", label: "Diamonds" },
    { id: "clubs", symbol: "♣", color: "black", label: "Clubs" },
    { id: "spades", symbol: "♠", color: "black", label: "Spades" }
  ];

  const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

  const HAND_CATEGORIES = [
    "High Card",
    "One Pair",
    "Two Pair",
    "Three of a Kind",
    "Straight",
    "Flush",
    "Full House",
    "Four of a Kind",
    "Straight Flush",
    "Royal Flush"
  ];

  function rankToShort(rank) {
    if (rank === 14) return "A";
    if (rank === 13) return "K";
    if (rank === 12) return "Q";
    if (rank === 11) return "J";
    return String(rank);
  }

  function rankToName(rank, plural) {
    const singular = {
      14: "Ace",
      13: "King",
      12: "Queen",
      11: "Jack",
      10: "10",
      9: "9",
      8: "8",
      7: "7",
      6: "6",
      5: "5",
      4: "4",
      3: "3",
      2: "2"
    }[rank] || String(rank);

    if (!plural) return singular;
    if (rank === 6) return "Sixes";
    if (rank >= 2 && rank <= 10) return singular + "s";
    return singular + "s";
  }

  function createStandardDeck() {
    const deck = [];
    for (let s = 0; s < SUITS.length; s++) {
      const suit = SUITS[s];
      for (let r = 0; r < RANKS.length; r++) {
        const rank = RANKS[r];
        deck.push({
          id: suit.id + "-" + rank,
          suit: suit.id,
          symbol: suit.symbol,
          color: suit.color,
          rank: rank,
          label: rankToShort(rank)
        });
      }
    }
    return deck;
  }

  function shuffleDeck(cards, rng) {
    const arr = cards.slice();
    const randomFn = typeof rng === "function" ? rng : Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(randomFn() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function assertNoDuplicateCards(cards) {
    const seen = new Set();
    for (let i = 0; i < cards.length; i++) {
      const key = cards[i].suit + "-" + cards[i].rank;
      if (seen.has(key)) {
        throw new Error("Duplicate card detected: " + key);
      }
      seen.add(key);
    }
  }

  /**
   * Evaluates a 5-card standard poker hand accurately.
   * Handles Ace-high (10-J-Q-K-A) and Ace-low (A-2-3-4-5) straights,
   * plus exact multi-kicker tiebreakers.
   */
  function evaluateHand(cards) {
    if (!Array.isArray(cards) || cards.length !== 5) {
      throw new Error("A poker hand must contain exactly 5 cards.");
    }
    assertNoDuplicateCards(cards);

    const ranksDesc = cards.map(function (c) { return c.rank; }).sort(function (a, b) { return b - a; });
    const firstSuit = cards[0].suit;
    const isFlush = cards.every(function (c) { return c.suit === firstSuit; });

    const countMap = new Map();
    for (let i = 0; i < cards.length; i++) {
      const r = cards[i].rank;
      countMap.set(r, (countMap.get(r) || 0) + 1);
    }

    const groups = Array.from(countMap.entries()).map(function (entry) {
      return { rank: entry[0], count: entry[1] };
    });
    groups.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return b.rank - a.rank;
    });

    let isStraight = false;
    let straightHigh = 0;
    if (groups.length === 5) {
      if (ranksDesc[0] - ranksDesc[4] === 4) {
        isStraight = true;
        straightHigh = ranksDesc[0];
      } else if (
        ranksDesc[0] === 14 &&
        ranksDesc[1] === 5 &&
        ranksDesc[2] === 4 &&
        ranksDesc[3] === 3 &&
        ranksDesc[4] === 2
      ) {
        // Ace-low Wheel Straight (A-2-3-4-5) -> 5-high
        isStraight = true;
        straightHigh = 5;
      }
    }

    let categoryRank = 0;
    let tiebreakers = ranksDesc;
    let detail = rankToName(ranksDesc[0]) + " High";

    if (isFlush && isStraight && straightHigh === 14) {
      categoryRank = 9;
      tiebreakers = [14];
      detail = "Ace-High";
    } else if (isFlush && isStraight) {
      categoryRank = 8;
      tiebreakers = [straightHigh];
      detail = rankToName(straightHigh) + "-High";
    } else if (groups[0].count === 4) {
      categoryRank = 7;
      tiebreakers = [groups[0].rank, groups[1].rank];
      detail = rankToName(groups[0].rank, true);
    } else if (groups[0].count === 3 && groups[1].count === 2) {
      categoryRank = 6;
      tiebreakers = [groups[0].rank, groups[1].rank];
      detail = rankToName(groups[0].rank, true) + " full of " + rankToName(groups[1].rank, true);
    } else if (isFlush) {
      categoryRank = 5;
      tiebreakers = ranksDesc;
      detail = rankToName(ranksDesc[0]) + "-High";
    } else if (isStraight) {
      categoryRank = 4;
      tiebreakers = [straightHigh];
      detail = rankToName(straightHigh) + "-High";
    } else if (groups[0].count === 3) {
      categoryRank = 3;
      tiebreakers = [groups[0].rank, groups[1].rank, groups[2].rank];
      detail = rankToName(groups[0].rank, true);
    } else if (groups[0].count === 2 && groups[1].count === 2) {
      categoryRank = 2;
      tiebreakers = [groups[0].rank, groups[1].rank, groups[2].rank];
      detail = rankToName(groups[0].rank, true) + " & " + rankToName(groups[1].rank, true);
    } else if (groups[0].count === 2) {
      categoryRank = 1;
      tiebreakers = [groups[0].rank, groups[1].rank, groups[2].rank, groups[3].rank];
      detail = rankToName(groups[0].rank, true);
    }

    const categoryName = HAND_CATEGORIES[categoryRank];

    let numericScore = categoryRank * 100000000;
    for (let t = 0; t < tiebreakers.length; t++) {
      numericScore += tiebreakers[t] * Math.pow(15, 4 - t);
    }

    return {
      categoryRank: categoryRank,
      categoryName: categoryName,
      detail: detail,
      displayText: categoryRank === 0 ? categoryName + " (" + rankToShort(ranksDesc[0]) + ")" : categoryName + " (" + detail + ")",
      tiebreakers: tiebreakers,
      numericScore: numericScore
    };
  }

  /**
   * Compares two evaluated hands.
   * Returns 1 if handA wins, -1 if handB wins, 0 if exact tie.
   */
  function compareHands(evalA, evalB) {
    if (evalA.categoryRank !== evalB.categoryRank) {
      return evalA.categoryRank > evalB.categoryRank ? 1 : -1;
    }
    const len = Math.max(evalA.tiebreakers.length, evalB.tiebreakers.length);
    for (let i = 0; i < len; i++) {
      const a = evalA.tiebreakers[i] || 0;
      const b = evalB.tiebreakers[i] || 0;
      if (a !== b) return a > b ? 1 : -1;
    }
    return 0;
  }

  /* ------------------------------------------------------------------------
     3. OPPONENT CARD EXCHANGE AI (5 DIFFICULTY TIERS, 0..3 CARDS MAX)
     ------------------------------------------------------------------------ */

  function findFourToFlushDiscardIndex(hand) {
    const suitCounts = {};
    for (let i = 0; i < hand.length; i++) {
      const s = hand[i].suit;
      suitCounts[s] = (suitCounts[s] || 0) + 1;
    }
    for (const s in suitCounts) {
      if (suitCounts[s] === 4) {
        for (let i = 0; i < hand.length; i++) {
          if (hand[i].suit !== s) return i;
        }
      }
    }
    return -1;
  }

  function findFourToStraightInfo(hand) {
    for (let skip = 0; skip < 5; skip++) {
      const four = [];
      for (let i = 0; i < 5; i++) {
        if (i !== skip) four.push(hand[i].rank);
      }
      const unique = Array.from(new Set(four)).sort(function (a, b) { return a - b; });
      if (unique.length !== 4) continue;

      const span = unique[3] - unique[0];
      if (span <= 4) {
        const isOpen = span === 3 && unique[0] > 2 && unique[3] < 14;
        return { discardIndex: skip, isOpenEnded: isOpen };
      }
      if (unique[3] === 14) {
        const low = [1, unique[0], unique[1], unique[2]].sort(function (a, b) { return a - b; });
        if (low[3] - low[0] <= 4) {
          return { discardIndex: skip, isOpenEnded: false };
        }
      }
    }
    return null;
  }

  function findFourToStraightFlushDiscardIndex(hand) {
    for (let skip = 0; skip < 5; skip++) {
      const four = [];
      for (let i = 0; i < 5; i++) {
        if (i !== skip) four.push(hand[i]);
      }
      const suit = four[0].suit;
      if (!four.every(function (c) { return c.suit === suit; })) continue;
      const ranks = four.map(function (c) { return c.rank; }).sort(function (a, b) { return a - b; });
      if (ranks[3] - ranks[0] <= 4) return skip;
      if (ranks[3] === 14) {
        const low = [1, ranks[0], ranks[1], ranks[2]].sort(function (a, b) { return a - b; });
        if (low[3] - low[0] <= 4) return skip;
      }
    }
    return -1;
  }

  function getKeepIndicesForMadeGroups(hand, minGroupSize) {
    const counts = {};
    for (let i = 0; i < hand.length; i++) {
      counts[hand[i].rank] = (counts[hand[i].rank] || 0) + 1;
    }
    const discard = [];
    for (let i = 0; i < hand.length; i++) {
      if (counts[hand[i].rank] < minGroupSize) {
        discard.push(i);
      }
    }
    return discard;
  }

  function getDiscardAllExceptTopN(hand, keepCount) {
    const indexed = hand.map(function (card, idx) {
      return { rank: card.rank, idx: idx };
    });
    indexed.sort(function (a, b) { return b.rank - a.rank; });
    const keepSet = new Set(indexed.slice(0, keepCount).map(function (item) { return item.idx; }));
    const discard = [];
    for (let i = 0; i < hand.length; i++) {
      if (!keepSet.has(i)) discard.push(i);
    }
    return discard;
  }

  function chooseMasterKingDiscards(hand, rng) {
    const handIds = new Set(hand.map(function (c) { return c.id; }));
    const unseen = createStandardDeck().filter(function (c) { return !handIds.has(c.id); });
    const randomFn = typeof rng === "function" ? rng : Math.random;

    const subsets = [[]];
    for (let i = 0; i < 5; i++) {
      subsets.push([i]);
      for (let j = i + 1; j < 5; j++) {
        subsets.push([i, j]);
        for (let k = j + 1; k < 5; k++) {
          subsets.push([i, j, k]);
        }
      }
    }

    let bestSubset = [];
    let bestAvgScore = -1;

    for (let s = 0; s < subsets.length; s++) {
      const discard = subsets[s];
      const discardSet = new Set(discard);
      const kept = [];
      for (let i = 0; i < 5; i++) {
        if (!discardSet.has(i)) kept.push(hand[i]);
      }

      let avgScore = 0;
      if (discard.length === 0) {
        avgScore = evaluateHand(kept).numericScore;
      } else if (discard.length === 1) {
        let total = 0;
        for (let u = 0; u < unseen.length; u++) {
          const candidate = [kept[0], kept[1], kept[2], kept[3], unseen[u]];
          total += evaluateHand(candidate).numericScore;
        }
        avgScore = total / unseen.length;
      } else {
        const samples = 64;
        let total = 0;
        const need = discard.length;
        for (let m = 0; m < samples; m++) {
          const drawn = [];
          const picked = new Set();
          while (drawn.length < need) {
            const idx = Math.floor(randomFn() * unseen.length);
            if (!picked.has(idx)) {
              picked.add(idx);
              drawn.push(unseen[idx]);
            }
          }
          const candidate = kept.concat(drawn);
          total += evaluateHand(candidate).numericScore;
        }
        avgScore = total / samples;
      }

      if (avgScore > bestAvgScore) {
        bestAvgScore = avgScore;
        bestSubset = discard;
      }
    }

    return bestSubset;
  }

  function chooseOpponentDiscards(hand, difficultyLevel, rng) {
    const evalResult = evaluateHand(hand);
    const cat = evalResult.categoryRank;
    const randomFn = typeof rng === "function" ? rng : Math.random;

    if (difficultyLevel >= 5) {
      return chooseMasterKingDiscards(hand, randomFn);
    }

    if (difficultyLevel === 1) {
      if (cat >= 4) return [];
      if (cat === 3 || cat === 2) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
      if (cat === 1) {
        const d = getKeepIndicesForMadeGroups(hand, 2);
        return randomFn() < 0.45 ? d.slice(0, 2) : d.slice(0, MAX_EXCHANGES);
      }
      return getDiscardAllExceptTopN(hand, randomFn() < 0.5 ? 2 : 3).slice(0, MAX_EXCHANGES);
    }

    if (difficultyLevel === 2) {
      if (cat >= 4) return [];
      const flushDraw = findFourToFlushDiscardIndex(hand);
      if (cat <= 1 && flushDraw !== -1) return [flushDraw];
      const straightDraw = findFourToStraightInfo(hand);
      if (cat === 0 && straightDraw) return [straightDraw.discardIndex];
      if (cat >= 1 && cat <= 3) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
      return getDiscardAllExceptTopN(hand, 2).slice(0, MAX_EXCHANGES);
    }

    if (difficultyLevel === 3) {
      if (cat >= 4) return [];
      if (cat === 3 || cat === 2) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
      const sfDraw = findFourToStraightFlushDiscardIndex(hand);
      if (sfDraw !== -1) return [sfDraw];
      if (cat === 1) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
      const flushDraw = findFourToFlushDiscardIndex(hand);
      if (flushDraw !== -1) return [flushDraw];
      const straightDraw = findFourToStraightInfo(hand);
      if (straightDraw && straightDraw.isOpenEnded) return [straightDraw.discardIndex];
      return getDiscardAllExceptTopN(hand, 2).slice(0, MAX_EXCHANGES);
    }

    if (cat >= 4) return [];
    const sfDraw = findFourToStraightFlushDiscardIndex(hand);
    if (sfDraw !== -1 && cat <= 1) return [sfDraw];
    if (cat === 3 || cat === 2) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
    if (cat === 1) return getKeepIndicesForMadeGroups(hand, 2).slice(0, MAX_EXCHANGES);
    const flushDraw = findFourToFlushDiscardIndex(hand);
    if (flushDraw !== -1) return [flushDraw];
    const straightDraw = findFourToStraightInfo(hand);
    if (straightDraw && straightDraw.isOpenEnded) return [straightDraw.discardIndex];
    return getDiscardAllExceptTopN(hand, 2).slice(0, MAX_EXCHANGES);
  }

  /* ------------------------------------------------------------------------
     4. SOUND ENGINE (WAV FILES WITH WEB AUDIO API SYNTH FALLBACK)
     ------------------------------------------------------------------------ */
  const SoundEngine = {
    enabled: true,
    ctx: null,

    init: function (enabled) {
      this.enabled = Boolean(enabled);
    },

    setEnabled: function (val) {
      this.enabled = Boolean(val);
    },

    ensureCtx: function () {
      if (!this.ctx && typeof window !== "undefined") {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
          } catch (e) {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
    },

    play: function (key) {
      if (!this.enabled || typeof window === "undefined") return;
      const path = SOUND_FILES[key];
      if (path && typeof Audio !== "undefined") {
        try {
          const audio = new Audio(path);
          audio.volume = key === "click" ? 0.45 : 0.65;
          const p = audio.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => this.playSynthFallback(key));
          }
          return;
        } catch (err) {
          // Fall back silently
        }
      }
      this.playSynthFallback(key);
    },

    playSynthFallback: function (key) {
      this.ensureCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (key === "click") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(860, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (key === "deal" || key === "flip") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(key === "flip" ? 420 : 280, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (key === "kingReveal") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.52);
      } else if (key === "victory") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.setValueAtTime(493.88, now + 0.12);
        osc.frequency.setValueAtTime(587.33, now + 0.24);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.start(now);
        osc.stop(now + 0.72);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(196, now);
        osc.frequency.linearRampToValueAtTime(138, now + 0.4);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.48);
      }
    }
  };

  /* ------------------------------------------------------------------------
     5. AMBIENT SMOKE, EMBER PARTICLES & VICTORY BURST
     ------------------------------------------------------------------------ */
  function initAmbientCanvas() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const particles = [];
    const burstParticles = [];
    const COUNT = 26;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(randomY) {
      const isEmber = Math.random() < 0.72;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 20,
        r: isEmber ? 1 + Math.random() * 2.1 : 18 + Math.random() * 44,
        vy: isEmber ? -(0.22 + Math.random() * 0.45) : -(0.1 + Math.random() * 0.16),
        vx: (Math.random() - 0.5) * 0.28,
        alpha: isEmber ? 0.18 + Math.random() * 0.45 : 0.02 + Math.random() * 0.035,
        hue: Math.random() < 0.7 ? "232, 186, 86" : "202, 46, 62"
      };
    }

    globalScope.triggerAmbientBurst = function (tone) {
      const count = 28;
      const cx = width * 0.5;
      const cy = height * 0.48;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
        const speed = 1.6 + Math.random() * 4.2;
        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.0,
          r: 1.5 + Math.random() * 2.8,
          life: 1.0,
          hue: tone === "crimson" ? "235, 68, 92" : "245, 212, 118"
        });
      }
    };

    resize();
    for (let i = 0; i < COUNT; i++) {
      particles.push(spawn(true));
    }
    window.addEventListener("resize", resize, { passive: true });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.12;
        p.y += p.vy;
        if (p.y < -60) {
          particles[i] = spawn(false);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + p.hue + ", " + p.alpha + ")";
        ctx.fill();
      }

      for (let j = burstParticles.length - 1; j >= 0; j--) {
        const b = burstParticles[j];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.06;
        b.life -= 0.02;
        if (b.life <= 0) {
          burstParticles.splice(j, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + b.hue + ", " + b.life.toFixed(2) + ")";
        ctx.fill();
      }

      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     6. OPPONENT DIALOGUE & REACTION LINES
     ------------------------------------------------------------------------ */
  function getOpponentLine(roundCfg, eventType, extra) {
    const lines = {
      deal: [
        "New hand. Try to keep up.",
        "The deck knows who owns this seat.",
        "Read the table, not just your cards."
      ],
      discard3: [
        '"Throwing away three? Looking for a miracle?"',
        '"Big draw. Let\'s hope the deck is kind."',
        '"Desperation shows at the table."'
      ],
      standPat: [
        '"Standing pat? Bold... or bluffing."',
        '"Zero exchanges. Interesting nerve."',
        '"You think that hand holds up?"'
      ],
      raise: [
        '"Raising the pot? Show me your nerve."',
        '"Doubling down won\'t save a weak hand."',
        '"Now we\'re playing for real."'
      ],
      allIn: [
        '"All-in? Bold move. Let\'s see your cards."',
        '"Everything on the felt. No turning back."',
        '"You\'ve got courage. Let\'s test your luck."'
      ],
      playerWin: [
        roundCfg.name + " narrows his eyes in silence.",
        '"Enjoy that hand while it lasts."',
        roundCfg.name + " slides his chips back slowly."
      ],
      oppWin: [
        roundCfg.name + ' smirks: "The table remembers."',
        '"You played right into my hand."',
        roundCfg.name + " claims the pot effortlessly."
      ],
      tie: [
        '"Deadlocked. Deal again."',
        '"Split pot — nobody walks away easy."'
      ]
    };
    const pool = lines[eventType] || lines.deal;
    const idx = typeof extra === "number" ? extra % pool.length : Math.floor(Math.random() * pool.length);
    return pool[idx];
  }

  /* ------------------------------------------------------------------------
     7. LOCALSTORAGE PERSISTENCE
     ------------------------------------------------------------------------ */
  function loadSaveData() {
    const defaults = {
      bestScore: 0,
      playerName: "",
      soundEnabled: true,
      activeProgress: null
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        bestScore: Number(parsed.bestScore) || 0,
        playerName: typeof parsed.playerName === "string" ? parsed.playerName : "",
        soundEnabled: parsed.soundEnabled !== false,
        activeProgress: parsed.activeProgress || null
      };
    } catch (err) {
      return defaults;
    }
  }

  function persistSaveData(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      // Storage unavailable
    }
  }

  /* ------------------------------------------------------------------------
     8. GAME CONTROLLER & UI ORCHESTRATION
     ------------------------------------------------------------------------ */
  function initGameApp() {
    const save = loadSaveData();
    SoundEngine.init(save.soundEnabled);

    const state = {
      phase: "HOME", // HOME | ROUND_INTRO | PLAYER_SELECT | RESOLVING | SHOWDOWN | ENDING
      playerName: save.playerName || "Challenger",
      currentRound: 1,
      handNumber: 1,
      handWinsPlayer: 0,
      handWinsOpponent: 0,
      roundClinched: false,
      stakeMultiplier: 1,
      streak: 0,
      playerScore: 0,
      opponentScore: 0,
      roundsWon: 0,
      roundHistory: [],
      deck: [],
      deckCursor: 0,
      playerHand: [],
      opponentHand: [],
      selectedIndices: new Set(),
      kingEventShownThisHand: false,
      instructionsOrigin: "home",
      timers: []
    };

    const el = {
      body: document.body,
      screens: {
        home: document.getElementById("screen-home"),
        game: document.getElementById("screen-game"),
        ending: document.getElementById("screen-ending")
      },
      homeBestScore: document.getElementById("home-best-score"),
      nameInput: document.getElementById("player-name-input"),
      homeForm: document.getElementById("home-start-form"),
      btnPlayNow: document.getElementById("btn-play-now"),
      btnResume: document.getElementById("btn-resume-game"),
      resumeRoundNum: document.getElementById("resume-round-num"),
      btnOpenInstructions: document.getElementById("btn-open-instructions"),

      soundButtons: document.querySelectorAll(".sound-toggle"),

      modalInstructions: document.getElementById("modal-instructions"),
      btnCloseInstructions: document.getElementById("btn-close-instructions"),
      btnStartGame: document.getElementById("btn-start-game"),
      btnStartGameLabel: document.getElementById("btn-start-game-label"),

      overlayRoundIntro: document.getElementById("overlay-round-intro"),
      introBossVisual: document.getElementById("intro-boss-visual"),
      introRoundEyebrow: document.getElementById("intro-round-eyebrow"),
      introRoundTitle: document.getElementById("intro-round-title"),
      introDuelFormat: document.getElementById("intro-duel-format"),
      introRoundQuote: document.getElementById("intro-round-quote"),
      btnBeginRound: document.getElementById("btn-begin-round"),

      btnExitHome: document.getElementById("btn-exit-home"),
      btnGameHelp: document.getElementById("btn-game-help"),
      hudRoundLabel: document.getElementById("hud-round-label"),
      hudWinsLabel: document.getElementById("hud-wins-label"),
      hudStreakPill: document.getElementById("hud-streak-pill"),
      hudStreakCount: document.getElementById("hud-streak-count"),
      roundProgressSteps: document.querySelectorAll("#round-progress .progress-step"),

      opponentPortrait: document.getElementById("opponent-portrait"),
      opponentRoundTag: document.getElementById("opponent-round-tag"),
      opponentDiff: document.getElementById("opponent-difficulty"),
      opponentName: document.getElementById("opponent-name"),
      opponentStatus: document.getElementById("opponent-status"),
      opponentScore: document.getElementById("opponent-score"),
      opponentCards: document.getElementById("opponent-cards"),
      opponentHandBadge: document.getElementById("opponent-hand-badge"),

      duelFormatLabel: document.getElementById("duel-format-label"),
      duelPipsPlayer: document.getElementById("duel-pips-player"),
      duelPipsOpponent: document.getElementById("duel-pips-opponent"),

      specialKingBanner: document.getElementById("special-king-banner"),
      tableStatusWrap: document.getElementById("table-status-wrap"),
      tablePrompt: document.getElementById("table-prompt"),
      exchangesRemaining: document.getElementById("exchanges-remaining"),
      handCounterPill: document.getElementById("hand-counter-pill"),

      roundResultPanel: document.getElementById("round-result-panel"),
      resultBadge: document.getElementById("result-badge"),
      resultHeading: document.getElementById("result-heading"),
      resultComparison: document.getElementById("result-comparison"),
      resultBounty: document.getElementById("result-bounty"),
      resultPoints: document.getElementById("result-points"),
      btnNextRound: document.getElementById("btn-next-round"),

      playerHandBadge: document.getElementById("player-hand-badge"),
      playerCards: document.getElementById("player-cards"),
      hudPlayerName: document.getElementById("hud-player-name"),
      playerScore: document.getElementById("player-score"),
      stakeButtons: document.querySelectorAll(".stake-btn"),
      btnClearSelection: document.getElementById("btn-clear-selection"),
      btnDraw: document.getElementById("btn-draw"),
      btnDrawSubtext: document.getElementById("btn-draw-subtext"),

      endingVictory: document.getElementById("ending-victory"),
      endingDefeat: document.getElementById("ending-defeat"),
      victoryFinalScore: document.getElementById("victory-final-score"),
      victoryRoundsWon: document.getElementById("victory-rounds-won"),
      victoryBestScore: document.getElementById("victory-best-score"),
      victoryNewRecord: document.getElementById("victory-new-record"),
      btnWatchTrailer: document.getElementById("btn-watch-trailer"),
      btnBookTickets: document.getElementById("btn-book-tickets"),
      btnVictoryReplay: document.getElementById("btn-victory-replay"),
      btnVictoryHome: document.getElementById("btn-victory-home"),

      defeatFinalScore: document.getElementById("defeat-final-score"),
      defeatRoundsWon: document.getElementById("defeat-rounds-won"),
      defeatBestScore: document.getElementById("defeat-best-score"),
      btnDefeatReplay: document.getElementById("btn-defeat-replay"),
      btnDefeatHome: document.getElementById("btn-defeat-home")
    };

    el.btnWatchTrailer.href = PROMO_LINKS.trailerUrl;
    el.btnBookTickets.href = PROMO_LINKS.bookingUrl;

    if (save.playerName) {
      el.nameInput.value = save.playerName;
    }

    function clearAllTimers() {
      while (state.timers.length > 0) {
        window.clearTimeout(state.timers.pop());
      }
    }

    function scheduleTimer(fn, delayMs) {
      const id = window.setTimeout(fn, delayMs);
      state.timers.push(id);
      return id;
    }

    function syncSoundButtons() {
      el.soundButtons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(SoundEngine.enabled));
        const label = btn.querySelector(".sound-label");
        if (label) {
          label.textContent = btn.id === "btn-sound-home"
            ? (SoundEngine.enabled ? "SFX ON" : "SFX OFF")
            : (SoundEngine.enabled ? "ON" : "OFF");
        }
      });
    }

    function syncHomeDisplay() {
      el.homeBestScore.textContent = save.bestScore.toLocaleString();
      const prog = save.activeProgress;
      if (prog && prog.currentRound >= 1 && prog.currentRound <= TOTAL_ROUNDS && prog.roundHistory.length < TOTAL_ROUNDS) {
        el.resumeRoundNum.textContent = String(prog.currentRound);
        el.btnResume.classList.remove("hidden");
      } else {
        el.btnResume.classList.add("hidden");
      }
    }

    function showScreen(targetKey) {
      Object.keys(el.screens).forEach(function (key) {
        const node = el.screens[key];
        if (key === targetKey) {
          node.hidden = false;
          window.requestAnimationFrame(function () {
            node.classList.add("screen--active");
          });
        } else {
          node.classList.remove("screen--active");
          node.hidden = true;
        }
      });
    }

    function sanitizePlayerName() {
      const typed = (el.nameInput.value || "").trim();
      const clean = typed.length > 0 ? typed.slice(0, 18) : "Challenger";
      state.playerName = clean;
      save.playerName = typed;
      persistSaveData(save);
      return clean;
    }

    function saveCampaignProgress(overrides) {
      const patch = overrides || {};
      save.activeProgress = {
        playerName: state.playerName,
        currentRound: patch.currentRound !== undefined ? patch.currentRound : state.currentRound,
        handNumber: patch.handNumber !== undefined ? patch.handNumber : state.handNumber,
        handWinsPlayer: patch.handWinsPlayer !== undefined ? patch.handWinsPlayer : state.handWinsPlayer,
        handWinsOpponent: patch.handWinsOpponent !== undefined ? patch.handWinsOpponent : state.handWinsOpponent,
        streak: state.streak,
        playerScore: state.playerScore,
        opponentScore: state.opponentScore,
        roundsWon: state.roundsWon,
        roundHistory: state.roundHistory.slice()
      };
      persistSaveData(save);
    }

    function clearCampaignProgress() {
      save.activeProgress = null;
      persistSaveData(save);
    }

    function renderDuelPips(roundCfg) {
      el.duelFormatLabel.textContent = roundCfg.duelLabel;
      el.duelPipsPlayer.innerHTML = "";
      el.duelPipsOpponent.innerHTML = "";

      for (let i = 0; i < roundCfg.targetHandWins; i++) {
        const pPip = document.createElement("span");
        pPip.className = "duel-pip" + (i < state.handWinsPlayer ? " is-player-win" : "");
        el.duelPipsPlayer.appendChild(pPip);

        const oPip = document.createElement("span");
        oPip.className = "duel-pip" + (i < state.handWinsOpponent ? " is-opp-win" : "");
        el.duelPipsOpponent.appendChild(oPip);
      }
    }

    function syncStakesUI() {
      const isSelectable = state.phase === "PLAYER_SELECT";
      el.stakeButtons.forEach(function (btn) {
        const val = Number(btn.getAttribute("data-stake"));
        btn.disabled = !isSelectable;
        if (val === state.stakeMultiplier) {
          btn.classList.add("is-active");
        } else {
          btn.classList.remove("is-active");
        }
      });
      el.handCounterPill.textContent = "HAND " + state.handNumber + " • POT " + state.stakeMultiplier + "×";
    }

    function updateHudAndRoundMeta() {
      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];
      el.body.setAttribute("data-round", String(roundCfg.round));
      el.hudRoundLabel.textContent = "ROUND " + roundCfg.round + " OF " + TOTAL_ROUNDS;
      el.hudWinsLabel.textContent = "ROUNDS WON: " + state.roundsWon + " / " + WINS_REQUIRED + " NEEDED";

      if (state.streak >= 2) {
        el.hudStreakCount.textContent = String(state.streak);
        el.hudStreakPill.classList.remove("hidden");
      } else {
        el.hudStreakPill.classList.add("hidden");
      }

      el.opponentPortrait.src = roundCfg.portrait;
      el.opponentPortrait.alt = roundCfg.name + " Portrait";
      el.opponentRoundTag.textContent = "CHALLENGER " + roundCfg.roman;
      el.opponentDiff.textContent = roundCfg.difficultyLabel;
      el.opponentName.textContent = roundCfg.name;
      el.opponentScore.textContent = state.opponentScore.toLocaleString();

      el.hudPlayerName.textContent = state.playerName.toUpperCase();
      el.playerScore.textContent = state.playerScore.toLocaleString();

      renderDuelPips(roundCfg);
      syncStakesUI();

      el.roundProgressSteps.forEach(function (stepNode, idx) {
        const stepNum = idx + 1;
        stepNode.classList.remove("is-current", "is-win", "is-loss", "is-tie");
        const pastOutcome = state.roundHistory[idx];
        if (pastOutcome === "win") {
          stepNode.classList.add("is-win");
        } else if (pastOutcome === "loss") {
          stepNode.classList.add("is-loss");
        } else if (pastOutcome === "tie") {
          stepNode.classList.add("is-tie");
        }
        if (stepNum === state.currentRound && state.roundHistory.length < state.currentRound) {
          stepNode.classList.add("is-current");
        }
      });
    }

    function getCardArtPath(card) {
      const rankMap = CARD_ARTWORK_MAP[card.rank];
      if (!rankMap) return null;
      return rankMap[card.suit] || null;
    }

    function createCardElement(card, options) {
      const opts = options || {};
      const wrapper = document.createElement("div");
      wrapper.className = "poker-card";
      if (opts.interactive) wrapper.classList.add("poker-card--interactive");
      if (opts.facedown) wrapper.classList.add("is-facedown");
      if (opts.selected) wrapper.classList.add("is-selected");
      if (opts.dealing) {
        wrapper.classList.add("is-dealing");
        wrapper.style.animationDelay = (opts.index || 0) * 65 + "ms";
      }
      if (opts.replacing) wrapper.classList.add("is-replacing");
      if (opts.winner) wrapper.classList.add("is-winner");

      if (opts.interactive) {
        wrapper.setAttribute("role", "button");
        wrapper.setAttribute("tabindex", "0");
        wrapper.setAttribute(
          "aria-label",
          rankToName(card.rank) + " of " + card.suit + (opts.selected ? ", selected to exchange" : "")
        );
        wrapper.setAttribute("aria-pressed", String(Boolean(opts.selected)));
      }

      if (opts.selected) {
        const swapBadge = document.createElement("span");
        swapBadge.className = "swap-badge";
        swapBadge.textContent = "SWAP";
        wrapper.appendChild(swapBadge);
      }

      const inner = document.createElement("div");
      inner.className = "card-inner";

      const face = document.createElement("div");
      face.className = "card-face suit-" + card.color;
      if (card.rank === 13) {
        face.classList.add("is-king-card");
      } else if (card.rank === 14) {
        face.classList.add("is-ace-card");
      } else if (card.rank === 11 || card.rank === 12) {
        face.classList.add("is-court-card");
      }

      const topCorner = document.createElement("div");
      topCorner.className = "card-corner";
      topCorner.innerHTML =
        '<span class="card-rank">' + card.label + "</span>" +
        '<span class="card-suit-mini">' + card.symbol + "</span>";
      face.appendChild(topCorner);

      const artPath = getCardArtPath(card);
      if (artPath) {
        const artFrame = document.createElement("div");
        artFrame.className = "card-art-frame";
        const artImg = document.createElement("img");
        artImg.className = "card-art-img";
        artImg.src = artPath;
        artImg.alt = rankToName(card.rank) + " artwork";
        artFrame.appendChild(artImg);
        face.appendChild(artFrame);
      } else {
        const numFrame = document.createElement("div");
        numFrame.className = "card-numeral-frame";
        const emblem = document.createElement("img");
        emblem.className = "card-emblem-watermark";
        emblem.src = "assets/cards/king-card-emblem.png";
        emblem.alt = "";
        numFrame.appendChild(emblem);
        const centerPip = document.createElement("div");
        centerPip.className = "card-center-pip";
        centerPip.textContent = card.symbol;
        numFrame.appendChild(centerPip);
        face.appendChild(numFrame);
      }

      const bottomCorner = document.createElement("div");
      bottomCorner.className = "card-corner card-corner--bottom";
      bottomCorner.innerHTML =
        '<span class="card-rank">' + card.label + "</span>" +
        '<span class="card-suit-mini">' + card.symbol + "</span>";
      face.appendChild(bottomCorner);

      const back = document.createElement("div");
      back.className = "card-back";

      inner.appendChild(face);
      inner.appendChild(back);
      wrapper.appendChild(inner);

      return wrapper;
    }

    function triggerSpecialKingBannerIfPresent(cards, containerNode) {
      let hasKing = false;
      const cardNodes = containerNode.querySelectorAll(".poker-card");
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].rank === 13) {
          hasKing = true;
          if (cardNodes[i]) {
            cardNodes[i].classList.add("is-king-entering");
          }
        }
      }

      if (hasKing && !state.kingEventShownThisHand) {
        state.kingEventShownThisHand = true;
        el.specialKingBanner.classList.remove("hidden");
        SoundEngine.play("kingReveal");
        if (typeof globalScope.triggerAmbientBurst === "function") {
          globalScope.triggerAmbientBurst("gold");
        }
        scheduleTimer(function () {
          el.specialKingBanner.classList.add("hidden");
        }, 2800);
      }
    }

    function renderPlayerHand(replacedIndices, dealingAnim) {
      el.playerCards.innerHTML = "";
      const replacedSet = new Set(replacedIndices || []);

      for (let i = 0; i < state.playerHand.length; i++) {
        const card = state.playerHand[i];
        const isInteractive = state.phase === "PLAYER_SELECT";
        const cardEl = createCardElement(card, {
          interactive: isInteractive,
          selected: state.selectedIndices.has(i),
          dealing: Boolean(dealingAnim),
          replacing: replacedSet.has(i),
          index: i
        });

        if (isInteractive) {
          cardEl.addEventListener("click", function () {
            toggleCardSelection(i);
          });
          cardEl.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              toggleCardSelection(i);
            }
          });
        }

        el.playerCards.appendChild(cardEl);
      }

      const evalHand = evaluateHand(state.playerHand);
      el.playerHandBadge.textContent = "YOUR HAND: " + evalHand.displayText;

      const selectedCount = state.selectedIndices.size;
      const remaining = MAX_EXCHANGES - selectedCount;
      el.exchangesRemaining.textContent = String(remaining);
      el.btnClearSelection.disabled = state.phase !== "PLAYER_SELECT" || selectedCount === 0;
      el.btnDraw.disabled = state.phase !== "PLAYER_SELECT";
      el.btnDrawSubtext.textContent = selectedCount === 0
        ? "KEEP ALL CARDS"
        : "EXCHANGE " + selectedCount + (selectedCount === 1 ? " CARD" : " CARDS");
    }

    function renderOpponentHand(facedown, dealingAnim) {
      el.opponentCards.innerHTML = "";
      for (let i = 0; i < state.opponentHand.length; i++) {
        const cardEl = createCardElement(state.opponentHand[i], {
          interactive: false,
          facedown: facedown,
          dealing: Boolean(dealingAnim),
          index: i
        });
        el.opponentCards.appendChild(cardEl);
      }
    }

    function toggleCardSelection(index) {
      if (state.phase !== "PLAYER_SELECT") return;
      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];

      if (state.selectedIndices.has(index)) {
        state.selectedIndices.delete(index);
        SoundEngine.play("click");
        el.tablePrompt.textContent = "Select up to 3 cards to exchange, choose your stakes, then press DRAW.";
      } else if (state.selectedIndices.size >= MAX_EXCHANGES) {
        SoundEngine.play("click");
        el.tablePrompt.textContent = "Maximum 3 cards can be exchanged per hand.";
        const target = el.playerCards.children[index];
        if (target) {
          target.classList.remove("is-shake");
          void target.offsetWidth;
          target.classList.add("is-shake");
        }
        return;
      } else {
        state.selectedIndices.add(index);
        SoundEngine.play("click");
        if (state.selectedIndices.size === 3) {
          el.opponentStatus.textContent = getOpponentLine(roundCfg, "discard3");
        }
      }
      renderPlayerHand(null, false);
    }

    function openRoundIntro() {
      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];
      state.phase = "ROUND_INTRO";
      state.roundClinched = false;
      updateHudAndRoundMeta();

      el.introRoundEyebrow.textContent = "ROUND " + roundCfg.round + " OF " + TOTAL_ROUNDS;
      el.introRoundTitle.textContent = roundCfg.name.toUpperCase();
      el.introDuelFormat.textContent = roundCfg.duelLabel + " HANDS • FIRST TO " + roundCfg.targetHandWins + " WINS";
      el.introRoundQuote.textContent = '"' + roundCfg.quote + '"';

      if (roundCfg.bossIntroImage) {
        el.introBossVisual.classList.remove("hidden");
      } else {
        el.introBossVisual.classList.add("hidden");
      }

      el.overlayRoundIntro.classList.remove("hidden");
    }

    function dealHand() {
      clearAllTimers();
      el.overlayRoundIntro.classList.add("hidden");

      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];
      state.phase = "PLAYER_SELECT";
      state.selectedIndices.clear();
      state.stakeMultiplier = 1;
      state.roundClinched = false;
      state.kingEventShownThisHand = false;

      state.deck = shuffleDeck(createStandardDeck());
      state.playerHand = state.deck.slice(0, 5);
      state.opponentHand = state.deck.slice(5, 10);
      state.deckCursor = 10;

      el.roundResultPanel.classList.add("hidden");
      el.resultBounty.classList.add("hidden");
      el.tableStatusWrap.classList.remove("hidden");
      el.specialKingBanner.classList.add("hidden");
      el.opponentHandBadge.classList.add("hidden");
      el.opponentStatus.textContent = getOpponentLine(roundCfg, "deal", state.handNumber - 1);
      el.tablePrompt.textContent = "Select up to 3 cards to exchange, choose your stakes, then press DRAW.";

      updateHudAndRoundMeta();
      renderOpponentHand(true, true);
      renderPlayerHand(null, true);

      SoundEngine.play("shuffle");
      scheduleTimer(function () {
        SoundEngine.play("deal");
      }, 220);

      scheduleTimer(function () {
        triggerSpecialKingBannerIfPresent(state.playerHand, el.playerCards);
      }, 420);
    }

    function executeDrawPhase() {
      if (state.phase !== "PLAYER_SELECT") return;
      state.phase = "RESOLVING";
      el.btnDraw.disabled = true;
      el.btnClearSelection.disabled = true;
      syncStakesUI();

      SoundEngine.play("click");

      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];
      const replacedIndices = Array.from(state.selectedIndices).sort(function (a, b) { return a - b; });
      for (let i = 0; i < replacedIndices.length; i++) {
        const idx = replacedIndices[i];
        state.playerHand[idx] = state.deck[state.deckCursor++];
      }
      state.selectedIndices.clear();

      renderPlayerHand(replacedIndices, false);
      if (replacedIndices.length > 0) {
        SoundEngine.play("deal");
        triggerSpecialKingBannerIfPresent(state.playerHand, el.playerCards);
      } else {
        el.opponentStatus.textContent = getOpponentLine(roundCfg, "standPat");
      }

      const oppDiscards = chooseOpponentDiscards(state.opponentHand, roundCfg.difficultyLevel);
      for (let j = 0; j < oppDiscards.length; j++) {
        const oppIdx = oppDiscards[j];
        state.opponentHand[oppIdx] = state.deck[state.deckCursor++];
      }

      assertNoDuplicateCards(state.playerHand.concat(state.opponentHand));

      el.opponentStatus.textContent = oppDiscards.length === 0
        ? roundCfg.name + " stands pat (0 cards exchanged)."
        : roundCfg.name + " exchanges " + oppDiscards.length + (oppDiscards.length === 1 ? " card..." : " cards...");

      if (oppDiscards.length > 0) {
        const oppNodes = el.opponentCards.querySelectorAll(".poker-card");
        for (let d = 0; d < oppDiscards.length; d++) {
          const slot = oppNodes[oppDiscards[d]];
          if (slot) {
            slot.classList.remove("is-replacing");
            void slot.offsetWidth;
            slot.classList.add("is-replacing");
          }
        }
      }

      el.tablePrompt.textContent = roundCfg.name + " reveals his hand...";

      // Suspenseful 1-by-1 flip reveal (~175ms per card)
      scheduleTimer(function () {
        renderOpponentHand(true, false);
        void el.opponentCards.offsetWidth;
        const freshOppEls = el.opponentCards.querySelectorAll(".poker-card");

        for (let k = 0; k < freshOppEls.length; k++) {
          (function (cardNode, delayIdx) {
            scheduleTimer(function () {
              cardNode.classList.remove("is-facedown");
              SoundEngine.play("flip");
            }, 60 + delayIdx * 175);
          })(freshOppEls[k], k);
        }

        scheduleTimer(function () {
          finalizeShowdown(replacedIndices.length);
        }, 1020);
      }, 420);
    }

    function computeNaturalBounties(playerHand, playerEval, exchangeCount) {
      const bounties = [];
      let bonus = 0;

      if (state.stakeMultiplier === 3) {
        bounties.push("HIGH ROLLER +250");
        bonus += 250;
      }
      if (playerHand.some(function (c) { return c.rank === 13; })) {
        bounties.push("KING'S FAVOR +125");
        bonus += 125;
      }
      if (exchangeCount === 0) {
        bounties.push("STONE COLD +100");
        bonus += 100;
      }
      if (playerEval.categoryRank >= 4) {
        bounties.push("GIANT SLAYER +200");
        bonus += 200;
      }

      return { labels: bounties, bonus: bonus };
    }

    function finalizeShowdown(playerExchangeCount) {
      state.phase = "SHOWDOWN";
      const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];

      const playerEval = evaluateHand(state.playerHand);
      const opponentEval = evaluateHand(state.opponentHand);
      const cmp = compareHands(playerEval, opponentEval);

      triggerSpecialKingBannerIfPresent(state.opponentHand, el.opponentCards);

      el.opponentHandBadge.textContent = roundCfg.name.toUpperCase() + ": " + opponentEval.displayText;
      el.opponentHandBadge.classList.remove("hidden");

      el.resultBadge.classList.remove("is-win", "is-loss", "is-tie");
      el.resultBounty.classList.add("hidden");

      let playerDelta = 0;
      let opponentDelta = 0;

      if (cmp > 0) {
        state.handWinsPlayer += 1;
        state.streak += 1;

        const baseHandPts = Math.round(roundCfg.baseBonus * 0.5) + (playerEval.categoryRank + 1) * 75;
        const streakBonus = state.streak >= 2 ? (state.streak - 1) * 100 : 0;
        const bounty = computeNaturalBounties(state.playerHand, playerEval, playerExchangeCount);
        const clinchedNow = state.handWinsPlayer >= roundCfg.targetHandWins;
        const clinchBonus = clinchedNow ? roundCfg.baseBonus : 0;

        playerDelta = baseHandPts * state.stakeMultiplier + streakBonus + bounty.bonus + clinchBonus;
        state.playerScore += playerDelta;

        el.playerCards.querySelectorAll(".poker-card").forEach(function (c) {
          c.classList.add("is-winner");
        });

        if (bounty.labels.length > 0 || state.streak >= 2) {
          const tags = bounty.labels.slice();
          if (state.streak >= 2) tags.unshift(state.streak + "× WIN STREAK +" + streakBonus);
          el.resultBounty.textContent = tags.slice(0, 2).join(" • ");
          el.resultBounty.classList.remove("hidden");
        }

        if (clinchedNow) {
          state.roundClinched = true;
          state.roundsWon += 1;
          state.roundHistory.push("win");
          el.resultBadge.textContent = "ROUND " + state.currentRound + " WON";
          el.resultBadge.classList.add("is-win");
          el.resultHeading.textContent = state.currentRound === TOTAL_ROUNDS
            ? "YOU OUTPLAYED THE KING!"
            : "ROUND " + state.currentRound + " CLAIMED!";
          el.resultComparison.textContent =
            "Final Hand: Your " + playerEval.displayText + " beats " + opponentEval.displayText +
            " (" + state.handWinsPlayer + "–" + state.handWinsOpponent + ").";
        } else {
          el.resultBadge.textContent = "HAND WON";
          el.resultBadge.classList.add("is-win");
          el.resultHeading.textContent = "YOU TAKE HAND " + state.handNumber;
          el.resultComparison.textContent = "Your " + playerEval.displayText + " defeats " + opponentEval.displayText + ".";
        }

        el.resultPoints.textContent = "+" + playerDelta + " PTS" + (clinchedNow ? " (INCLUDES +" + clinchBonus + " ROUND BONUS)" : "");
        el.opponentStatus.textContent = getOpponentLine(roundCfg, "playerWin");
        SoundEngine.play("victory");
        if (typeof globalScope.triggerAmbientBurst === "function") {
          globalScope.triggerAmbientBurst("gold");
        }
      } else if (cmp < 0) {
        state.handWinsOpponent += 1;
        state.streak = 0;

        const baseOppPts = Math.round(roundCfg.baseBonus * 0.45) + (opponentEval.categoryRank + 1) * 65;
        opponentDelta = baseOppPts * state.stakeMultiplier;
        state.opponentScore += opponentDelta;

        const clinchedOpp = state.handWinsOpponent >= roundCfg.targetHandWins;
        el.opponentCards.querySelectorAll(".poker-card").forEach(function (c) {
          c.classList.add("is-winner");
        });

        if (clinchedOpp) {
          state.roundClinched = true;
          state.roundHistory.push("loss");
          el.resultBadge.textContent = "ROUND LOST";
          el.resultBadge.classList.add("is-loss");
          el.resultHeading.textContent = roundCfg.name.toUpperCase() + " TAKES ROUND " + state.currentRound;
          el.resultComparison.textContent =
            opponentEval.displayText + " beats your " + playerEval.displayText +
            " (" + state.handWinsPlayer + "–" + state.handWinsOpponent + ").";
        } else {
          el.resultBadge.textContent = "HAND LOST";
          el.resultBadge.classList.add("is-loss");
          el.resultHeading.textContent = roundCfg.name.toUpperCase() + " TAKES HAND " + state.handNumber;
          el.resultComparison.textContent = opponentEval.displayText + " defeats your " + playerEval.displayText + ".";
        }

        el.resultPoints.textContent = "OPPONENT +" + opponentDelta + " PTS";
        el.opponentStatus.textContent = getOpponentLine(roundCfg, "oppWin");
        SoundEngine.play("defeat");
        if (typeof globalScope.triggerAmbientBurst === "function") {
          globalScope.triggerAmbientBurst("crimson");
        }
      } else {
        const splitPts = Math.round(roundCfg.baseBonus * 0.25) * state.stakeMultiplier + (playerEval.categoryRank + 1) * 30;
        playerDelta = splitPts;
        opponentDelta = splitPts;
        state.playerScore += splitPts;
        state.opponentScore += splitPts;

        el.resultBadge.textContent = "SPLIT POT • TIE";
        el.resultBadge.classList.add("is-tie");
        el.resultHeading.textContent = "DEADLOCKED HAND";
        el.resultComparison.textContent = "Both hold an identical " + playerEval.displayText + ". Duel score unchanged.";
        el.resultPoints.textContent = "+" + splitPts + " PTS EACH";
        el.opponentStatus.textContent = getOpponentLine(roundCfg, "tie");
        SoundEngine.play("click");
      }

      if (state.roundClinched) {
        el.btnNextRound.querySelector("span").textContent =
          state.currentRound >= TOTAL_ROUNDS ? "SEE FINAL VERDICT" : "NEXT CHALLENGER";
      } else {
        el.btnNextRound.querySelector("span").textContent = "NEXT HAND";
      }

      el.tableStatusWrap.classList.add("hidden");
      el.roundResultPanel.classList.remove("hidden");

      if (state.playerScore > save.bestScore) {
        save.bestScore = state.playerScore;
      }

      if (state.roundClinched) {
        if (state.currentRound < TOTAL_ROUNDS) {
          saveCampaignProgress({
            currentRound: state.currentRound + 1,
            handNumber: 1,
            handWinsPlayer: 0,
            handWinsOpponent: 0
          });
        } else {
          clearCampaignProgress();
        }
      } else {
        saveCampaignProgress({
          currentRound: state.currentRound,
          handNumber: state.handNumber + 1,
          handWinsPlayer: state.handWinsPlayer,
          handWinsOpponent: state.handWinsOpponent
        });
      }

      updateHudAndRoundMeta();
    }

    function advanceAfterShowdown() {
      SoundEngine.play("click");
      if (!state.roundClinched) {
        state.handNumber += 1;
        dealHand();
        return;
      }

      if (state.currentRound >= TOTAL_ROUNDS) {
        showEndingScreen();
      } else {
        state.currentRound += 1;
        state.handNumber = 1;
        state.handWinsPlayer = 0;
        state.handWinsOpponent = 0;
        state.roundClinched = false;
        saveCampaignProgress();
        openRoundIntro();
      }
    }

    function showEndingScreen() {
      state.phase = "ENDING";
      clearCampaignProgress();

      const didWinCampaign = state.roundsWon >= WINS_REQUIRED;
      const isNewRecord = state.playerScore > 0 && state.playerScore >= save.bestScore;
      if (state.playerScore > save.bestScore) {
        save.bestScore = state.playerScore;
        persistSaveData(save);
      }

      showScreen("ending");

      if (didWinCampaign) {
        el.endingDefeat.classList.add("hidden");
        el.endingVictory.classList.remove("hidden");
        el.victoryFinalScore.textContent = state.playerScore.toLocaleString();
        el.victoryRoundsWon.textContent = state.roundsWon + " / " + TOTAL_ROUNDS;
        el.victoryBestScore.textContent = save.bestScore.toLocaleString();
        if (isNewRecord) {
          el.victoryNewRecord.classList.remove("hidden");
        } else {
          el.victoryNewRecord.classList.add("hidden");
        }
        SoundEngine.play("victory");
        if (typeof globalScope.triggerAmbientBurst === "function") {
          globalScope.triggerAmbientBurst("gold");
        }
      } else {
        el.endingVictory.classList.add("hidden");
        el.endingDefeat.classList.remove("hidden");
        el.defeatFinalScore.textContent = state.playerScore.toLocaleString();
        el.defeatRoundsWon.textContent = state.roundsWon + " / " + TOTAL_ROUNDS;
        el.defeatBestScore.textContent = save.bestScore.toLocaleString();
        SoundEngine.play("defeat");
      }
    }

    function startNewCampaign() {
      clearAllTimers();
      sanitizePlayerName();
      state.currentRound = 1;
      state.handNumber = 1;
      state.handWinsPlayer = 0;
      state.handWinsOpponent = 0;
      state.roundClinched = false;
      state.stakeMultiplier = 1;
      state.streak = 0;
      state.playerScore = 0;
      state.opponentScore = 0;
      state.roundsWon = 0;
      state.roundHistory = [];
      saveCampaignProgress();

      showScreen("game");
      openRoundIntro();
    }

    function resumeSavedCampaign() {
      const prog = save.activeProgress;
      if (!prog) {
        startNewCampaign();
        return;
      }
      clearAllTimers();
      state.playerName = prog.playerName || sanitizePlayerName();
      state.currentRound = prog.currentRound || 1;
      state.handNumber = prog.handNumber || 1;
      state.handWinsPlayer = prog.handWinsPlayer || 0;
      state.handWinsOpponent = prog.handWinsOpponent || 0;
      state.roundClinched = false;
      state.stakeMultiplier = 1;
      state.streak = prog.streak || 0;
      state.playerScore = prog.playerScore || 0;
      state.opponentScore = prog.opponentScore || 0;
      state.roundsWon = prog.roundsWon || 0;
      state.roundHistory = Array.isArray(prog.roundHistory) ? prog.roundHistory.slice() : [];

      showScreen("game");
      if (state.handNumber > 1) {
        dealHand();
      } else {
        openRoundIntro();
      }
    }

    function openInstructionsModal(origin) {
      state.instructionsOrigin = origin;
      el.btnStartGameLabel.textContent = origin === "game" ? "RETURN TO TABLE" : "START GAME";
      el.modalInstructions.classList.remove("hidden");
    }

    function closeInstructionsModal() {
      el.modalInstructions.classList.add("hidden");
    }

    function returnToHome() {
      clearAllTimers();
      state.phase = "HOME";
      el.body.setAttribute("data-round", "1");
      syncHomeDisplay();
      showScreen("home");
    }

    /* ----------------------------------------------------------------------
       EVENT LISTENERS
       ---------------------------------------------------------------------- */
    el.soundButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        SoundEngine.setEnabled(!SoundEngine.enabled);
        save.soundEnabled = SoundEngine.enabled;
        persistSaveData(save);
        syncSoundButtons();
        if (SoundEngine.enabled) SoundEngine.play("click");
      });
    });

    el.stakeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.phase !== "PLAYER_SELECT") return;
        const val = Number(btn.getAttribute("data-stake")) || 1;
        state.stakeMultiplier = val;
        SoundEngine.play("click");
        syncStakesUI();

        const roundCfg = ROUNDS_CONFIG[state.currentRound - 1];
        if (val === 2) {
          el.opponentStatus.textContent = getOpponentLine(roundCfg, "raise");
        } else if (val === 3) {
          el.opponentStatus.textContent = getOpponentLine(roundCfg, "allIn");
        }
      });
    });

    el.homeForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      SoundEngine.play("click");
      sanitizePlayerName();
      openInstructionsModal("home");
    });

    el.btnOpenInstructions.addEventListener("click", function () {
      SoundEngine.play("click");
      openInstructionsModal("home");
    });

    el.btnResume.addEventListener("click", function () {
      SoundEngine.play("click");
      resumeSavedCampaign();
    });

    el.btnCloseInstructions.addEventListener("click", function () {
      SoundEngine.play("click");
      closeInstructionsModal();
    });

    el.modalInstructions.addEventListener("click", function (ev) {
      if (ev.target === el.modalInstructions) {
        closeInstructionsModal();
      }
    });

    el.btnStartGame.addEventListener("click", function () {
      SoundEngine.play("click");
      closeInstructionsModal();
      if (state.instructionsOrigin === "game") return;
      startNewCampaign();
    });

    el.btnBeginRound.addEventListener("click", function () {
      SoundEngine.play("click");
      dealHand();
    });

    el.btnClearSelection.addEventListener("click", function () {
      if (state.phase !== "PLAYER_SELECT") return;
      SoundEngine.play("click");
      state.selectedIndices.clear();
      el.tablePrompt.textContent = "Select up to 3 cards to exchange, choose your stakes, then press DRAW.";
      renderPlayerHand(null, false);
    });

    el.btnDraw.addEventListener("click", executeDrawPhase);
    el.btnNextRound.addEventListener("click", advanceAfterShowdown);

    el.btnGameHelp.addEventListener("click", function () {
      SoundEngine.play("click");
      openInstructionsModal("game");
    });

    el.btnExitHome.addEventListener("click", function () {
      SoundEngine.play("click");
      returnToHome();
    });

    el.btnVictoryReplay.addEventListener("click", function () {
      SoundEngine.play("click");
      startNewCampaign();
    });

    el.btnDefeatReplay.addEventListener("click", function () {
      SoundEngine.play("click");
      startNewCampaign();
    });

    el.btnVictoryHome.addEventListener("click", function () {
      SoundEngine.play("click");
      returnToHome();
    });

    el.btnDefeatHome.addEventListener("click", function () {
      SoundEngine.play("click");
      returnToHome();
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !el.modalInstructions.classList.contains("hidden")) {
        closeInstructionsModal();
      }
    });

    syncSoundButtons();
    syncHomeDisplay();
    initAmbientCanvas();
  }

  /* ------------------------------------------------------------------------
     9. EXPORTS & BOOTSTRAP
     ------------------------------------------------------------------------ */
  const EngineAPI = {
    SUITS: SUITS,
    RANKS: RANKS,
    HAND_CATEGORIES: HAND_CATEGORIES,
    ROUNDS_CONFIG: ROUNDS_CONFIG,
    CARD_ARTWORK_MAP: CARD_ARTWORK_MAP,
    MAX_EXCHANGES: MAX_EXCHANGES,
    WINS_REQUIRED: WINS_REQUIRED,
    createStandardDeck: createStandardDeck,
    shuffleDeck: shuffleDeck,
    assertNoDuplicateCards: assertNoDuplicateCards,
    evaluateHand: evaluateHand,
    compareHands: compareHands,
    chooseOpponentDiscards: chooseOpponentDiscards
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = EngineAPI;
  } else {
    globalScope.KingsTableEngine = EngineAPI;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initGameApp);
    } else {
      initGameApp();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
