const router = require('express').Router();
const c = require('../controllers/authController');

router.post('/signup', c.signup);
router.post('/login', c.login);
router.post('/refresh', c.refresh);

module.exports = router;
