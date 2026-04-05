const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const { register, login } = require('../validators/authValidator');

router.post('/register', register, authCtrl.register);
router.post('/login', login, authCtrl.login);

module.exports = router;
