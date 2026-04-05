const express = require('express');
const router = express.Router();
const recordCtrl = require('../controllers/recordController');
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const { create, update } = require('../validators/recordValidator');

// public to authenticated roles
router.get('/', auth, permit('viewer', 'analyst', 'admin'), recordCtrl.list);
router.get('/:id', auth, permit('viewer', 'analyst', 'admin'), recordCtrl.get);

// admin only
router.post('/', auth, permit('admin'), create, recordCtrl.create);
router.put('/:id', auth, permit('admin'), update, recordCtrl.update);
router.delete('/:id', auth, permit('admin'), recordCtrl.remove);

module.exports = router;
