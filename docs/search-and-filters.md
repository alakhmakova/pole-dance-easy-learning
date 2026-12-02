# How to build search and filters

A roadmap for any list that the user can search or filter: a catalog, a table, a list of orders.
First the way of thinking, then one complete example, then where this project uses it.

## The idea in one sentence

**Keep the full list and the user's choices in state; compute what is shown from them on every render.**

The list on the screen is never stored by itself. It is the answer to the question
"which items of the full list match everything the user chose right now?".

## Step 1. Keep the full list

The data that arrived from the server (or from a file) goes into state **once** and is never changed by a search or a filter.

Why: if the filter removed items from this state, they would be lost. After clearing the search there would
be nothing to bring them back from.

## Step 2. List the controls, and give each one a state

Look at the screen and write down every control that changes what is shown:
a search field, a group of buttons, a drop-down list, a checkbox "only bought ones", and so on.

Each control gets **one state** that answers "what did the user choose?".

| Control | State | Start value |
| --- | --- | --- |
| Search field | the typed text | `''` (nothing typed) |
| Group of buttons, one can be chosen | the value of the chosen button | `'All'` |
| Checkbox | `true` / `false` | `false` |

The choice is state because it fits all the rules from [deciding-state.md](deciding-state.md):
it changes over time, it can not be computed from anything else (only the user knows what they will click),
and the screen depends on it.

## Step 3. Decide what a choice stores

A button or an option has two different things:

- the **label**: what the user reads ("Science fiction", "Flexibility");
- the **value**: what the code compares with the items.

Store the **value**, and choose it so that it can be compared with the items **directly**.
If every item has `genreId: 'sci-fi'`, the button stores `'sci-fi'`, not `'Science fiction'`.
Otherwise the filter first has to find the genre by its name, and only then compare ids: more code,
and it breaks when somebody renames the genre.

Plan one special value for "no filter", for example `'All'`.

## Step 4. Draw the controls from the state

- A text field is **controlled**: `value` comes from the state, `onChange` saves the new text into it.
- Buttons are made from data with `map` when the options come from the server (genres, categories).
  Each button: the label as its text, `onClick` saves its value, and `aria-pressed` is `true`
  when its value equals the state, so screen readers know which one is on. The "All" button is written separately.
- A number on a button ("Science fiction (3)") is **computed**: how many items have this value.
  It is counted from the **full** list, so it does not change when another filter is chosen.

## Step 5. Compute the shown list with one condition per control

```js
const visibleItems = items.filter(item => condition1 && condition2 && condition3);
```

- One condition per control, joined with `&&`: an item is shown only if it passes **all** of them.
- Every condition must **let everything through when the control is empty**:
  - search: an empty text is contained in every text (`'abc'.includes('')` is `true`), so `includes` does it by itself;
  - buttons: `choice === 'All' || item.something === choice`.
- If one control checks several fields (search by name **or** by id), join them with `||`
  and put them in **brackets**, because `&&` runs before `||`.
- Searching text: make both sides lower case and remove spaces around the search text, so "Split", "split " and "SPLIT" all match.

## Step 6. Plan the screens

From [deciding-state.md](deciding-state.md), step 1: besides "loading" and "error", a list with search has two more screens:

- the list is **empty** (no items at all);
- **nothing matches** the search or the filter. Show a short message, and keep the search field and the buttons
  on the screen, so the user can change them. That is why this check is a ternary inside the JSX, not an early `return`.

## A complete example: books

A different example from this project, so the whole thing can be read from top to bottom.
`books` and `genres` came from a server; each book has `genreId`.

