# MySQL 数据库执行记录

姓名：【jiahaoyao】 | 学号：【24001011116】

> 本文件由 `backend/schema.sql` 和本次数据迁移 SQL 生成，可按顺序执行以重建数据库。

## 建表 SQL

```sql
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
```

## 测试数据 SQL

```sql
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (1,'贾皓尧','JHY','jhy24001011116@student.example.com','13800138116','392f7e5c6b9eccaf13acfbf0f2a27df4:74032ee065196564125582e8c2e6757f491378093fa7823e40809ce27d63e1a69d4ffa4e3ad01fed7f909831ca480c1c7d7d561b3a946d951f369c597b6c40a7','admin','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (2,'王雨桐','WYT','wangyutong@example.com','13800138002','297462ee9bed3d281b393a4baa764261:4d7f560e37a25f1ad7fc09b507bc171fcfdef17ee4be767e7051321b850ed82a68f3e71ca379b2c0a311a77881d70e1671b156ae192a0d8256ca57962fb1a56a','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (3,'陈晨','CC','chenchen@example.com','13800138003','134a26278ebaed007629bb1a8a8a713f:9b90148dc4753a71ad74854ccd3085d1320366d0b36721ab2b22a356fcb91940ab7eae26305ab9db3c8f4af159f51521c1b4b04531fc573f29091b53192a2584','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (4,'李思远','LSY','lisiyuan@example.com','13800138004','c7b88b1c24af901e68ed1ad7fe37fabc:8179e10f24ae980b08d52c525e53c45531d77af51ecdc70603b4efc23b5d103c05ecbc4ef3bec28728285f01e2186f07171971f2db8dabe347ccc53ff523f761','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (5,'赵欣然','ZXR','zhaoxinran@example.com','13800138005','cadaa14d3625ea92852ff68b0c311c44:e226fc36b6c7e4831d4c7c22d9fdaa60669e04e48874d19689cfe7bab97071a7c0d8db05929b338b3783c2fca05b8d34a323616b016fb6dec80e2696fc2a9ceb','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (6,'周子墨','ZZM','zhouzimo@example.com','13800138006','009b658a9527490882bd13cfe40c452c:0e1386a68e14ec6108a735731e472d82d5511bf8fcc4d5260ae3c4087e423709e56b5ea9b85481397234f5cffe99a4e899812068ff4f26c02c71c9b0863fe2db','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (7,'孙晓晴','SXQ','sunxiaoqing@example.com','13800138007','191961dc507c58fc1ec1f14959d1775f:684629c11d668d2c67a150e1e4fd2f7d11ed001349d955dc572ebd0b9f57f5958ea629ed43628445c58f8224a59d5a4f106fc88a1eff3824d9394c2941912f75','user','2026-12-10 09:00:00');
INSERT INTO jhy_users (jhy_user_id,jhy_name,jhy_initials,jhy_email,jhy_phone,jhy_password_hash,jhy_role,jhy_created_at) VALUES (8,'林嘉禾','LJH','linjiahe@example.com','13800138008','d854dc3100090ecec16f7bdc67d93874:94f5d45e5162faafdc08fa6fe7dde923635af6c16f6c0de4eb736782f1bc9db8e9d587d4b88d7c56a36cd1a7c8213099f5659be70786c45f2644d2a33ad996f5','user','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('5d872bc26dcf10094343b1630a08655815b85842cde13755b2a61db1f6757bb8',1,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('f5b7b4f67028a12691cad89fd8ddf54420c1e258bd89c53dd632a5a6df9e6c2f',2,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('03e9ebbf96b892fd3f2471717c94e27697207cc8f4aaf984b4ab5f07e808cfb3',3,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('79e51dd916d4954b23fdc175b5a241f37f28c5dd0c6f008c23eb39930309b8d9',4,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('e99d1b628aa1a56984208f3dc5b69e48761bd4ee953f71364b113be94c5fa392',5,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('ac65f344770958fd8b6d60a4f0e3b33bc52bbdecfad70a3d3ad0db71e036e1ed',6,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('a5fda25166a7badbba32a6c9f3f0a9b809d4704b6a86f69bbef837e0ac4fe78a',7,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_sessions (jhy_token_hash,jhy_user_id,jhy_expires_at,jhy_created_at) VALUES ('5d5dc116533ffbb1576d2172f9316c912266b92364a30bcb3965216b854acbc7',8,'2027-12-10 23:59:59','2026-12-10 09:00:00');
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('chengdu-teahouse','宽窄巷子里酒店','成都','青羊区','精品酒店',4,8.8,'很棒',743,398,520,'images/hotel-chengdu.svg','距宽窄巷子 350 米','以川西院落为原型打造的城市酒店，步行即可到达宽窄巷子。空间里保留了青砖、木门和竹影，适合放慢节奏感受成都。',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('chengdu-teahouse','images/hotel-chengdu.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('chengdu-teahouse','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('chengdu-teahouse','images/gallery-breakfast.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('chengdu-teahouse','images/gallery-lobby.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('chengdu-teahouse','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('chengdu-teahouse','城市漫游');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('chengdu-teahouse','宽窄巷子');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('chengdu-teahouse','川西院落');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','共享厨房');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','川西茶室');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','洗衣房');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','自行车租赁');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('chengdu-teahouse','行李寄存');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('tea-room','chengdu-teahouse','茶香庭院房','1 张大床','32 m²','含双早',398,4);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('bamboo','chengdu-teahouse','竹影双床房','2 张单人床','36 m²','含双早',448,3);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('hangzhou-lake','西湖听澜度假酒店','杭州','西湖区','度假酒店',5,9.3,'卓越',972,638,790,'images/hotel-hangzhou.svg','距西湖 420 米','酒店坐落在西湖西岸的安静街区，园林与湖景相互借景。客房使用温润木材与自然织物，营造舒缓的度假氛围。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('hangzhou-lake','images/hotel-hangzhou.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('hangzhou-lake','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('hangzhou-lake','images/gallery-breakfast.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('hangzhou-lake','images/gallery-lobby.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('hangzhou-lake','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('hangzhou-lake','免费停车');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('hangzhou-lake','园林早餐');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('hangzhou-lake','西湖景观');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','SPA');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','免费停车');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','接驳服务');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','湖景露台');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('hangzhou-lake','茶室');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('lake-view','hangzhou-lake','湖景大床房','1 张特大床','40 m²','含双早',638,3);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('garden-suite','hangzhou-lake','园林私享套房','1 张特大床','70 m²','含双早',1098,1);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('lujiazui-sky','陆家嘴云端精品酒店','上海','浦东新区','豪华酒店',5,9.2,'好极了',1532,694,860,'images/hotel-lujiazui.svg','距陆家嘴地铁站 320 米','位于陆家嘴核心商务区，高空泳池与景观酒吧是酒店最具辨识度的空间。客房采用大面积落地窗，将城市天际线引入室内。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('lujiazui-sky','images/hotel-lujiazui.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('lujiazui-sky','images/gallery-pool.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('lujiazui-sky','images/gallery-room.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('lujiazui-sky','images/gallery-lobby.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('lujiazui-sky','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('lujiazui-sky','天际线景观');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('lujiazui-sky','行政酒廊');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('lujiazui-sky','高空泳池');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','24 小时健身中心');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','代客泊车');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','无边际泳池');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','景观酒吧');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('lujiazui-sky','行政酒廊');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('sky-king','lujiazui-sky','云端天际线大床房','1 张特大床','42 m²','含双早',694,4);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('twin','lujiazui-sky','高空双床房','2 张单人床','40 m²','含双早',728,3);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('club','lujiazui-sky','行政酒廊套房','1 张特大床','62 m²','含双早',1288,1);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('sanya-bay','三亚椰风海岸酒店','三亚','亚龙湾','海滨酒店',5,9,'好极了',2110,728,920,'images/hotel-sanya.svg','距亚龙湾沙滩 80 米','从酒店花园步行即可抵达沙滩，客房拥有开阔的海景阳台。户外泳池、儿童俱乐部与水上活动让家庭客人各得其乐。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('sanya-bay','images/hotel-sanya.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('sanya-bay','images/gallery-pool.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('sanya-bay','images/gallery-room.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('sanya-bay','images/gallery-breakfast.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('sanya-bay','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('sanya-bay','亲子友好');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('sanya-bay','海景泳池');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('sanya-bay','私人海滩');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','儿童俱乐部');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','户外泳池');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','机场接送');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','水上运动');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('sanya-bay','私人海滩');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('ocean-room','sanya-bay','海景阳台房','1 张大床','45 m²','含双早',728,5);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('family-ocean','sanya-bay','亲子海景套房','1 张大床 + 2 张单人床','78 m²','含四早',1188,2);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('waitan-cloud','上海外滩云栖酒店','上海','黄浦区','豪华酒店',5,9.4,'卓越',1286,788,980,'images/hotel-waitan.svg','距外滩 180 米','酒店位于外滩历史风貌区，步行约 3 分钟即可抵达江畔。客房以克制的海派风格设计，高层房间可眺望黄浦江与陆家嘴天际线。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('waitan-cloud','images/hotel-waitan.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('waitan-cloud','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('waitan-cloud','images/gallery-lobby.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('waitan-cloud','images/gallery-pool.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('waitan-cloud','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('waitan-cloud','免费取消');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('waitan-cloud','含早餐');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('waitan-cloud','外滩江景');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','健身中心');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','室内泳池');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','家庭房');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','景观餐厅');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('waitan-cloud','机场接送');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('deluxe-river','waitan-cloud','豪华江景大床房','1 张大床','38 m²','含双早',788,3);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('family-suite','waitan-cloud','家庭景观套房','1 张大床 + 沙发床','56 m²','含三早',1128,2);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('executive','waitan-cloud','行政楼层江景房','1 张特大床','46 m²','含双早',1388,1);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('wutong-design','梧桐里设计酒店','上海','静安区','精品酒店',4,9.1,'好极了',864,544,680,'images/hotel-wutong.svg','距静安寺 900 米','藏在梧桐树影里的城市精品酒店，由老洋房改造而成。公共区域保留原有木梁与砖墙，客房加入简洁的现代家具与在地艺术装饰。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('wutong-design','images/hotel-wutong.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('wutong-design','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('wutong-design','images/gallery-lobby.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('wutong-design','images/gallery-breakfast.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('wutong-design','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('wutong-design','地铁 5 分钟');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('wutong-design','梧桐街区');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('wutong-design','设计感');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','咖啡厅');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','无烟客房');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','洗衣服务');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','自行车租赁');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('wutong-design','行李寄存');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('garden-queen','wutong-design','庭院大床房','1 张大床','30 m²','含双早',544,5);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('loft','wutong-design','复式设计套房','1 张特大床','48 m²','含双早',798,2);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('xian-wall','西安城墙悦居酒店','西安','碑林区','高档酒店',4,8.7,'很棒',618,356,460,'images/hotel-xian.svg','距永宁门 600 米','酒店靠近永宁门，屋顶露台可远眺城墙夜色。室内设计以暖灰与木色为主，兼顾商务出行的效率与旅行居住的舒适。',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('xian-wall','images/hotel-xian.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('xian-wall','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('xian-wall','images/gallery-lobby.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('xian-wall','images/gallery-breakfast.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('xian-wall','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('xian-wall','免费取消');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('xian-wall','地铁直达');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('xian-wall','城墙夜景');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','健身中心');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','免费停车');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','屋顶露台');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','自助洗衣');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('xian-wall','行李寄存');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('wall-view','xian-wall','城墙景观大床房','1 张大床','35 m²','含双早',356,6);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('business','xian-wall','商务双床房','2 张单人床','38 m²','不含早',388,4);
INSERT INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('zhujiajiao-courtyard','朱家角庭院度假酒店','上海','青浦区','度假酒店',4,8.9,'很棒',532,468,590,'images/hotel-zhujiajiao.svg','距朱家角古镇 260 米','酒店依水而建，以江南院落为灵感组织空间。清晨可在廊下喝茶，傍晚沿河道散步，适合周末短途度假与家庭出行。',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('zhujiajiao-courtyard','images/hotel-zhujiajiao.svg',0);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-room.svg',1);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-breakfast.svg',2);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-lobby.svg',3);
INSERT INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-view.svg',4);
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('zhujiajiao-courtyard','亲子友好');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('zhujiajiao-courtyard','水乡体验');
INSERT INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('zhujiajiao-courtyard','江南庭院');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','中式庭院');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','儿童活动区');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','免费停车');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','免费高速 Wi-Fi');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','接驳服务');
INSERT INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('zhujiajiao-courtyard','茶室');
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('courtyard','zhujiajiao-courtyard','庭院景观房','1 张大床','34 m²','含双早',468,6);
INSERT INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('family','zhujiajiao-courtyard','河景家庭房','1 张大床 + 1 张单人床','52 m²','含三早',698,2);
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('shanghai','上海','江畔灯火与梧桐街区',1286,'images/hero-shanghai.svg','城市漫游');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('hangzhou','杭州','湖光山色，慢慢生活',842,'images/hotel-hangzhou.svg','湖景度假');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('sanya','三亚','住进海风与椰林之间',968,'images/hotel-sanya.svg','海滨度假');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('chengdu','成都','茶馆、巷子与烟火气',1104,'images/hotel-chengdu.svg','美食之旅');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('xian','西安','城墙内外，古今相遇',736,'images/hotel-xian.svg','历史文化');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('beijing','北京','胡同深处的城市故事',1620,'images/hotel-waitan.svg','城市经典');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('guangzhou','广州','早茶与珠江夜色',997,'images/hotel-lujiazui.svg','周末短途');
INSERT INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('xiamen','厦门','海风穿过老别墅',684,'images/hotel-zhujiajiao.svg','海岛慢游');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r1','waitan-cloud',1,'林女士','林','杭州','情侣出游',9.6,'2026-09-18','位置太好了，窗外就是江景。前台还帮我们提前办理入住，惊喜的一晚。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r2','wutong-design',2,'陈先生','陈','广州','商务出行',9.3,'2026-09-12','房间设计很舒服，早餐选择也比预期多，步行去地铁站只要几分钟。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r3','sanya-bay',3,'周女士','周','成都','家庭旅行',9.5,'2026-08-29','带着孩子入住也很方便，工作人员准备了儿童用品，整体体验非常友好。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r4','waitan-cloud',4,'赵先生','赵','北京','独自旅行',9.4,'2026-08-16','房间安静，床品舒适，早晨在高层看江面慢慢亮起来，是很特别的体验。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r5','hangzhou-lake',5,'许女士','许','南京','朋友出游',9.2,'2026-07-30','园林里的早餐很用心，离西湖也近。工作人员推荐的散步路线很值得。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('r6','lujiazui-sky',6,'王先生','王','深圳','商务出行',9.1,'2026-07-21','会议结束后去高空泳池游了一会儿，城市夜景很震撼，整体服务也很利落。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('review-extra-1','wutong-design',7,'孙晓晴','孙','上海','朋友出游',9,'2026-12-01','公共空间很有设计感，服务耐心，步行去周边街区很方便。');
INSERT INTO jhy_reviews (jhy_review_id,jhy_hotel_id,jhy_user_id,jhy_name,jhy_initial,jhy_location,jhy_trip_type,jhy_score,jhy_review_date,jhy_content) VALUES ('review-extra-2','zhujiajiao-courtyard',8,'林嘉禾','林','苏州','家庭旅行',8.9,'2026-12-03','庭院安静，早餐适合家庭入住，孩子也很喜欢水乡散步。');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('预订后可以免费取消吗？','房源详情页会标注具体取消政策。带有“免费取消”标签的房型，可在入住前规定时间内免费取消，订单页会显示准确截止时间。','预订');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('如何修改入住日期或住客信息？','打开“我的行程”，选择对应订单并进入订单详情。演示项目中可在后台管理页修改订单状态；真实业务通常需要在入住前联系酒店或客服。','预订');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('网站支持哪些付款方式？','本项目为课程演示，不接入真实支付。结算页提供信用卡、支付宝和微信支付三种模拟选项，提交后不会产生任何扣款。','支付');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('价格中是否包含税费？','结算页会单独展示房费、税费与服务费，并在右侧价格明细中汇总。不同房型的早餐与取消政策可能不同。','价格');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('可以携带宠物入住吗？','是否允许宠物以酒店详情页的设施说明为准。预订前建议通过帮助中心或酒店联系方式再次确认。','入住');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('如何查看我的订单？','登录后进入“我的行程”，可按即将入住、历史订单和已取消筛选。本地完成的演示订单会自动保存在浏览器中。','账户');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('忘记密码怎么办？','账户中心的“登录与安全”页面提供密码找回入口。课程演示不会发送真实短信或邮件。','账户');
INSERT INTO jhy_faqs (jhy_question,jhy_answer,jhy_category) VALUES ('网站的数据来自哪里？','首页、搜索结果、酒店详情、订单和后台统计均来自项目 data 目录下的本地 JSON mock 数据，通过 fetch 接口读取。','技术');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (1,'waitan-cloud','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (2,'wutong-design','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (3,'lujiazui-sky','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (4,'sanya-bay','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (5,'hangzhou-lake','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (6,'chengdu-teahouse','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (7,'xian-wall','2026-12-10 10:00:00');
INSERT INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (8,'zhujiajiao-courtyard','2026-12-10 10:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BK20260822009',1,'xian-wall','wall-view','2026-08-28','2026-08-30',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,712,85,36,772,'cancelled','2026-08-22 12:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BK20260915003',1,'chengdu-teahouse','tea-room','2026-09-20','2026-09-22',1,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,796,96,40,856,'completed','2026-09-15 12:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BK20260928016',1,'sanya-bay','family-ocean','2026-10-02','2026-10-05',3,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',3,3564,428,178,3204,'completed','2026-09-28 12:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BK20261012008',1,'hangzhou-lake','lake-view','2026-11-06','2026-11-08',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,1276,153,64,1426,'upcoming','2026-10-12 12:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BK20261018001',1,'waitan-cloud','deluxe-river','2026-10-24','2026-10-26',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,1576,189,79,1786,'upcoming','2026-10-18 12:00:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BKJHY20261210001',2,'wutong-design','garden-queen','2026-12-20','2026-12-22',2,'王雨桐','wangyutong@example.com','13800138002','16:00–18:00','',2,1088,131,54,1165,'upcoming','2026-12-10 10:30:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BKJHY20261210002',3,'lujiazui-sky','sky-king','2026-12-24','2026-12-26',1,'陈晨','chenchen@example.com','13800138003','16:00–18:00','',2,1388,167,69,1486,'upcoming','2026-12-10 10:30:00');
INSERT INTO jhy_orders (jhy_order_id,jhy_user_id,jhy_hotel_id,jhy_room_id,jhy_checkin,jhy_checkout,jhy_guests,jhy_guest_name,jhy_email,jhy_phone,jhy_arrival_time,jhy_special_request,jhy_nights,jhy_subtotal,jhy_fees,jhy_discount,jhy_total,jhy_status,jhy_created_at) VALUES ('BKJHY20261210003',4,'hangzhou-lake','lake-view','2026-11-15','2026-11-17',2,'李思远','lisiyuan@example.com','13800138004','16:00–18:00','',2,1276,153,64,1365,'completed','2026-12-10 10:30:00');
```

