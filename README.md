---
difficulty: 3
chapter: "useEffect, Effect Dependencies & Cleanup"
training: true
tags: react
---

# Smart Product Search

## Challenge Description

ShopSmart 🛍️ is launching a new product discovery experience. Users can search for products, explore results and filter products by category. The first version is already in testing, but QA found **three bugs** in the search functionality, and the product team wants to introduce **product search suggestions** before launch.

This challenge has two parts:

1. **Fix three bugs** in the existing application.
2. **Build a new feature**: implement a smart search autocomplete.

It focuses on three topics: **`useEffect`**, **effect dependencies**, and **cleanup functions**.

### How the app works

- `components/SearchBar.jsx` allows users to search for products.
- `components/ProductList.jsx` displays the matching products.
- `components/ProductCard.jsx` renders individual product information.
- `components/FilterBar.jsx` allows users to filter products by category.
- `components/SearchSuggestions.jsx` will display product search suggestions.
- The product helpers and API simulation are located in `services/products.js`.
- The initial product data is available in `data/products.js`.
- The application uses simulated API requests, so no external API key is required.

## Requirements

### Part 1 – Fix the bugs

QA reported the following bugs. Find the cause of each one and fix it:

- 🐞 **Search results don't update.** When users submit a new search or change the selected category, the displayed products do not always reflect the current search criteria. Results must correspond to the latest submitted search term and selected category.
- 🐞 **Unnecessary API requests.** The application makes main search requests while users are typing, even though they haven't submitted their search. Main product searches should only run when users explicitly submit the search or select a suggestion.
- 🐞 **Outdated search results.** When multiple searches are executed quickly, an older request can overwrite the results of a newer request. Only results from the latest search should be displayed.

> 💡 HINT: Each bug is related to one of the three topics of the challenge: `useEffect`, effect dependencies and cleanup functions.

**Main product search**

- Display all products when the application is first loaded.
- Provide a Search button to submit the current search term.
- Typing in the search input must not trigger the main product search automatically.
- Pressing the Search button executes the main product search using the current input value and selected category.
- When the search input is empty, submitting the search displays all products matching the selected category.
- Changing the selected category immediately updates the results using the last submitted search term.
- If the user changes the input without submitting it, changing the category must not submit the new text automatically. The category filter applies to the last submitted search term.
- Only results from the latest main search operation should be displayed.

### Part 2 – Feature: Smart Search Autocomplete

Implement an autocomplete system that displays product suggestions while users type in the search input.

**Search suggestions**

- Display a dropdown below the search input.
- Show products that match the current search term.
- Each suggestion must display the product name and category.
- Suggestions must update when the search term changes.
- If the search input is empty, the suggestions dropdown must not be displayed.

**Debounced suggestions**

- Suggestions must not be requested immediately after every keystroke.
- Wait **300 ms** after the user stops typing before requesting suggestions.
- If the user continues typing during this period, reset the waiting time.
- Display a loading indicator while suggestions are being fetched.

**Select a suggestion**

- Clicking a suggestion updates the search input with the selected product name.
- Selecting a suggestion immediately triggers the corresponding main product search using the selected product name and current category.
- Selecting a suggestion must not wait for the autocomplete debounce or trigger an additional delayed main search.
- The suggestions dropdown closes after a suggestion is selected.

**Handle asynchronous requests**

- The main product search and suggestion lookup are independent operations. Each operation must use its respective data-fetching function.
- Each operation must manage its own asynchronous requests and cleanup.
- If the search term changes while a suggestion request is pending, clean up the previous operation when possible.
- Responses from previous suggestion requests must not overwrite suggestions from the latest search.
- Responses from previous main search requests must not overwrite results from the latest search.
- Clearing the search input must cancel pending suggestion operations and hide the dropdown.
- Clearing the input does not automatically execute a main product search. The displayed main search results remain unchanged until the user submits another search or selects a suggestion.

**Empty states**

- Display a loading indicator while suggestions are being fetched.
- Display a message when no matching suggestions are found.
- Do not display the suggestions dropdown when the search input is empty.

> 💡 HINT: Think about when an effect should run, which values it depends on, and what should happen to previous operations when those values change.

## Other Considerations

- The main product search and autocomplete suggestions are independent operations and must use separate data-fetching functions.
- The main product search is triggered by an explicit user action: pressing the Search button or selecting a suggestion.
- The autocomplete suggestions are updated as the user types, using their own debounce timer of 300 ms.
- The category filter applies to the last submitted search term and updates the main product results immediately.
- The autocomplete must manage its own timers and asynchronous operations without interfering with the main product search.
- If you see a `data-testid`, `aria-label` or `aria-current` attribute in the boilerplate, don't remove or rename it. If you remove it, your code may be invalid for the certificate.
- Don't modify the files in the `tests/` or `.github/` folders.
- Your code will be linted and must be clean of anti-patterns. Follow best practices; for example, never mutate state directly, avoid unnecessary state variables and redundant state, and use the appropriate effect dependencies.
- Clean up timers and asynchronous operations when necessary.
- You decide how to structure the state and which new components to create. The tests check the behavior, not the implementation.
- TailwindCSS is preinstalled with the default config, and `index.css` already includes classes for the search suggestions and dropdown. It might be helpful for you, if you want to use them. (Not obligatory)
- 👀 Don't peek at the solution until you've solved the exercise yourself or exhausted your resources. Challenging yourself will best prepare you for the exam.

## Running the Project

```bash
npm install
npm run dev    # start the app
npm test       # run the tests in watch mode
npm run lint   # check for lint errors
```

Every push to the repository is graded automatically with the same tests.

## Example of Finished App

This is an example of what the functionality should look like for the completed exercise. If you'd like to mimic this style, feel free to do so, but it is not required.

![Screenshot of the finished app](./screenshot.png)
