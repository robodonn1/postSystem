const express = require('express');
const session = require('express-session');
const { getAllPost } = require('./controllers/postController');
const path = require('path');

const userRouter = require('./routes/user');
const postRouter = require('./routes/post');
const sequelize = require('./models');
const Users = require('./models/user');
const Posts = require('./models/posts');
const { requireAdmin, requireUser, requireAccount } = require('./controllers/userController');

const PORT = 3000;
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(express.static('views'));
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

Users.hasMany(Posts, {
    foreignKey: 'userId',
    as: 'post'
});

Posts.belongsTo(Users, {
    foreignKey: 'userId',
    as: 'user',
});

app.use('/api/user', userRouter);
app.use('/api/post', postRouter);

app.get('/', async (req, res) => {
    const postsJson = await getAllPost();

    let send = {};
    if (!postsJson.success) {
        send.status = 400;
        send.text = 'Постов пока нет'
    } else {
        send.posts = postsJson.data;
        send.status = 200;
    }

    res.render('lenta', { send });
})

app.get('/authorization', (req, res) => {

    res.render('auth');
})

app.get('/createPost', (req, res) => {
    res.render('createPost');
})

app.get('/createAccount', (req, res) => {
    res.render('reg')
})

app.get('/profile', requireAccount, (req, res) => {
    res.render('profile')
})

app.get('/adminPanel', requireAdmin, (req, res) => {
    res.render('adminPanel');
})

app.get('/userPanel', requireUser, (req, res) => {
    res.render('userPanel');
})

app.listen(PORT, async () => {
    try {
        await sequelize.sync({ force: false });
    } catch (e) {
        console.log(e.messege);
    }
    console.log('http://localhost:3000');
})