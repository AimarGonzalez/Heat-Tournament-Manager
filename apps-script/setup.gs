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
    name: 'ChampionshipDates',
    columns: ['dateId', 'championshipId', 'date', 'startTime', 'endTime', 'locationId', 'circuit'],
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

// Columns that must be filled in and never repeated within their tab.
const REQUIRED_UNIQUE_COLUMNS = { ChampionshipDates: ['dateId'] };

const POSITIVE_INTEGER_COLUMNS = ['raceNumber', 'tableNumber', 'position', 'raceCount', 'tableCount'];
const DATE_COLUMNS = ['date', 'createdAt', 'registeredAt', 'paidAt', 'startedAt', 'closedAt',
  'updatedAt', 'validatedAt', 'timestamp'];
const TIME_COLUMNS = ['startTime', 'endTime'];

function setupSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  SCHEMA.forEach((tab) => createTab(spreadsheet, tab));
  SCHEMA.forEach((tab) => applyValidation(spreadsheet, tab));
  removeDefaultSheet(spreadsheet);
  SpreadsheetApp.getUi().alert('Pestañas creadas o actualizadas: ' + SCHEMA.length);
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
      timeRange.setNumberFormat('@');
      timeRange.setDataValidation(SpreadsheetApp.newDataValidation()
        .requireFormulaSatisfied('=ISNUMBER(TIMEVALUE(' + timeRange.getCell(1, 1).getA1Notation() +
          '))*(LEN(' + timeRange.getCell(1, 1).getA1Notation() + ')=5)')
        .setAllowInvalid(false)
        .setHelpText('Hora en formato HH:mm, por ejemplo 17:30')
        .build());
      return;
    }
    if ((REQUIRED_UNIQUE_COLUMNS[tab.name] || []).includes(column)) {
      applyRequiredUnique(sheet, index + 1);
      return;
    }
    const rule = buildRule(spreadsheet, tab.name, column);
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

function applyRequiredUnique(sheet, columnNumber) {
  const rows = sheet.getMaxRows() - 1;
  const range = sheet.getRange(2, columnNumber, rows, 1);
  const first = range.getCell(1, 1).getA1Notation();
  const column = first.replace(/[0-9]/g, '');
  const columnRange = '$' + column + '$2:$' + column;
  const rowRange = sheet.getRange(2, 1, 1, sheet.getLastColumn() || 1);
  const rowFirst = rowRange.getCell(1, 1).getA1Notation();
  const rowLast = rowRange.getCell(1, rowRange.getNumColumns()).getA1Notation();
  const absoluteRow = rowFirst.replace(/^([A-Z]+)/, '$$$1') + ':' + rowLast.replace(/^([A-Z]+)/, '$$$1');

  const valid = '=AND(LEN(' + first + ')>0;COUNTIF(' + columnRange + ';' + first + ')=1)';
  const emptyWithData = '=AND(LEN(' + first + ')=0;COUNTA(' + absoluteRow + ')>0)';
  const duplicated = '=AND(LEN(' + first + ')>0;COUNTIF(' + columnRange + ';' + first + ')>1)';

  range.setDataValidation(SpreadsheetApp.newDataValidation()
    .requireFormulaSatisfied(valid)
    .setAllowInvalid(false)
    .setHelpText('Obligatorio y único. Formato sugerido: championshipId-fecha, por ejemplo 2027-01-2027-02-01')
    .build());
  addRedRules(sheet, range, [emptyWithData, duplicated]);
}

// Replaces any earlier copy of our own rules (same formula) and keeps every other rule.
function addRedRules(sheet, range, formulas) {
  const kept = sheet.getConditionalFormatRules().filter((rule) => {
    const condition = rule.getBooleanCondition();
    if (!condition || condition.getCriteriaType() !== SpreadsheetApp.BooleanCriteria.CUSTOM_FORMULA) {
      return true;
    }
    return !formulas.includes(condition.getCriteriaValues()[0]);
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
