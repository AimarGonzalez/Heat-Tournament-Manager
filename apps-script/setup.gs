// Creates the tabs, headers, data validation and seed rows described in docs/DATA_MODEL.md.
// Safe to run again: existing tabs and rows are never overwritten.

const SCHEMA = [
  { name: 'Players', columns: ['playerId', 'email', 'name', 'alias', 'category', 'avatarUrl', 'createdAt'] },
  { name: 'Admins', columns: ['email', 'name'] },
  { name: 'Categories', columns: ['category', 'name'], seed: [[1, 'Categoría 1'], [2, 'Categoría 2']] },
  {
    name: 'Points',
    columns: ['position', 'points'],
    seed: [[1, 9], [2, 6], [3, 4], [4, 3], [5, 2], [6, 1]],
  },
  { name: 'Cards', columns: ['cardId', 'type', 'name', 'active'] },
  { name: 'Seasons', columns: ['seasonId', 'name', 'isCurrent'] },
  {
    name: 'Championships',
    columns: ['championshipId', 'seasonId', 'name', 'status', 'raceCount', 'tableCount',
      'startedAt', 'closedAt', 'closedBy', 'forcedClose'],
  },
  {
    name: 'Events',
    columns: ['eventId', 'championshipId', 'date', 'startTime', 'endTime', 'locationId', 'circuit'],
  },
  { name: 'Locations', columns: ['locationId', 'name', 'address', 'mapsUrl'] },
  { name: 'Registrations', columns: ['championshipId', 'playerId', 'registeredAt', 'source', 'paid', 'paidAt'] },
  { name: 'TableAssignments', columns: ['championshipId', 'playerId', 'tableNumber'] },
  {
    name: 'Results',
    columns: ['championshipId', 'raceNumber', 'playerId', 'tableNumber', 'position', 'updatedBy', 'updatedAt'],
  },
  { name: 'PlayerCards', columns: ['championshipId', 'raceNumber', 'playerId', 'cardId', 'updatedBy', 'updatedAt'] },
  {
    name: 'Validations',
    columns: ['championshipId', 'raceNumber', 'playerId', 'kind', 'validatorId', 'validatedAt'],
  },
  { name: 'ChangeLog', columns: ['timestamp', 'actorId', 'entity', 'entityKey', 'oldValue', 'newValue'] },
];

const MAX_EDITED_ROWS = 50;

const CHECKBOX_COLUMNS = ['paid', 'active', 'isCurrent', 'forcedClose'];

const LIST_VALUES = {
  status: ['draft', 'published', 'in_progress', 'closed'],
  type: ['upgrade', 'sponsor'],
  kind: ['position', 'cards'],
  source: ['web', 'manual'],
};

// Column name -> [tab, column] whose values it must reference.
const REFERENCES = {
  category: ['Categories', 'category'],
  seasonId: ['Seasons', 'seasonId'],
  locationId: ['Locations', 'locationId'],
  cardId: ['Cards', 'cardId'],
  championshipId: ['Championships', 'championshipId'],
};

// Id columns the code depends on: must be filled in and never repeated within their tab.
const ID_COLUMNS = {
  Players: ['playerId', 'email'],
  Admins: ['email'],
  Categories: ['category'],
  Seasons: ['seasonId'],
  Championships: ['championshipId'],
  Events: ['eventId'],
  Locations: ['locationId'],
  Cards: ['cardId'],
};

// Tab -> id column generated as "<prefix>yyyy-mm-dd" from the date column listed.
const AUTO_ID_COLUMNS = { Events: { column: 'eventId', prefix: 'event-', parts: ['date'] } };

// Columns that can only be edited once the tab's required id column is filled in.
const REQUIRES_ID_COLUMNS = { Events: ['startTime', 'endTime', 'circuit'] };

const POSITIVE_INTEGER_COLUMNS = ['raceNumber', 'tableNumber', 'position', 'raceCount', 'tableCount'];
const DATE_COLUMNS = ['date', 'createdAt', 'registeredAt', 'paidAt', 'startedAt', 'closedAt',
  'updatedAt', 'validatedAt', 'timestamp'];
