const express = require('express');
const { userController, requireAccount } = require('../controllers/userController');
const router = express.Router();

const multer = require('multer');

const storageConfid = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "userAvatars");
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storageConfid,
    limits: { fileSize: 10 * 1024 * 1024 }
});

router.use(express.json({ limit: '10mb' }));
router.use(express.urlencoded({ extended: true, limit: '10mb' }));
router.use('/userAvatars', express.static('userAvatars'));

router.post('/registration', userController.createAccount);
router.post('/authorization', userController.login);
router.post('/logout', requireAccount, userController.logout);
router.post('/deleteAccount', requireAccount, userController.deleteAccount);
router.post('/changeProfile', requireAccount, upload.single('filedata'), userController.changeUser);
router.get('/getUser', requireAccount, userController.getUser);

module.exports = router;