// SQLite 数据层 | 贾皓尧 | 24001011116 | JHY | 2026-12-07
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const databasePath = process.env.DATABASE_PATH || resolve(projectRoot, 'data', 'booking.sqlite');

mkdirSync(dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS hotels (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    district TEXT NOT NULL,
    type TEXT NOT NULL,
    stars INTEGER NOT NULL,
    rating REAL NOT NULL,
    rating_label TEXT NOT NULL,
    review_count INTEGER NOT NULL DEFAULT 0,
    price INTEGER NOT NULL,
    original_price INTEGER NOT NULL,
    image TEXT NOT NULL,
    distance TEXT NOT NULL,
    description TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS hotel_gallery (
    hotel_id TEXT NOT NULL,
    image TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    PRIMARY KEY (hotel_id, sort_order),
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS hotel_tags (
    hotel_id TEXT NOT NULL,
    tag TEXT NOT NULL,
    PRIMARY KEY (hotel_id, tag),
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS hotel_amenities (
    hotel_id TEXT NOT NULL,
    amenity TEXT NOT NULL,
    PRIMARY KEY (hotel_id, amenity),
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    hotel_id TEXT NOT NULL,
    name TEXT NOT NULL,
    beds TEXT NOT NULL,
    size TEXT NOT NULL,
    breakfast TEXT NOT NULL,
    price INTEGER NOT NULL,
    left_count INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    hotel_count INTEGER NOT NULL,
    image TEXT NOT NULL,
    tag TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    hotel_id TEXT NOT NULL,
    name TEXT NOT NULL,
    initial TEXT NOT NULL,
    location TEXT NOT NULL,
    trip_type TEXT NOT NULL,
    score REAL NOT NULL,
    review_date TEXT NOT NULL,
    content TEXT NOT NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    initials TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS favorites (
    user_id INTEGER NOT NULL,
    hotel_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, hotel_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    hotel_id TEXT NOT NULL,
    room_id TEXT NOT NULL,
    checkin TEXT NOT NULL,
    checkout TEXT NOT NULL,
    guests INTEGER NOT NULL,
    guest_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    arrival_time TEXT NOT NULL,
    special_request TEXT NOT NULL DEFAULT '',
    nights INTEGER NOT NULL,
    subtotal INTEGER NOT NULL,
    fees INTEGER NOT NULL,
    discount INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('upcoming', 'completed', 'cancelled')),
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
  );

  CREATE INDEX IF NOT EXISTS idx_hotels_city ON hotels(city);
  CREATE INDEX IF NOT EXISTS idx_rooms_hotel ON rooms(hotel_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_hotel ON reviews(hotel_id);
  CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
`);

const userColumns = db.prepare('PRAGMA table_info(users)').all().map((column) => column.name);
if (!userColumns.includes('role')) {
  db.exec(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))`);
}

db.prepare(`
  UPDATE users SET role = 'admin' WHERE email = 'jhy24001011116@student.example.com'
`).run();

export { databasePath };
