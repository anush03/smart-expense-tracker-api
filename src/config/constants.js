const CATEGORIES = [
  'Food',
  'Transportation',
  'Utilities',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education',
  'Other',
];

const EXPENSE_CATEGORIES = Object.freeze(CATEGORIES);

const API_PREFIX = '/api/v1';

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

module.exports = {
  EXPENSE_CATEGORIES,
  API_PREFIX,
  HTTP_STATUS,
};
