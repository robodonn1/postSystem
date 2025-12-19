const { DataTypes } = require("sequelize");
const sequelize = require(".");
const Posts = require("./posts");


const Users = sequelize.define(
    'User',
    {
        nickname: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Пользователь' },
        name: { type: DataTypes.STRING, allowNull: true },
        email: { type: DataTypes.STRING, allowNull: false },
        password: { type: DataTypes.STRING, allowNull: false },
        avatarUrl: { type: DataTypes.STRING, allowNull: false },
        role: { type: DataTypes.ENUM("администратор", "пользователь"), allowNull: false, defaultValue: "пользователь" }
    }
)

module.exports = Users;