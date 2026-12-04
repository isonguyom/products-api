
const { Umzug, SequelizeStorage } = require("umzug");
const sequelize = require("./database");
const path = require("path");

const migrator = new Umzug({
  migrations: {
    glob: path
      .resolve(__dirname, "../migrations/*.js")
      .replace(/\\/g, "/"),
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

module.exports = migrator;