const TIME_COLUMNS = ['startTime', 'endTime'];

function setupSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  migrateLegacyEventsTab(spreadsheet);
  SCHEMA.forEach((tab) => createTab(spreadsheet, tab));
  SCHEMA.forEach((tab) => applyValidation(spreadsheet, tab));
  removeDefaultSheet(spreadsheet);
  SpreadsheetApp.getUi().alert('Pestañas creadas o actualizadas: ' + SCHEMA.length);
}

// ChampionshipDates became Events: rename the tab and its id header so existing rows are kept.
function migrateLegacyEventsTab(spreadsheet) {
  const legacy = spreadsheet.getSheetByName('ChampionshipDates');
  if (!legacy) {
    return;
  }
  if (spreadsheet.getSheetByName('Events')) {
    SpreadsheetApp.getUi().alert('Existen las pestañas ChampionshipDates y Events. No se ha migrado nada: ' +
      'copia los datos que falten a Events y borra ChampionshipDates a mano.');
    return;
  }
  legacy.setName('Events');
  const header = legacy.getRange(1, 1);
  if (header.getValue() === 'dateId') {
    header.setValue('eventId');
  }
}

function createTab(spreadsheet, tab) {
  const sheet = spreadsheet.getSheetByName(tab.name) || spreadsheet.insertSheet(tab.name);
  const header = sheet.getRange(1, 1, 1, tab.columns.length);
  if (sheet.getLastRow() === 0) {
    header.setValues([tab.columns]);
  }
  header.setFontWeight('bold');
  sheet.setFrozenRows(1);
  if (tab.seed && sheet.getLastRow() === 1) {
    sheet.getRange(2, 1, tab.seed.length, tab.seed[0].length).setValues(tab.seed);
  }
}

function applyValidation(spreadsheet, tab) {
  const sheet = spreadsheet.getSheetByName(tab.name);
  tab.columns.forEach((column, index) => {
    if (TIME_COLUMNS.includes(column)) {
      // Plain text: time cells come back as 1899-anchored dates with odd timezone offsets.
      // The rule has no argument separators so it works in any spreadsheet locale.
      const timeRange = sheet.getRange(2, index + 1, sheet.getMaxRows() - 1, 1);
      const cell = timeRange.getCell(1, 1).getA1Notation();
      timeRange.setNumberFormat('@');
      timeRange.setDataValidation(SpreadsheetApp.newDataValidation()
        .requireFormulaSatisfied('=ISNUMBER(TIMEVALUE(' + cell + '))*(LEN(' + cell + ')=5)' +
          (requiresId(tab, column) ? '*' + idFilled(tab) : ''))
        .setAllowInvalid(false)
        .setHelpText('Hora en formato HH:mm, por ejemplo 17:30')
        .build());
      return;
    }
    if ((ID_COLUMNS[tab.name] || []).includes(column)) {
      applyRequiredUnique(sheet, tab, index + 1);
      return;
    }
    const rule = buildRule(spreadsheet, tab.name, column) || (requiresId(tab, column) ? buildIdFilledRule(tab) : null);
    if (!rule) {
      return;
    }
    const range = sheet.getRange(2, index + 1, sheet.getMaxRows() - 1, 1);
    range.setDataValidation(rule);
    if (DATE_COLUMNS.includes(column)) {
      range.setNumberFormat(column === 'date' ? 'yyyy-mm-dd' : 'yyyy-mm-dd hh:mm');
    }
  });
}

function columnLetter(tab, column) {
  let number = tab.columns.indexOf(column) + 1;
  let letter = '';
  while (number > 0) {
    letter = String.fromCharCode(65 + (number - 1) % 26) + letter;
    number = Math.floor((number - 1) / 26);
  }
  return letter;
}

function requiresId(tab, column) {
  return (REQUIRES_ID_COLUMNS[tab.name] || []).includes(column);
}

function idFilled(tab) {
  return '(LEN($' + columnLetter(tab, ID_COLUMNS[tab.name][0]) + '2)>0)';
}

