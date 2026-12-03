const express = require("express");
const { Pool } = require("pg");
const cookieParser = require("cookie-parser");
const crypto = require("crypto");

const app = express();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.use(cookieParser());

// 初回起動時に訪問者テーブルを作成
async function setupDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS visitors (
      visitor_id TEXT PRIMARY KEY,
      visited_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// 初めてのブラウザだけを登録し、現在の人数を返す
app.get("/api/visit", async (req, res) => {
  try {
    let visitorId = req.cookies.visitor_id;

    if (!visitorId) {
      visitorId = crypto.randomUUID();

      res.cookie("visitor_id", visitorId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 365 * 24 * 60 * 60 * 1000
      });
    }

    await pool.query(
      `INSERT INTO visitors (visitor_id)
       VALUES ($1)
       ON CONFLICT (visitor_id) DO NOTHING`,
      [visitorId]
    );

    const result = await pool.query(
      "SELECT COUNT(*)::int AS count FROM visitors"
    );

    res.json({ count: result.rows[0].count });
  } catch (error) {
    console.error("訪問者数の取得に失敗しました:", error);
    res.status(500).json({ error: "訪問者数を取得できませんでした" });
  }
});

// publicフォルダ内のHTMLなどを公開
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

setupDatabase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("データベースの準備に失敗しました:", error);
    process.exit(1);
  });
