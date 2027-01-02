/**
 * @jest-environment jsdom
 */
// filter button pulled 2022-11

import { shortcutsKeyDownBeforeOthers } from './shortcuts-for-asana.js';
import { waitForElement, htmlElementByClass, htmlElementBySelector } from './chrome-extension/dom-utils.js';
import { setPlatform } from './platform.js';
import { TestPlatform } from './__mocks__/test-platform.js';
import {
  blockedTaskDialogHtml,
  emptySearchHtml,
  filterButtonClickHtml,
  filterButtonClickDismissingTaskHtml,
  removeAssigneeHtml,
  oldProjectTabsHtml,
  openLinkHtmlCustomField,
  openLinkHtmlPlateSpinnerAction,
  projectFilterBarHtml,
  projectOpenTaskHtml,
  projectTabsHtml,
  searchFilterBarHtml,
  settingTaskTimeHtml,
  settingTaskTimeNoExistingTimeHtml,
} from './__fixtures__/shortcuts-for-asana-fixtures.js';

afterEach(() => {
  document.body.innerHTML = '';
});

test('filterButtonClick', () => {
  document.body.innerHTML = filterButtonClickHtml;
  setPlatform(new TestPlatform());

  const filterButton = htmlElementByClass('SearchGridPageToolbar-advancedSearchFiltersAppliedButton', HTMLDivElement);
  if (filterButton == null) {
    throw Error('filterButton was null!');
  }
  jest.spyOn(filterButton, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, key: 'r' }));
  expect(filterButton.click).toHaveBeenCalled();
});

test.each([
  ['search results', searchFilterBarHtml],
  ['empty search results', emptySearchHtml],
  ['a project', projectFilterBarHtml],
])('ctrl+r opens the filters on %s', (_page, html) => {
  document.body.innerHTML = html;
  setPlatform(new TestPlatform());

  const filterButton = htmlElementBySelector('#filters', HTMLDivElement);
  const otherButton = htmlElementBySelector('#other', HTMLDivElement);
  jest.spyOn(filterButton, 'click');
  jest.spyOn(otherButton, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, key: 'r' }));
  expect(filterButton.click).toHaveBeenCalledTimes(1);
  expect(otherButton.click).not.toHaveBeenCalled();
});

test.each([
  ['clicks a filter button shown as the open task closes', 200, 1],
  ['ignores a filter button shown long after', 5000, 0],
])('ctrl+r %s', (_name, shownAfterMs, clicks) => {
  jest.useFakeTimers();
  document.body.innerHTML = projectOpenTaskHtml;
  setPlatform(new TestPlatform());
  const onClick = jest.fn();

  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, key: 'r' }));
  jest.advanceTimersByTime(shownAfterMs);
  document.body.innerHTML = projectFilterBarHtml;
  htmlElementBySelector('#filters', HTMLDivElement).addEventListener('click', onClick);
  jest.advanceTimersByTime(5000);
  expect(onClick).toHaveBeenCalledTimes(clicks);
  jest.useRealTimers();
});

test('filterButtonClickDismissingTask', () => {
  document.body.innerHTML = filterButtonClickDismissingTaskHtml;
  setPlatform(new TestPlatform());

  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, key: 'r' }));

  const filterButton = waitForElement('div.SearchGridPageToolbar-advancedSearchFiltersAppliedButton', HTMLDivElement);
  expect(filterButton).not.toBeNull();
});

test('removeAssignee', () => {
  document.body.innerHTML = removeAssigneeHtml;
  setPlatform(new TestPlatform());

  const removeButton = htmlElementByClass('TaskPaneAssigneeToken-removeButton', HTMLDivElement);
  if (removeButton == null) {
    throw Error('filterButton was null!');
  }
  jest.spyOn(removeButton, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, metaKey: true, key: 'r' }));
  expect(removeButton.click).toHaveBeenCalled();
});

test('openLinkCustomField', () => {
  document.body.innerHTML = openLinkHtmlCustomField;
  setPlatform(new TestPlatform());

  const linkAnchor = htmlElementByClass('ProsemirrorEditor-link', HTMLAnchorElement);
  if (linkAnchor == null) {
    throw Error('linkAnchor was null!');
  }
  jest.spyOn(window, 'open').mockImplementation();
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, metaKey: true, key: '1' }));
  expect(window.open).toHaveBeenCalledWith('https://www.cnn.com/', '_blank');
});

