const express = require('express');
const { createAccount, getMyAccounts, getAccountById, deposit, withdraw, transfer } = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/',           getMyAccounts);
router.post('/',          createAccount);
router.get('/:id',        getAccountById);
router.post('/:id/deposit',  deposit);
router.post('/:id/withdraw', withdraw);
router.post('/transfer',     transfer);

module.exports = router;
