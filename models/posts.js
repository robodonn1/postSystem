const { DataTypes } = require("sequelize");
const sequelize = require(".");


const Posts = sequelize.define(
    'Post',
    {
        title: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Новый пост' },
        text: { type: DataTypes.STRING, allowNull: false, defaultValue: String(new Date().getDate()) },
        userId: { type: DataTypes.INTEGER, allowNull: false },
    }
)

module.exports = Posts;