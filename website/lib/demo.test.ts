import assert from "node:assert/strict";
import { test } from "node:test";
import { businesses, counterOf, demoReducer, initialDemo, initials, NAME_MAX, rowsOf, shownName, typedName } from "./demo.ts";

test("the example name shows until a real name is typed, and returns when it is cleared", () => {
  assert.equal(shownName(initialDemo), "Sunrise Stores");
  const named = demoReducer(initialDemo, { type: "name", value: "  Anbu Textiles " });
  assert.equal(shownName(named), "Anbu Textiles");
  const blank = demoReducer(named, { type: "name", value: "   " });
  assert.equal(shownName(blank), "Sunrise Stores");
  assert.equal(typedName(blank), "");
});

test("a name is cut at the limit", () => {
  assert.equal(demoReducer(initialDemo, { type: "name", value: "x".repeat(80) }).typed.length, NAME_MAX);
});

test("changing type keeps the name and starts a fresh example", () => {
  let s = demoReducer(initialDemo, { type: "name", value: "Anbu" });
  s = demoReducer(s, { type: "item", index: 2 });
  s = demoReducer(s, { type: "send" });
  s = demoReducer(s, { type: "business", id: "clinic" });
  assert.deepEqual(s, { typed: "Anbu", businessId: "clinic", item: 0, phase: "idle", question: 0 });
});

test("choosing the same type again changes nothing", () => {
  const sent = demoReducer(initialDemo, { type: "send" });
  assert.equal(demoReducer(sent, { type: "business", id: "shop" }), sent);
});

test("an order reaches the owner only when it arrives, and only once", () => {
  const sent = demoReducer(demoReducer(initialDemo, { type: "item", index: 1 }), { type: "send" });
  assert.equal(rowsOf(sent).length, 3);
  assert.equal(counterOf(sent), 12);
  const arrived = demoReducer(sent, { type: "arrive" });
  assert.deepEqual(rowsOf(arrived)[0], { who: "You", what: "Festival hamper", state: "New" });
  assert.equal(counterOf(arrived), 11);
  assert.equal(demoReducer(arrived, { type: "send" }), arrived);
  assert.equal(demoReducer(arrived, { type: "arrive" }), arrived);
});

test("nothing arrives without an order, and the item is fixed once sent", () => {
  assert.equal(demoReducer(initialDemo, { type: "arrive" }), initialDemo);
  const sent = demoReducer(initialDemo, { type: "send" });
  assert.equal(demoReducer(sent, { type: "item", index: 2 }), sent);
});

test("reset puts the counter and the list back", () => {
  let s = demoReducer(demoReducer(initialDemo, { type: "send" }), { type: "arrive" });
  s = demoReducer(s, { type: "reset" });
  assert.equal(counterOf(s), 12);
  assert.equal(rowsOf(s).length, 3);
});

test("every type has a complete example", () => {
  assert.equal(businesses.length, 5);
  for (const b of businesses) {
    assert.equal(b.items.length, 3, b.id);
    assert.equal(b.rows.length, 3, b.id);
    assert.equal(b.questions.length, 2, b.id);
    assert.ok(b.counter.start > 1, b.id);
    assert.ok(b.exampleName.length <= NAME_MAX, b.id);
  }
});

test("every type has its own words: people order, or book a visit", () => {
  const books = ["clinic", "school"];
  for (const b of businesses) {
    const book = books.includes(b.id);
    assert.deepEqual(
      b.words,
      book
        ? {
            website: "They open your website and book in one tap.",
            owner: "Every booking reaches your screen straight away.",
            waiting: "Book in step 2 and watch it arrive here.",
            caption: "The kind of website we build. No real booking is made.",
          }
        : {
            website: "They open your website and order in one tap.",
            owner: "Every order reaches your screen straight away.",
            waiting: "Send an order in step 2 and watch it arrive here.",
            caption: "The kind of website we build. No real order is placed.",
          },
      b.id,
    );
    // the lines beside the visitor's own name must suit any business of that type
    assert.doesNotMatch([b.search, b.kind, b.tagline, b.post, b.counter.label].join(), /gift|box|carton|packag/i, b.id);
    // nothing a clinic or a school shows may speak of orders
    if (book) assert.doesNotMatch(JSON.stringify(b), /\border/i, b.id);
  }
});

test("initials work for one word, many words and Tamil", () => {
  assert.equal(initials("Anbu"), "A");
  assert.equal(initials("sunrise stores and sons"), "SS");
  assert.equal(initials("அன்பு"), "அ");
});