## 2026-12-17 高还原移动端页面演示数据

```sql
INSERT IGNORE INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('seoul','首尔','宫殿街巷与城市夜色',1420,'images/jhy_home_seoul.jpg','城市灵感');
INSERT IGNORE INTO jhy_destinations (jhy_destination_id,jhy_name,jhy_subtitle,jhy_hotel_count,jhy_image,jhy_tag) VALUES ('tokyo','东京','城市公园与霓虹街区',1890,'images/jhy_home_tokyo.jpg','城市漫游');
INSERT IGNORE INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('seoul-kstay','K-Stay Guesthouse Dongdaemun','首尔','东大门','旅馆',2,8.1,'非常好',869,374,462,'images/jhy_seoul_kstay.jpg','距东大门市场 500 米','位于首尔东大门生活街区，步行可到地铁站与东大门市场，适合希望轻松探索城市地标的旅客。',1);
INSERT IGNORE INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('dalian-holiday','大连海尊智选假日酒店','大连','中山区','高档酒店',4,9.0,'好极了',30,374,462,'images/jhy_home_dalian.jpg','距中山广场 600 米','酒店靠近中山广场与商业街区，客房明亮舒适，提供适合周末短途和家庭出行的住宿体验。',0);
INSERT IGNORE INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('dalian-mandarin','曼欣酒店大连星海广场店','大连','沙河口区','豪华酒店',5,9.0,'好极了',5,704,780,'images/jhy_home_dalian2.jpg','距星海广场 900 米','酒店毗邻星海广场和滨海步道，拥有宽敞客房与城市景观，适合品质度假和商务停留。',0);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('seoul-kstay','images/jhy_seoul_kstay.jpg',0);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('seoul-kstay','images/gallery-room.svg',1);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('seoul-kstay','images/gallery-breakfast.svg',2);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-holiday','images/jhy_home_dalian.jpg',0);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-holiday','images/gallery-room.svg',1);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-holiday','images/gallery-breakfast.svg',2);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-mandarin','images/jhy_home_dalian2.jpg',0);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-mandarin','images/gallery-view.svg',1);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('dalian-mandarin','images/gallery-lobby.svg',2);
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('seoul-kstay','东大门');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('seoul-kstay','地铁便捷');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('seoul-kstay','城市探索');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-holiday','星海广场');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-holiday','周末短途');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-holiday','含早餐');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-mandarin','海景城市');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-mandarin','豪华住宿');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('dalian-mandarin','免费取消');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('seoul-kstay','免费高速 Wi-Fi');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('seoul-kstay','行李寄存');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('seoul-kstay','公共厨房');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('seoul-kstay','自助洗衣');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-holiday','免费高速 Wi-Fi');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-holiday','早餐餐厅');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-holiday','健身中心');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-holiday','行李寄存');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-mandarin','城市景观');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-mandarin','室内泳池');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-mandarin','健身中心');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('dalian-mandarin','免费停车');
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('kstay-double','seoul-kstay','标准双人间','1 张双人床','20 m²','不含早',374,6);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('kstay-twin','seoul-kstay','双床间','2 张单人床','22 m²','含简早',429,4);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('dalian-king','dalian-holiday','海湾大床房','1 张特大床','32 m²','含双早',374,5);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('dalian-family','dalian-holiday','家庭双床房','2 张单人床','36 m²','含双早',448,3);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('mandarin-king','dalian-mandarin','星海豪华大床房','1 张特大床','42 m²','含双早',704,4);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('mandarin-suite','dalian-mandarin','城市景观套房','1 张特大床 + 沙发床','66 m²','含双早',998,2);
INSERT IGNORE INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (1,'seoul-kstay','2026-12-17 09:00:00');
INSERT IGNORE INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (1,'dalian-holiday','2026-12-17 09:05:00');
INSERT IGNORE INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (1,'chengdu-teahouse','2026-12-17 09:10:00');
INSERT IGNORE INTO jhy_favorites (jhy_user_id,jhy_hotel_id,jhy_created_at) VALUES (1,'wutong-design','2026-12-17 09:15:00');
```

