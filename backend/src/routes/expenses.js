const router = require('express').Router();
const c = require('../controllers/expenseController');

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', c.create);
router.post('/import', c.importMany);
router.put('/:id', c.update);
router.delete('/:id', c.remove);

module.exports = router;