```jsx
import { useState } from 'react';

const genres = [
    { id: 'sci-fi', name: 'Science fiction' },
    { id: 'crime', name: 'Crime' },
];

const books = [
    { id: 1, title: 'Dune', author: 'Frank Herbert', genreId: 'sci-fi' },
    { id: 2, title: 'Solaris', author: 'Stanislaw Lem', genreId: 'sci-fi' },
    { id: 3, title: 'The Big Sleep', author: 'Raymond Chandler', genreId: 'crime' },
];

// True if the text contains the search text; case and spaces around it do not matter.
function contains(text, searchText) {
    return text.toLowerCase().includes(searchText.trim().toLowerCase());
}

export default function BookList() {
    // Step 2: one state per control.
    const [searchText, setSearchText] = useState('');
    const [selectedGenreId, setSelectedGenreId] = useState('All');

    // Step 5: computed on every render, not stored.
    const visibleBooks = books.filter(book =>
        (contains(book.title, searchText) || contains(book.author, searchText)) &&
        (selectedGenreId === 'All' || book.genreId === selectedGenreId)
    );

    return (
        <>
            {/* Step 4: controlled text field. */}
            <input
                type="search"
                aria-label="Search books"
                value={searchText}
                onChange={event => setSearchText(event.target.value)}
            />

            {/* Step 4: buttons from data; the label is the name, the stored value is the id. */}
            <button
                type="button"
                aria-pressed={selectedGenreId === 'All'}
                onClick={() => setSelectedGenreId('All')}
            >
                All ({books.length})
            </button>
            {genres.map(genre => (
                <button
                    key={genre.id}
                    type="button"
                    aria-pressed={selectedGenreId === genre.id}
                    onClick={() => setSelectedGenreId(genre.id)}
                >
                    {genre.name} ({books.filter(book => book.genreId === genre.id).length})
                </button>
            ))}

            {/* Step 6: "nothing matches" keeps the controls on the screen. */}
            {visibleBooks.length === 0 ? (
                <p>No books match your search.</p>
            ) : (
                <ul>
                    {visibleBooks.map(book => <li key={book.id}>{book.title}, {book.author}</li>)}
                </ul>
            )}
        </>
    );
}
```

What happens when the user clicks "Crime": only `selectedGenreId` changes to `'crime'`.
React renders `BookList` again, `visibleBooks` is computed again from the full `books` and the new choice,
and the list shows one book. Nothing updates the shown list by hand.

## Typical mistakes

| Mistake | What goes wrong | Instead |
| --- | --- | --- |
| The filtered list is saved in state | Items are lost, or the two lists stop agreeing | Compute it with `filter` while rendering |
| The chosen option is "found" in the data | The data does not know what the user clicked | The choice is its own state |
| The button stores the label | The filter has to find the id by the name first | Store the value the items have |
| `filter` where one object is needed | `filter` always returns an array, an array has no `.name` | `find` returns one object or `undefined` |
| Counting from the shown list | Every button shows the same number | Count from the full list |
| `a && b \|\| c` without brackets | `&&` runs first, the condition means something else | `a && (b \|\| c)` |

## In this project

| Page | Full list | Choices in state | Shown list |
| --- | --- | --- | --- |
| Catalog (`CategoryList`) | `categories` | `searchText` | categories whose name contains the text |
| Category page (`CategoryPage`) | `elements` | `searchText`, `level` (buttons in `Filters`) | name contains the text **and** the level matches |
| Admin Elements (`AdminElementsPage`) | `elements`, `categories` | `searchText`, `selectedCategoryId` | name **or** id contains the text, **and** the category matches |

The shared search check is `matchesSearch` in `src/utils.js`.

## Read more

- React: [Thinking in React, step 3](https://react.dev/learn/thinking-in-react#step-3-find-the-minimal-but-complete-representation-of-ui-state),
  [Avoid redundant state](https://react.dev/learn/choosing-the-state-structure#avoid-redundant-state),
  [Rendering lists](https://react.dev/learn/rendering-lists),
  [Controlling an input with a state variable](https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable)
- JavaScript: [filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter),
  [find](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find),
  [includes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes),
  [Logical operators](https://javascript.info/logical-operators)
- Accessibility: [aria-pressed](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed)
