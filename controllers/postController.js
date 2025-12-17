const Posts = require("../models/posts");
const Users = require("../models/user");

const getAllPost = async () => {
    const posts = await Posts.findAll({
        include: {
            model: Users,
            as: 'user',
        }
    });

    if (!posts || posts.length == 0) return { error: 'Не существует постов', success: false };

    return { data: posts, success: true };
}

class PostController {
    async createPost(req, res) {
        try {
            const user = req.session.user;
            const { title, text } = req.body;

            if (!user) {
                return res.status(400).json({ error: 'Сначала зарегистрируйтесь или войдите в аккаунт!' });
            }

            if (!title || !text) {
                return res.status(401).json({ error: 'Заполните все поля, чтобы запостить' });
            }

            const whoPosts = await Users.findOne({
                where: {
                    email: user.email,
                }
            });

            if (!whoPosts) {
                return res.status(400).json({ error: 'Пользователь не найден в базе данных' });
            }

            const newPost = await Posts.create({
                title: title,
                text: text,
                userId: whoPosts.id,
            });

            return res.json({
                id: newPost.id,
                title: newPost.title,
                text: newPost.text,
                poster: whoPosts.nickname,
                createdAt: newPost.createdAt,
            });
        } catch (e) {
            console.error('Ошибка в createPost:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    async deletePost(req, res) {
        try {
            const { postId, userId } = req.params;

            if (!userId || !postId) return res.status(404).json({ error: 'Такого поста не существует' });

            const existPost = await Posts.findOne({ where: { id: postId } });

            if (userId != existPost.id) return res.status(401).json({ error: 'Вы не можете удалить чужой пост' });

            await existPost.destroy();

            return;
        } catch (e) {
            return res.status(500).json({ error: e.message });
        }
    }

    async changePost(req, res) {
        try {

            const { postId, userId, title, text } = req.body;

            if (!postId || !userId) return res.status(404).json({ error: 'Такого поста не существует!' });

            const existPost = await Posts.findOne({ where: { id: postId } });

            if (existPost.userId != userId) return res.status(401).json({ error: 'Вы не можете редактировать чужой пост' });

            await existPost.update({
                title: title,
                text: text,
            });

            return res.json({
                title: title,
                text: text,
                userId: userId,
                postId: postId,
            })

        } catch (e) {
            return res.status(500).json({ error: e.message });
        }
    }
}

module.exports = { postController: new PostController(), getAllPost };