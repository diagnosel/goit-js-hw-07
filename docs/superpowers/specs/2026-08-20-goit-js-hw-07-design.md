# GoIT JavaScript Homework 07 Design

## Goal

Build and publish `goit-js-hw-07`, containing six DOM and browser-event tasks from the supplied assignment. The final submission must include the GitHub repository, a working GitHub Pages site, and a ZIP archive.

## Source of truth

The supplied assignment defines behavior and required HTML. Each task page will preserve the HTML block from that assignment. Project scaffolding may add document metadata, stylesheet links, script links, a favicon data URL, and navigation between the index and task pages. It will not change the required task elements, attributes, text, or hierarchy.

## Structure

- `index.html`: links to tasks 1–6.
- `task-1.html` through `task-6.html`: one page for each required HTML block.
- `js/task-1.js` through `js/task-6.js`: one script per task.
- `css/common.css`: shared styles and the required flexbox gallery styling.
- `tests/homework.test.js`: automated DOM behavior checks.
- Project configuration: Prettier, test command, ignored runtime artifacts, and submission README.

## Required behavior

1. Log the category count, each category name, and its nested item count by reading the DOM.
2. Render three gallery items from the provided `images` array and append the complete gallery in one DOM operation.
3. Mirror the trimmed name input into the greeting and use `Anonymous` for empty or whitespace-only input.
4. Handle form submission without reload, reject blank trimmed fields with the exact alert, log the trimmed values through an object, and reset a valid submission.
5. Generate one hex color per click and use the same value for the body background and color label.
6. Validate integer input from 1 through 100, replace the existing box collection on valid Create, clear the input, size boxes from 30 px in 10 px increments, assign random colors, and remove all boxes on Destroy.

## Verification

- Run automated checks for all six tasks, including negative and repeated-action cases.
- Run Prettier in check mode.
- Open the index and all task pages in Chromium.
- Verify required interactions, expected logs, and zero unexpected console errors or warnings.
- Validate the ZIP archive.
- Verify local and remote `main` point to the same commit.
- Verify GitHub Pages reports a successful build and returns HTTP 200.

## Publication and authorship

- GitHub owner: `diagnosel`.
- Repository: `diagnosel/goit-js-hw-07`.
- Commit author: `Aurika Sareva <aurika.sareva@gmail.com>`.
- Pages source: `main` branch, repository root.

## Boundaries

- Keep the parent second-brain repository and its unrelated changes untouched.
- Do not add libraries or features beyond the assignment and verification needs.
- Do not claim a check passed unless it ran successfully.
