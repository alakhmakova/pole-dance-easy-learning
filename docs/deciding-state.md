# How to decide what goes into state

A roadmap for a new page or component: what to think about, in this order, before writing `useState`.

## Step 1. List all the "screens" of the page

What does the user see at different moments? Write every visual state down, for example:
loading, could not be loaded, empty, loaded, the user is typing, the form is being sent, error, success.
The README of this project already has such tables for every page (the "Page states" section).

## Step 2. What changes between these screens?

For every difference between two screens, write down which **piece of information** causes it:
a text the user typed, "is something loading", an error text, a list that arrived from the server, and so on.

## Step 3. Ask four questions about each piece of information

If the answer to **any** question is "yes", it is **not** state:

1. **Does it never change?** Then it is a plain constant. Example: `siteName` in `Logo`.
2. **Does it come from the parent through props?** Then it is a prop. Example: `to` in `Logo`.
3. **Can it be computed from other state or props?** Then compute it while rendering.
   Example: the search text on the category page is state, but the **filtered list** is computed
   with `filter` from the elements and the search text; it is not stored separately.
4. **Does it not affect what is shown on the screen?** Then it is a normal variable.

Whatever is left is state: it changes over time, it cannot be computed, and the screen depends on it.

## Step 4. Remove duplicates and contradictions

If two pieces of state always change together, or can contradict each other, join them into one.
Example: `isError` (true / false) together with `errorText`. With `isError = true` and an empty text the page
makes no sense. One `error` is enough: an empty string means "no error", any other text is the error to show.

The same for a list and its length, or a list and "is the list empty": keep the list, compute the rest.

## Step 5. Decide which component owns the state

Put the state in the lowest component that needs it. If two sibling components need the same state,
move it up to their closest common parent and pass it down through props.
Example: `owned` and `mastered` live in `CategoryPage`, and every `ElementRow` gets them through props,
together with the functions that change them.

## Read more

1. [Thinking in React](https://react.dev/learn/thinking-in-react), especially
   Step 3 "Find the minimal but complete representation of UI state" (the questions of step 3 come from there).
2. [Reacting to Input with State](https://react.dev/learn/reacting-to-input-with-state):
   steps 1 and 2 shown on a form.
3. [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure):
   step 4, how to avoid duplicated and contradicting state.