test('openLinkPlateSpinnerAction', () => {
  document.body.innerHTML = openLinkHtmlPlateSpinnerAction;
  setPlatform(new TestPlatform());

  const button = htmlElementBySelector('#plate-spinner-actions .ActionList [role="button"]', HTMLDivElement);
  if (button == null) {
    throw Error('button was null!');
  }
  jest.spyOn(button, 'click').mockImplementation();
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, metaKey: true, key: '1' }));
  expect(button.click).toHaveBeenCalledWith();
});

test('ctrl+alt+number switches project view', () => {
  document.body.innerHTML = projectTabsHtml;
  setPlatform(new TestPlatform());

  const boardTab = htmlElementBySelector('.SortableList-sortableItemContainer [role="tab"][aria-selected="false"]', HTMLDivElement);
  jest.spyOn(boardTab, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, altKey: true, key: '2' }));
  expect(boardTab.click).toHaveBeenCalledTimes(1);
});

test('ctrl+alt+number switches project view with older tab markup', () => {
  document.body.innerHTML = oldProjectTabsHtml;
  setPlatform(new TestPlatform());

  const tab = htmlElementByClass('ObjectTabNavigationBarItemWithMenu-selectableTab', HTMLSpanElement);
  jest.spyOn(tab, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, altKey: true, key: '1' }));
  expect(tab.click).toHaveBeenCalledTimes(1);
});

test('cmd+enter marks a blocked task complete from its warning dialog', () => {
  document.body.innerHTML = blockedTaskDialogHtml;
  setPlatform(new TestPlatform());
  // jsdom does not implement requestIdleCallback
  window.requestIdleCallback = jest.fn();

  const markComplete = htmlElementBySelector('[data-testid="PrimaryButton"]', HTMLDivElement);
  jest.spyOn(markComplete, 'click');
  const event = new window.KeyboardEvent('keydown', { metaKey: true, key: 'Enter' });
  jest.spyOn(event, 'stopPropagation');
  shortcutsKeyDownBeforeOthers(event);
  expect(markComplete.click).toHaveBeenCalledTimes(1);
  expect(event.stopPropagation).toHaveBeenCalled();
});

test('ctrl+number opens a blocking task from the blocked task dialog', () => {
  document.body.innerHTML = blockedTaskDialogHtml;
  setPlatform(new TestPlatform());

  const blockingTask = htmlElementBySelector('[role="dialog"] a', HTMLAnchorElement);
  jest.spyOn(blockingTask, 'click');
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, key: '1' }));
  expect(blockingTask.click).toHaveBeenCalledTimes(1);
});

test('setting task time dismisses task time', () => {
  document.body.innerHTML = settingTaskTimeHtml;
  setPlatform(new TestPlatform());
  const dismissTaskTimeButtonParent = document.querySelector('#task_pane_due_date_input > div.RemoveButton--isEnabled')?.parentElement;
  if (dismissTaskTimeButtonParent == null) {
    throw Error('dismissTaskTimeButtonParent was null!');
  }
  jest.spyOn(dismissTaskTimeButtonParent, 'click').mockImplementation();
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, metaKey: false, key: 't' }));
  expect(dismissTaskTimeButtonParent.click).toHaveBeenCalledWith();
});

test('setting task time with no existing time does not create click', () => {
  // as of 2023-03 there's actually a button there regardless, even if
  // it's not visible, but clicking it triggers Asana's crash
  // detection, meaning we have to avoid clicking it.
  //
  // Unfortunately I don't have a convenient way to test htat, as the
  // click on the larger element to select the due date defeats my
  // attempts so far to detect the non-click to the remove button
  document.body.innerHTML = settingTaskTimeNoExistingTimeHtml;
  setPlatform(new TestPlatform());
  shortcutsKeyDownBeforeOthers(new window.KeyboardEvent('keydown', { ctrlKey: true, metaKey: false, key: 't' }));
  // ensure no exception thrown at least
});
