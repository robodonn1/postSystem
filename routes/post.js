const express = require('express');
const { requireAccount } = require('../controllers/userController');
const { postController } = require('../controllers/postController');
const router = express.Router();

router.use(requireAccount);

router.post('/create', postController.createPost);
router.post('/change', postController.changePost);
router.post('/delete', postController.deletePost);

module.exports = router;