function buildIdFilledRule(tab) {
  return SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied('=' + idFilled(tab))
    .setAllowInvalid(false)
    .setHelpText('Rellena antes date: sin ella no hay eventId')
    .build();
}

function autoIdFormula(tab) {
  const auto = AUTO_ID_COLUMNS[tab.name];
  const letter = columnLetter(tab, auto.parts[0]);
  const date = letter + '2:' + letter;
  const part = (fn) => fn + '(' + date + ')';
  return '=ARRAYFORMULA(IF(' + date + '="";"";"' + auto.prefix + '"&' + part('YEAR') +
    '&"-"&TEXT(' + part('MONTH') + ';"00")&"-"&TEXT(' + part('DAY') + ';"00")))';
}

// getFormula() may return the formula with other separators or spacing, so compare ignoring them.
function normalizeFormula(formula) {
  return formula.replace(/[;,\s]/g, '');
}

function sameFormula(a, b) {
  return normalizeFormula(a) === normalizeFormula(b);
}

// The formula is only written over an empty column or an earlier ARRAYFORMULA of ours
// (including the old championshipId-based one), never over typed ids.
function canAutoGenerate(range) {
  if (range.getCell(1, 1).getFormula().startsWith('=ARRAYFORMULA(')) {
    return true;
  }
  return range.getValues().every((row) => row[0] === '');
}

function applyRequiredUnique(sheet, tab, columnNumber) {
  const rows = sheet.getMaxRows() - 1;
  const range = sheet.getRange(2, columnNumber, rows, 1);
  const first = range.getCell(1, 1).getA1Notation();
  const column = first.replace(/[0-9]/g, '');
  const columnRange = '$' + column + '$2:$' + column;
  const rowRange = sheet.getRange(2, 1, 1, tab.columns.length);
  const rowFirst = rowRange.getCell(1, 1).getA1Notation();
  const rowLast = rowRange.getCell(1, rowRange.getNumColumns()).getA1Notation();
  const absoluteRow = rowFirst.replace(/^([A-Z]+)/, '$$$1') + ':' + rowLast.replace(/^([A-Z]+)/, '$$$1');

  const valid = '=AND(LEN(' + first + ')>0;COUNTIF(' + columnRange + ';' + first + ')=1)';
  const emptyWithData = '=AND(LEN(' + first + ')=0;SUMPRODUCT(LEN(' + absoluteRow + '))>0)';
  const duplicated = '=AND(LEN(' + first + ')>0;COUNTIF(' + columnRange + ';' + first + ')>1)';

  const auto = AUTO_ID_COLUMNS[tab.name];
  const isAutoColumn = auto && tab.columns.indexOf(auto.column) + 1 === columnNumber;
  if (isAutoColumn && canAutoGenerate(range)) {
    range.clearDataValidations();
    range.getCell(1, 1).setFormula(autoIdFormula(tab));
  } else {
    range.setDataValidation(SpreadsheetApp.newDataValidation()
      .requireFormulaSatisfied(valid)
      .setAllowInvalid(false)
      .setHelpText('Obligatorio y único: no puede estar vacío ni repetirse')
      .build());
  }
  const legacyEmptyWithData = '=AND(LEN(' + first + ')=0;COUNTA(';
  addRedRules(sheet, range, [emptyWithData, duplicated], [legacyEmptyWithData]);
}

// Replaces any earlier copy of our own rules (same formula, or starting with a legacy prefix)
// and keeps every other rule.
function addRedRules(sheet, range, formulas, legacyPrefixes) {
  const kept = sheet.getConditionalFormatRules().filter((rule) => {
    const condition = rule.getBooleanCondition();
    if (!condition || condition.getCriteriaType() !== SpreadsheetApp.BooleanCriteria.CUSTOM_FORMULA) {
      return true;
    }
    const existing = condition.getCriteriaValues()[0];
    const isOurs = formulas.some((formula) => sameFormula(formula, existing)) ||
      (legacyPrefixes || []).some((prefix) => normalizeFormula(existing).startsWith(normalizeFormula(prefix)));
    return !isOurs;
  });
  const added = formulas.map((formula) => SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(formula)
    .setBackground('#f4c7c3')
    .setRanges([range])
    .build());
  sheet.setConditionalFormatRules(kept.concat(added));
}

