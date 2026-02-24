import { neon } from "@neondatabase/serverless";

import "dotenv/config";

const { DATABASE_URL } = process.env;

// Only initialize SQL if DATABASE_URL is provided
export const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

if (!DATABASE_URL) {
  console.warn("⚠️  DATABASE_URL is not defined - SQL features will be disabled");
}

const initDB = async () => {
  try {
    
    // Create cutoffs table for college cutoff data
    await sql`CREATE TABLE IF NOT EXISTS cutoffs(
      id SERIAL PRIMARY KEY,
      college_name VARCHAR(255) NOT NULL,
      choice_code VARCHAR(32) NOT NULL,
      course_name VARCHAR(255) NOT NULL,
      quota VARCHAR(8) NOT NULL,
      category VARCHAR(32) NOT NULL,
      rank INTEGER NOT NULL,
      percentage DECIMAL(5,2) NOT NULL
    )`;

    console.log("Database is initialized");
  } catch (err) {
    console.log("Error : ", err);
    process.exit(1); // status code 1 means failure , 0 is for success
  }
};

export default initDB;