## 2026-12-26 亚朵酒店详情页测试数据

```sql
INSERT IGNORE INTO jhy_hotels (jhy_hotel_id,jhy_name,jhy_city,jhy_district,jhy_type,jhy_stars,jhy_rating,jhy_rating_label,jhy_review_count,jhy_price,jhy_original_price,jhy_image,jhy_distance,jhy_description,jhy_featured) VALUES ('atour-hongqiao','上海虹桥水城路亚朵酒店','上海','长宁区','高档酒店',4,8.9,'很棒',105,419,465,'images/jhy_atour_exterior.jpg','上海, 长宁区, 水城路555号 · 位置不错!','酒店位于上海虹桥商务区，邻近水城路地铁站，以亚朵人文阅读与属地摄影为特色，提供舒适客房、早餐、健身与停车服务。',1);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('atour-hongqiao','images/jhy_atour_exterior.jpg',0);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('atour-hongqiao','images/jhy_atour_entrance.jpg',1);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('atour-hongqiao','images/jhy_atour_lobby.jpg',2);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('atour-hongqiao','images/jhy_atour_lounge.jpg',3);
INSERT IGNORE INTO jhy_hotel_gallery (jhy_hotel_id,jhy_image,jhy_sort_order) VALUES ('atour-hongqiao','images/jhy_atour_room.jpg',4);
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('atour-hongqiao','免费取消');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('atour-hongqiao','无需预付');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('atour-hongqiao','含早餐');
INSERT IGNORE INTO jhy_hotel_tags (jhy_hotel_id,jhy_tag) VALUES ('atour-hongqiao','近地铁');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','停车场');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','早餐');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','厨房');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','洗衣服务');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','健身中心');
INSERT IGNORE INTO jhy_hotel_amenities (jhy_hotel_id,jhy_amenity) VALUES ('atour-hongqiao','免费高速 Wi-Fi');
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('atour-king','atour-hongqiao','深睡大床房','1 张特大床','35 m²','含双早',419,5);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('atour-twin','atour-hongqiao','高级双床房','2 张单人床','37 m²','含双早',459,3);
INSERT IGNORE INTO jhy_rooms (jhy_room_id,jhy_hotel_id,jhy_name,jhy_beds,jhy_size,jhy_breakfast,jhy_price,jhy_left_count) VALUES ('atour-suite','atour-hongqiao','行政套房','1 张特大床','55 m²','含双早',699,2);
```
