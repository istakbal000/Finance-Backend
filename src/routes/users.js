const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/userController');
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const { update } = require('../validators/userValidator');

router.use(auth, permit('admin'));

router.get('/', userCtrl.list);
router.get('/:id', userCtrl.get);
router.patch('/:id', update, userCtrl.update);
router.delete('/:id', userCtrl.remove);

module.exports = router;