function buildRule(spreadsheet, tabName, column) {
  const builder = SpreadsheetApp.newDataValidation().setAllowInvalid(false);
  if (CHECKBOX_COLUMNS.includes(column)) {
    return builder.requireCheckbox().build();
  }
  if (LIST_VALUES[column]) {
    return builder.requireValueInList(LIST_VALUES[column], true).build();
  }
  const reference = REFERENCES[column];
  if (reference && reference[0] !== tabName) {
    const source = spreadsheet.getSheetByName(reference[0]);
    const sourceIndex = SCHEMA.find((tab) => tab.name === reference[0]).columns.indexOf(reference[1]);
    const sourceRange = source.getRange(2, sourceIndex + 1, source.getMaxRows() - 1, 1);
    return builder.requireValueInRange(sourceRange, true).build();
  }
  if (POSITIVE_INTEGER_COLUMNS.includes(column)) {
    return builder.requireNumberGreaterThanOrEqualTo(1).build();
  }
  if (column === 'points') {
    return builder.requireNumberGreaterThanOrEqualTo(0).build();
  }
  if (DATE_COLUMNS.includes(column)) {
    return builder.requireDate().build();
  }
  return null;
}

function removeDefaultSheet(spreadsheet) {
  const defaultSheet = spreadsheet.getSheetByName('Hoja 1') || spreadsheet.getSheetByName('Sheet1');
  if (defaultSheet && defaultSheet.getLastRow() === 0 && spreadsheet.getSheets().length > 1) {
    spreadsheet.deleteSheet(defaultSheet);
  }
}

// Simple trigger: toasts when the edited row has no id or a repeated one.
function onEdit(e) {
  if (!e || !e.range) {
    return;
  }
  const sheet = e.range.getSheet();
  const tabName = sheet.getName();
  const tab = SCHEMA.find((candidate) => candidate.name === tabName);
  if (!ID_COLUMNS[tabName]) {
    return;
  }
  const firstRow = Math.max(e.range.getRow(), 2);
  const lastRow = Math.min(e.range.getRow() + e.range.getNumRows() - 1, firstRow + MAX_EDITED_ROWS - 1);
  if (lastRow < firstRow) {
    return;
  }
  const rows = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, tab.columns.length).getValues();
  const idRows = Math.max(sheet.getLastRow() - 1, 1);
  const idColumns = ID_COLUMNS[tabName].map((column) => ({
    column,
    values: sheet.getRange(2, tab.columns.indexOf(column) + 1, idRows, 1).getValues().map((r) => r[0]),
  }));
  for (let offset = 0; offset < rows.length; offset++) {
    for (const { column, values } of idColumns) {
      const message = idProblem(tabName, column, firstRow + offset, values, rows[offset]);
      if (message) {
        SpreadsheetApp.getActiveSpreadsheet().toast(message, 'HEAT', 8);
        return;
      }
    }
  }
}

// Pure: idColumnValues start at row 2; rowValues is the whole edited row. Returns a message or null.
function idProblem(tabName, column, rowNumber, idColumnValues, rowValues) {
  const id = String(idColumnValues[rowNumber - 2] === undefined ? '' : idColumnValues[rowNumber - 2]);
  const where = 'en la fila ' + rowNumber + ' de ' + tabName;
  if (id === '') {
    if (!rowValues.some((value) => String(value) !== '')) {
      return null;
    }
    const auto = AUTO_ID_COLUMNS[tabName];
    const hint = auto && auto.column === column ? ': falta ' + auto.parts.join(' o ') : '';
    return 'Falta el id (' + column + ') ' + where + hint;
  }
  const repeated = idColumnValues.filter((value) => String(value) === id).length > 1;
  return repeated ? 'El id (' + column + ') "' + id + '" está repetido ' + where : null;
}
