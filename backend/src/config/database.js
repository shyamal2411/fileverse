import mysql from "mysql2";

const dbConnection = mysql.createConnection({
  uri: process.env.DB_URI,
});

export default dbConnection;
