const { body } = require('express-validator');

exports.create = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').isISO8601().toDate().withMessage('Valid date is required')
];

exports.update = [
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').optional().notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().toDate().withMessage('Valid date is required')
];
