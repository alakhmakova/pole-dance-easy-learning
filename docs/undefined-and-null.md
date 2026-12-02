# Handling undefined and null

Many crashes in JavaScript have the same message: **"Cannot read properties of undefined (reading '...')"**.
This document is about where such values come from and how to handle them on purpose.

## What they are

- `undefined`: "there is no value here". JavaScript gives it by itself.
- `null`: "empty on purpose". Somebody wrote it: a programmer, a database, a library.

For the checks below they behave the same: both mean "nothing".

## Where they come from

| Situation | Example | Result |
| --- | --- | --- |
| `find` found nothing | `[1, 2].find(n => n > 5)` | `undefined` |
| A property that the object does not have | `{ name: 'Anna' }.age` | `undefined` |
| An index outside an array | `['a', 'b'][5]` | `undefined` |
| A function without `return` | `function f() { 1 + 1; }` then `f()` | `undefined` |
| A prop that the parent did not pass | `<Card />` while `Card` reads `title` | `undefined` |
| State before the data arrived | `useState()` with no start value | `undefined` |
| A database field with no value | a column without data | `null` |
| Supabase when there is no error | `const { error } = await ...` | `null` |

Getting `undefined` is not the problem. The crash happens one step later, when the code **reads something from it**:
`undefined.name`, `undefined.length`, `undefined.map(...)`.

## First question: should it happen at all?

Before choosing a tool, decide which case it is.

1. **It is a normal screen of the page.** For example, a user opens `/book/999` and there is no such book.
   Then it is a **state of the page**: check it and show a message ("Book not found."). Use `if`.
2. **It should not happen, but a small fallback is better than a crash.** For example, a name that the page only
   shows next to something else. Use `?.` and `??` to show something reasonable.
3. **It must never happen, and a crash means a bug.** For example, a function that always gets a valid object.
   Then a check would only hide the bug; leave it out.

## The tools

### 1. `if`: different behaviour when there is no value

```jsx
const book = books.find(b => b.id === id);
if (!book) return <p>Book not found.</p>;
// below this line book is always an object
return <h1>{book.title}</h1>;
```

Use it when "nothing" needs its own screen or its own action.

### 2. `?.` optional chaining: read without crashing

Works like a dot, but if the left side is `undefined` or `null`, the result is `undefined` instead of an error.

```js
const user = { name: 'Anna' };
user.address.city      // error: Cannot read properties of undefined
user.address?.city     // undefined, no error
user.getAge?.()        // also for calling a function that may be missing
```

### 3. `??` nullish coalescing: a value to use instead

`a ?? b`: take `a`, but if `a` is `undefined` or `null`, take `b`.

```js
const city = user.address?.city ?? 'Unknown city';
```

`?.` and `??` are usually used together: `?.` stops the crash, `??` replaces "nothing" with something useful.

### `??` or `||`?

`||` replaces **every** "falsy" value: `undefined`, `null`, but also `0`, `''` and `false`.
`??` replaces **only** `undefined` and `null`.

```js
const price = 0;
price || 4    // 4: wrong, the price really is 0
price ?? 4    // 0: right
```

For numbers, texts and true/false, `??` is almost always the right choice.

### 4. A start value, so the value is never undefined

```js
const [items, setItems] = useState([]);           // an empty array, so items.map works before loading
function greet(name = 'guest') { ... }            // default value of a parameter
function Card({ title = 'No title' }) { ... }     // default value of a prop
```

The best `undefined` is the one that never appears.

## A short guide

| I want to... | Use |
| --- | --- |
| show a separate message or screen when there is nothing | `if (!value) return ...` |
| read a property of something that may be missing | `value?.property` |
| show something else when there is nothing | `... ?? fallback` |
| keep `0`, `''`, `false` as real values | `??`, not `\|\|` |
| make sure a value is never undefined | a start value in `useState`, a default parameter |

## In this project

- `ElementPage`: no element with this id is a normal screen, so it is checked with `if` and shows "Element not found."
- `CategoryPage`: `elements` starts as `[]`, so `elements.length` and `elements.map` work before the data arrives.
- `AdminElementsPage`, `getCategoryNameById`: `categoryById?.name ?? id` shows the category id if the category
  is not found. In this project it should not happen (in the database `"categoryId"` references `categories (id)`),
  so this is the second case above: a small fallback instead of a crashed page.
- Supabase: `if (error) throw error;` works because `error` is `null` when everything is fine.

## Read more

- [Optional chaining (?.)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining)
- [Nullish coalescing (??)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)
- [javascript.info: Optional chaining](https://javascript.info/optional-chaining), [Nullish coalescing operator](https://javascript.info/nullish-coalescing-operator)
- [Default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters)
