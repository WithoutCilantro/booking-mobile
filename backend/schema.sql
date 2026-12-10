-- 姓名：【jiahaoyao】 | 学号：【24001011116】 |
-- 时间：2026-12-10 | 大模型：【GPT-5】

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS jhy_users (
  jhy_user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  jhy_name VARCHAR(40) NOT NULL,
  jhy_initials VARCHAR(10) NOT NULL,
  jhy_email VARCHAR(120) NOT NULL,
  jhy_phone VARCHAR(20) NOT NULL,
  jhy_password_hash VARCHAR(200) NOT NULL,
  jhy_role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  jhy_created_at DATETIME NOT NULL,
  PRIMARY KEY (jhy_user_id),
  UNIQUE KEY jhy_users_email_unique (jhy_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_sessions (
  jhy_token_hash CHAR(64) NOT NULL,
  jhy_user_id INT UNSIGNED NOT NULL,
  jhy_expires_at DATETIME NOT NULL,
  jhy_created_at DATETIME NOT NULL,
  PRIMARY KEY (jhy_token_hash),
  KEY jhy_sessions_user_index (jhy_user_id),
  CONSTRAINT jhy_sessions_user_fk FOREIGN KEY (jhy_user_id)
    REFERENCES jhy_users (jhy_user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_hotels (
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_name VARCHAR(100) NOT NULL,
  jhy_city VARCHAR(40) NOT NULL,
  jhy_district VARCHAR(60) NOT NULL,
  jhy_type VARCHAR(40) NOT NULL,
  jhy_stars TINYINT UNSIGNED NOT NULL,
  jhy_rating DECIMAL(3,1) NOT NULL,
  jhy_rating_label VARCHAR(30) NOT NULL,
  jhy_review_count INT UNSIGNED NOT NULL DEFAULT 0,
  jhy_price INT UNSIGNED NOT NULL,
  jhy_original_price INT UNSIGNED NOT NULL,
  jhy_image VARCHAR(180) NOT NULL,
  jhy_distance VARCHAR(100) NOT NULL,
  jhy_description TEXT NOT NULL,
  jhy_featured TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (jhy_hotel_id),
  KEY jhy_hotels_city_index (jhy_city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_hotel_gallery (
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_image VARCHAR(180) NOT NULL,
  jhy_sort_order INT UNSIGNED NOT NULL,
  PRIMARY KEY (jhy_hotel_id, jhy_sort_order),
  CONSTRAINT jhy_gallery_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_hotel_tags (
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_tag VARCHAR(60) NOT NULL,
  PRIMARY KEY (jhy_hotel_id, jhy_tag),
  CONSTRAINT jhy_tags_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_hotel_amenities (
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_amenity VARCHAR(80) NOT NULL,
  PRIMARY KEY (jhy_hotel_id, jhy_amenity),
  CONSTRAINT jhy_amenities_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_rooms (
  jhy_room_id VARCHAR(70) NOT NULL,
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_name VARCHAR(100) NOT NULL,
  jhy_beds VARCHAR(100) NOT NULL,
  jhy_size VARCHAR(30) NOT NULL,
  jhy_breakfast VARCHAR(40) NOT NULL,
  jhy_price INT UNSIGNED NOT NULL,
  jhy_left_count INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (jhy_room_id),
  KEY jhy_rooms_hotel_index (jhy_hotel_id),
  CONSTRAINT jhy_rooms_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_destinations (
  jhy_destination_id VARCHAR(40) NOT NULL,
  jhy_name VARCHAR(40) NOT NULL,
  jhy_subtitle VARCHAR(120) NOT NULL,
  jhy_hotel_count INT UNSIGNED NOT NULL,
  jhy_image VARCHAR(180) NOT NULL,
  jhy_tag VARCHAR(40) NOT NULL,
  PRIMARY KEY (jhy_destination_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_reviews (
  jhy_review_id VARCHAR(70) NOT NULL,
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_user_id INT UNSIGNED NULL,
  jhy_name VARCHAR(40) NOT NULL,
  jhy_initial VARCHAR(10) NOT NULL,
  jhy_location VARCHAR(60) NOT NULL,
  jhy_trip_type VARCHAR(40) NOT NULL,
  jhy_score DECIMAL(3,1) NOT NULL,
  jhy_review_date DATE NOT NULL,
  jhy_content TEXT NOT NULL,
  PRIMARY KEY (jhy_review_id),
  KEY jhy_reviews_hotel_index (jhy_hotel_id),
  CONSTRAINT jhy_reviews_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE,
  CONSTRAINT jhy_reviews_user_fk FOREIGN KEY (jhy_user_id)
    REFERENCES jhy_users (jhy_user_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_faqs (
  jhy_faq_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  jhy_question VARCHAR(180) NOT NULL,
  jhy_answer TEXT NOT NULL,
  jhy_category VARCHAR(40) NOT NULL,
  PRIMARY KEY (jhy_faq_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_favorites (
  jhy_user_id INT UNSIGNED NOT NULL,
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_created_at DATETIME NOT NULL,
  PRIMARY KEY (jhy_user_id, jhy_hotel_id),
  CONSTRAINT jhy_favorites_user_fk FOREIGN KEY (jhy_user_id)
    REFERENCES jhy_users (jhy_user_id) ON DELETE CASCADE,
  CONSTRAINT jhy_favorites_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jhy_orders (
  jhy_order_id VARCHAR(40) NOT NULL,
  jhy_user_id INT UNSIGNED NOT NULL,
  jhy_hotel_id VARCHAR(60) NOT NULL,
  jhy_room_id VARCHAR(70) NOT NULL,
  jhy_checkin DATE NOT NULL,
  jhy_checkout DATE NOT NULL,
  jhy_guests TINYINT UNSIGNED NOT NULL,
  jhy_guest_name VARCHAR(40) NOT NULL,
  jhy_email VARCHAR(120) NOT NULL,
  jhy_phone VARCHAR(20) NOT NULL,
  jhy_arrival_time VARCHAR(30) NOT NULL,
  jhy_special_request VARCHAR(500) NOT NULL DEFAULT '',
  jhy_nights TINYINT UNSIGNED NOT NULL,
  jhy_subtotal INT UNSIGNED NOT NULL,
  jhy_fees INT UNSIGNED NOT NULL,
  jhy_discount INT UNSIGNED NOT NULL,
  jhy_total INT UNSIGNED NOT NULL,
  jhy_status ENUM('upcoming', 'completed', 'cancelled') NOT NULL,
  jhy_created_at DATETIME NOT NULL,
  PRIMARY KEY (jhy_order_id),
  KEY jhy_orders_user_index (jhy_user_id, jhy_created_at),
  CONSTRAINT jhy_orders_user_fk FOREIGN KEY (jhy_user_id)
    REFERENCES jhy_users (jhy_user_id) ON DELETE CASCADE,
  CONSTRAINT jhy_orders_hotel_fk FOREIGN KEY (jhy_hotel_id)
    REFERENCES jhy_hotels (jhy_hotel_id),
  CONSTRAINT jhy_orders_room_fk FOREIGN KEY (jhy_room_id)
    REFERENCES jhy_rooms (jhy_room_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
