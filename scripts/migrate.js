
require("dotenv").config();

const migrator = require("../config/migrations");
const sequelize = require("../config/database");

async function runMigrations() {
  try {
    const migrations = await migrator.up();

    console.log("Migrations completed:");

    migrations.forEach((migration) => {
      console.log(`- ${migration.name}`);
    });
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

runMigrations();
