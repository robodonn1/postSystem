const Users = require("../models/user");
const fs = require('fs');
const path = require('path');

const requireAccount = async (req, res, next) => {
    if (!req.session.user) {
        return res.status(400).json({ error: 'Войдите в аккаунт' });
    }
    next();
}

const requireAdmin = async (req, res, next) => {
    if (req.session.user.role != "администратор") {
        return res.status(401).json({ error: 'Нет доступа' });
    }
    next();
}

const requireUser = async (req, res, next) => {
    if (req.session.user.role != "пользователь") {
        return res.status(401).json({ error: 'Нет доступа' });
    }
    next();
}

class UserController {
    async createAccount(req, res) {
        try {
            const { nickname, email, name, password } = req.body;
            let send = {};

            if (!nickname || !email || !name || !password) {
                return res.status(400).json({ error: 'Заполните все поля' });
            }

            const existUser = await Users.findOne({ where: { email } });

            if (existUser) {
                return res.status(401).json({ error: 'Пользователь уже существует' });
            }

            const newUser = await Users.create({
                name: name,
                nickname: nickname,
                email: email,
                password: password,
                avatarUrl: 'api/user/userAvatars/guest.png',
            });

            req.session.user = {
                nickname: nickname,
                email: email,
            }

            return res.json({
                success: true,
                user: {
                    name: name,
                    nickname: nickname,
                    email: email,
                    avatarUrl: 'api/user/userAvatars/guest.png',
                }
            });
        } catch (e) {
            console.error('Ошибка в createAccount:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            const existUser = await Users.findOne({
                where: { email }
            })

            if (!existUser) {
                return res.status(400).json({ error: 'Пользователя не существует' });
            }

            if (existUser.password != password) {
                return res.status(400).json({ error: 'Вы не правильно ввели пароль' });
            }

            req.session.user = {
                nickname: existUser.nickname,
                email: existUser.email,
            }

            return res.json({
                success: true,
                user: {
                    nickname: existUser.nickname,
                    email: existUser.email,
                    name: existUser.name,
                    avatarUrl: existUser.avatarUrl,
                }
            });
        } catch (e) {
            console.error('Ошибка в login:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async logout(req, res) {
        try {
            const user = req.session.user;

            if (!user) {
                return res.status(401).json({ error: 'Войдите в аккаунт' });
            }

            req.session.destroy((err) => {
                if (err) {
                    console.error('Ошибка при уничтожении сессии:', err);
                    return res.status(500).json({ error: 'Ошибка при выходе из аккаунта' });
                }

                return res.json({ success: true, message: 'Вы вышли из аккаунта' });
            });
        } catch (e) {
            console.error('Ошибка в logout:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async deleteAccount(req, res) {
        try {
            const email = req.session.user.email;

            const existUser = await Users.findOne({
                where: { email }
            });

            if (!existUser) {
                return res.status(404).json({ error: 'Пользователя не существует' });
            }

            await existUser.destroy();

            req.session.destroy((err) => {
                if (err) {
                    console.error('Ошибка при уничтожении сессии:', err);
                    return res.status(500).json({ error: 'Ошибка при удалении аккаунта' });
                }
                return res.json({ success: true, message: 'Аккаунт удален' });
            });
        } catch (e) {
            console.error('Ошибка в deleteAccount:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async changeUser(req, res) {
        try {
            const { email, password, name, nickname } = req.body;
            const avatarImg = req.file;

            // ИСПРАВЬТЕ: добавьте return и res.status
            if (!req.session.user) {
                return res.status(401).json({ error: 'Войдите в аккаунт' });
            }

            const existUser = await Users.findOne({
                where: { email: req.session.user.email }
            });

            if (!existUser) {
                return res.status(404).json({ error: "Пользователя не существует" });
            }

            const updateData = {
                email: email || existUser.email,
                password: password || existUser.password,
                name: name || existUser.name,
                nickname: nickname || existUser.nickname,
            };

            if (avatarImg) {
                updateData.avatarUrl = `api/user/userAvatars/${avatarImg.filename}`;
            }

            await existUser.update(updateData);

            // Обновите сессию, если изменились данные
            req.session.user = {
                nickname: updateData.nickname,
                email: updateData.email,
            };

            return res.json({
                success: true,
                user: {
                    email: existUser.email,
                    name: existUser.name,
                    nickname: existUser.nickname,
                    avatarUrl: existUser.avatarUrl,
                }
            });

        } catch (e) {
            console.error('Ошибка в changeUser:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async getUser(req, res) {
        try {
            const curUser = req.session.user;

            if (!curUser) {
                return res.status(401).json({ error: 'Войдите в аккаунт' });
            }

            const userFromDb = await Users.findOne({
                where: { email: curUser.email }
            });

            if (!userFromDb) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }

            let avatarUrl = null;
            if (userFromDb.avatarUrl && userFromDb.avatarUrl !== 'guest') {
                avatarUrl = `http://localhost:3000/${userFromDb.avatarUrl}`;
            }

            return res.json({
                success: true,
                user: {
                    nickname: userFromDb.nickname,
                    email: userFromDb.email,
                    name: userFromDb.name,
                    avatarUrl: avatarUrl,
                }
            });
        } catch (e) {
            console.error('Ошибка в getUser:', e);
            res.status(500).json({ error: e.message });
        }
    }
}

module.exports = { userController: new UserController(), requireAccount, requireAdmin, requireUser };