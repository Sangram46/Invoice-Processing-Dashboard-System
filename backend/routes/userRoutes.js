const express = require('express');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const { getUsers, updateUserRole, deleteUser } = require('../controllers/userController');

const router = express.Router();

router.use(auth, roleAuth('admin'));

router.get('/', getUsers);
router.patch('/:id/role', updateUserRole);
router.delete('/:id', deleteUser);

module.exports = router;
