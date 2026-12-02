// Functions that load data for the site from Supabase.
import { supabase } from './supabase';

// Loads the latest published version of the site from Supabase (the newest row in releases) and returns its siteData:
// a ready JavaScript object { categories: [...], elements: [...] }.
async function getPublished() {

    const { data, error } = await supabase
        .from('releases')                             // which table
        .select('siteData')                           // which columns ('*' = all)
        .order('createdAt', { ascending: false })     // newest first
        .limit(1)                                     // only 1 row
        .single();                                    // return one object, not an array

    if (error) throw error;

    // With .single() data is ONE row as an object: { siteData: {...} }.
    // The function needs only the value of the siteData column, so it returns data.siteData, not the whole row.
    return data.siteData;

}

export async function getCategories() {
    const siteData = await getPublished();
    return siteData.categories;
}

export async function getAllElements() {
    const siteData = await getPublished();
    return siteData.elements;
}

// Returns the elements of one category; an empty array if the category has none.
// An empty list is not an error here: CategoryPage checks the length and shows the message.
export async function getElements(categoryId) {
    return (await getAllElements()).filter(element => element.categoryId === categoryId);
}

// Returns the category with this id, or undefined if there is none.
// "Not found" is not an error here: CategoryPage checks for undefined and shows the message.
export async function getCategory(id) {
    return (await getCategories()).find(category => category.id === id);
}

// Admin part: loads ALL rows of the draft table elements (not the published release), grouped by category.
export async function getAllElementsAdmin() {
    const { data, error } = await supabase
        .from('elements')                             // which table
        .select('*')                                  // which columns ('*' = all)
        .order('categoryId', { ascending: true })     // category id A-Z
        .order('position', { ascending: true });      // order on the site for the users

    if (error) throw error;

    // Without .single() data is an ARRAY of rows: [{ id, categoryId, name, ... }, ...].
    // The page needs every row with all its columns, so the function returns data as it is.
    // (data.columnName is only for one row from .single(); an array has no columns of its own.)
    return data;
}

// Admin part: loads ALL rows of the draft table categories (not the published release), sorted by position (the order on the customer's site).
export async function getAllCategoriesAdmin() {
    const { data, error } = await supabase
        .from('categories')                             // which table
        .select('*')                                    // which columns ('*' = all)
        .order('position', { ascending: true });        // order on the site for the users

    if (error) throw error;

    // Without .single() data is an ARRAY of rows: [{ id, name, description, ... }, ...].
    // The page needs every row with all its columns, so the function returns data as it is.
    // (data.columnName is only for one row from .single(); an array has no columns of its own.)
    return data;
}

// Admin part: deletes one element from the draft table elements by its id.
// Returns nothing: if there is no error, the element is deleted.
export async function deleteElementById(elementId) {
    const { error } = await supabase
        .from('elements')                             // which table
        .delete()                                     // delete rows
        .eq('id', elementId);                         // only the row with this id

    if (error) throw error;
}

// Old versions (before Supabase): loading the data from the JSON files in public/data with fetch.
// Kept as an example of fetch, not used. Both versions do the same job and both return a Promise.
// The component calls them the same way: getCategories().then(data => ...)

/* // VERSION 1: async/await
// - "async" lets you use "await" inside and makes the function return a Promise.
// - "await" waits until the Promise is done and gives you its result
export async function getCategories() {
    const response = await fetch("/data/categories.json");
    // fetch does NOT treat 404 "file not found" as an error
    if (!response.ok) {
        throw new Error('Could not load categories');
    }
    return response.json();
}

export async function getAllElements() {
    const response = await fetch("/data/elements.json");
    // fetch does NOT treat 404 "file not found" as an error
    if (!response.ok) {
        throw new Error('Could not load elements');
    }
    return response.json();
}

// VERSION 2 (example only, not used): .then chain, no async/await
// - No "await" inside, so no "async" is needed: fetch(...).then(...) is already a Promise.
// - Two returns, because there are two functions:
//   1) "return fetch(...)" returns the whole Promise chain from getCategories.
//   2) "return response.json()" returns the value from the arrow function inside .then;
//      the next .then (in the component) receives it as data.
// - Arrow function with { } is a full function body: it needs an explicit return,
//   otherwise it returns undefined. Without { } (one expression) the return is automatic:
//   response => response.json()
// - Never mix .then and await in one function: pick one style.

export function getCategories() {
    return fetch("/data/categories.json")
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not load categories');
            }
            return response.json();
        });
}
*/

// Old getElements (before Supabase), not used.
/*export async function getElements(categoryId) {
    const response = await fetch("/data/elements.json");
    if (!response.ok) {
        throw new Error('Could not load elements');
    }
    const elements = await response.json();
    return elements.filter(element => element.categoryId === categoryId);
}*/
