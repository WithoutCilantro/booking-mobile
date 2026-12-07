-- Booking 课程项目 SQLite 建表脚本
-- 贾皓尧 | 24001011116 | JHY | 2026-12-07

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


-- Booking 课程项目 SQLite 种子数据
-- 贾皓尧 | 24001011116 | JHY
BEGIN;
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('waitan-cloud','上海外滩云栖酒店','上海','黄浦区','豪华酒店',5,9.4,'卓越',1286,788,980,'images/hotel-waitan.svg','距外滩 180 米','酒店位于外滩历史风貌区，步行约 3 分钟即可抵达江畔。客房以克制的海派风格设计，高层房间可眺望黄浦江与陆家嘴天际线。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('waitan-cloud','images/hotel-waitan.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('waitan-cloud','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('waitan-cloud','images/gallery-lobby.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('waitan-cloud','images/gallery-pool.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('waitan-cloud','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('waitan-cloud','外滩江景');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('waitan-cloud','免费取消');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('waitan-cloud','含早餐');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','室内泳池');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','健身中心');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','景观餐厅');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','机场接送');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('waitan-cloud','家庭房');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('deluxe-river','waitan-cloud','豪华江景大床房','1 张大床','38 m²','含双早',788,3);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('family-suite','waitan-cloud','家庭景观套房','1 张大床 + 沙发床','56 m²','含三早',1128,2);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('executive','waitan-cloud','行政楼层江景房','1 张特大床','46 m²','含双早',1388,1);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('wutong-design','梧桐里设计酒店','上海','静安区','精品酒店',4,9.1,'好极了',864,544,680,'images/hotel-wutong.svg','距静安寺 900 米','藏在梧桐树影里的城市精品酒店，由老洋房改造而成。公共区域保留原有木梁与砖墙，客房加入简洁的现代家具与在地艺术装饰。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('wutong-design','images/hotel-wutong.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('wutong-design','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('wutong-design','images/gallery-lobby.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('wutong-design','images/gallery-breakfast.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('wutong-design','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('wutong-design','梧桐街区');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('wutong-design','设计感');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('wutong-design','地铁 5 分钟');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','咖啡厅');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','洗衣服务');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','行李寄存');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','自行车租赁');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('wutong-design','无烟客房');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('garden-queen','wutong-design','庭院大床房','1 张大床','30 m²','含双早',544,5);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('loft','wutong-design','复式设计套房','1 张特大床','48 m²','含双早',798,2);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('lujiazui-sky','陆家嘴云端精品酒店','上海','浦东新区','豪华酒店',5,9.2,'好极了',1532,694,860,'images/hotel-lujiazui.svg','距陆家嘴地铁站 320 米','位于陆家嘴核心商务区，高空泳池与景观酒吧是酒店最具辨识度的空间。客房采用大面积落地窗，将城市天际线引入室内。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('lujiazui-sky','images/hotel-lujiazui.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('lujiazui-sky','images/gallery-pool.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('lujiazui-sky','images/gallery-room.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('lujiazui-sky','images/gallery-lobby.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('lujiazui-sky','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('lujiazui-sky','高空泳池');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('lujiazui-sky','天际线景观');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('lujiazui-sky','行政酒廊');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','无边际泳池');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','24 小时健身中心');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','行政酒廊');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','景观酒吧');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('lujiazui-sky','代客泊车');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('sky-king','lujiazui-sky','云端天际线大床房','1 张特大床','42 m²','含双早',694,4);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('twin','lujiazui-sky','高空双床房','2 张单人床','40 m²','含双早',728,3);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('club','lujiazui-sky','行政酒廊套房','1 张特大床','62 m²','含双早',1288,1);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('zhujiajiao-courtyard','朱家角庭院度假酒店','上海','青浦区','度假酒店',4,8.9,'很棒',532,468,590,'images/hotel-zhujiajiao.svg','距朱家角古镇 260 米','酒店依水而建，以江南院落为灵感组织空间。清晨可在廊下喝茶，傍晚沿河道散步，适合周末短途度假与家庭出行。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('zhujiajiao-courtyard','images/hotel-zhujiajiao.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-breakfast.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-lobby.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('zhujiajiao-courtyard','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('zhujiajiao-courtyard','江南庭院');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('zhujiajiao-courtyard','水乡体验');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('zhujiajiao-courtyard','亲子友好');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','中式庭院');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','茶室');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','儿童活动区');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','免费停车');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('zhujiajiao-courtyard','接驳服务');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('courtyard','zhujiajiao-courtyard','庭院景观房','1 张大床','34 m²','含双早',468,6);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('family','zhujiajiao-courtyard','河景家庭房','1 张大床 + 1 张单人床','52 m²','含三早',698,2);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('hangzhou-lake','西湖听澜度假酒店','杭州','西湖区','度假酒店',5,9.3,'卓越',972,638,790,'images/hotel-hangzhou.svg','距西湖 420 米','酒店坐落在西湖西岸的安静街区，园林与湖景相互借景。客房使用温润木材与自然织物，营造舒缓的度假氛围。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('hangzhou-lake','images/hotel-hangzhou.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('hangzhou-lake','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('hangzhou-lake','images/gallery-breakfast.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('hangzhou-lake','images/gallery-lobby.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('hangzhou-lake','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('hangzhou-lake','西湖景观');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('hangzhou-lake','园林早餐');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('hangzhou-lake','免费停车');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','湖景露台');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','茶室');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','SPA');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','免费停车');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('hangzhou-lake','接驳服务');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('lake-view','hangzhou-lake','湖景大床房','1 张特大床','40 m²','含双早',638,3);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('garden-suite','hangzhou-lake','园林私享套房','1 张特大床','70 m²','含双早',1098,1);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('sanya-bay','三亚椰风海岸酒店','三亚','亚龙湾','海滨酒店',5,9,'好极了',2110,728,920,'images/hotel-sanya.svg','距亚龙湾沙滩 80 米','从酒店花园步行即可抵达沙滩，客房拥有开阔的海景阳台。户外泳池、儿童俱乐部与水上活动让家庭客人各得其乐。',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('sanya-bay','images/hotel-sanya.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('sanya-bay','images/gallery-pool.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('sanya-bay','images/gallery-room.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('sanya-bay','images/gallery-breakfast.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('sanya-bay','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('sanya-bay','私人海滩');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('sanya-bay','海景泳池');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('sanya-bay','亲子友好');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','私人海滩');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','户外泳池');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','儿童俱乐部');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','水上运动');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('sanya-bay','机场接送');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('ocean-room','sanya-bay','海景阳台房','1 张大床','45 m²','含双早',728,5);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('family-ocean','sanya-bay','亲子海景套房','1 张大床 + 2 张单人床','78 m²','含四早',1188,2);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('chengdu-teahouse','宽窄巷子里酒店','成都','青羊区','精品酒店',4,8.8,'很棒',743,398,520,'images/hotel-chengdu.svg','距宽窄巷子 350 米','以川西院落为原型打造的城市酒店，步行即可到达宽窄巷子。空间里保留了青砖、木门和竹影，适合放慢节奏感受成都。',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('chengdu-teahouse','images/hotel-chengdu.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('chengdu-teahouse','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('chengdu-teahouse','images/gallery-breakfast.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('chengdu-teahouse','images/gallery-lobby.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('chengdu-teahouse','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('chengdu-teahouse','宽窄巷子');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('chengdu-teahouse','川西院落');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('chengdu-teahouse','城市漫游');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','川西茶室');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','共享厨房');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','洗衣房');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','行李寄存');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('chengdu-teahouse','自行车租赁');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('tea-room','chengdu-teahouse','茶香庭院房','1 张大床','32 m²','含双早',398,4);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('bamboo','chengdu-teahouse','竹影双床房','2 张单人床','36 m²','含双早',448,3);
INSERT INTO hotels (id,name,city,district,type,stars,rating,rating_label,review_count,price,original_price,image,distance,description,featured) VALUES ('xian-wall','西安城墙悦居酒店','西安','碑林区','高档酒店',4,8.7,'很棒',618,356,460,'images/hotel-xian.svg','距永宁门 600 米','酒店靠近永宁门，屋顶露台可远眺城墙夜色。室内设计以暖灰与木色为主，兼顾商务出行的效率与旅行居住的舒适。',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('xian-wall','images/hotel-xian.svg',0);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('xian-wall','images/gallery-room.svg',1);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('xian-wall','images/gallery-lobby.svg',2);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('xian-wall','images/gallery-breakfast.svg',3);
INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES ('xian-wall','images/gallery-view.svg',4);
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('xian-wall','城墙夜景');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('xian-wall','地铁直达');
INSERT INTO hotel_tags (hotel_id,tag) VALUES ('xian-wall','免费取消');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','免费高速 Wi-Fi');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','屋顶露台');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','健身中心');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','自助洗衣');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','免费停车');
INSERT INTO hotel_amenities (hotel_id,amenity) VALUES ('xian-wall','行李寄存');
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('wall-view','xian-wall','城墙景观大床房','1 张大床','35 m²','含双早',356,6);
INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count) VALUES ('business','xian-wall','商务双床房','2 张单人床','38 m²','不含早',388,4);
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('shanghai','上海','江畔灯火与梧桐街区',1286,'images/hero-shanghai.svg','城市漫游');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('hangzhou','杭州','湖光山色，慢慢生活',842,'images/hotel-hangzhou.svg','湖景度假');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('sanya','三亚','住进海风与椰林之间',968,'images/hotel-sanya.svg','海滨度假');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('chengdu','成都','茶馆、巷子与烟火气',1104,'images/hotel-chengdu.svg','美食之旅');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('xian','西安','城墙内外，古今相遇',736,'images/hotel-xian.svg','历史文化');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('beijing','北京','胡同深处的城市故事',1620,'images/hotel-waitan.svg','城市经典');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('guangzhou','广州','早茶与珠江夜色',997,'images/hotel-lujiazui.svg','周末短途');
INSERT INTO destinations (id,name,subtitle,hotel_count,image,tag) VALUES ('xiamen','厦门','海风穿过老别墅',684,'images/hotel-zhujiajiao.svg','海岛慢游');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r1','waitan-cloud','林女士','林','杭州','情侣出游',9.6,'2026-09-18','位置太好了，窗外就是江景。前台还帮我们提前办理入住，惊喜的一晚。');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r2','wutong-design','陈先生','陈','广州','商务出行',9.3,'2026-09-12','房间设计很舒服，早餐选择也比预期多，步行去地铁站只要几分钟。');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r3','sanya-bay','周女士','周','成都','家庭旅行',9.5,'2026-08-29','带着孩子入住也很方便，工作人员准备了儿童用品，整体体验非常友好。');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r4','waitan-cloud','赵先生','赵','北京','独自旅行',9.4,'2026-08-16','房间安静，床品舒适，早晨在高层看江面慢慢亮起来，是很特别的体验。');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r5','hangzhou-lake','许女士','许','南京','朋友出游',9.2,'2026-07-30','园林里的早餐很用心，离西湖也近。工作人员推荐的散步路线很值得。');
INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content) VALUES ('r6','lujiazui-sky','王先生','王','深圳','商务出行',9.1,'2026-07-21','会议结束后去高空泳池游了一会儿，城市夜景很震撼，整体服务也很利落。');
INSERT INTO faqs (question,answer,category) VALUES ('预订后可以免费取消吗？','房源详情页会标注具体取消政策。带有“免费取消”标签的房型，可在入住前规定时间内免费取消，订单页会显示准确截止时间。','预订');
INSERT INTO faqs (question,answer,category) VALUES ('如何修改入住日期或住客信息？','打开“我的行程”，选择对应订单并进入订单详情。演示项目中可在后台管理页修改订单状态；真实业务通常需要在入住前联系酒店或客服。','预订');
INSERT INTO faqs (question,answer,category) VALUES ('网站支持哪些付款方式？','本项目为课程演示，不接入真实支付。结算页提供信用卡、支付宝和微信支付三种模拟选项，提交后不会产生任何扣款。','支付');
INSERT INTO faqs (question,answer,category) VALUES ('价格中是否包含税费？','结算页会单独展示房费、税费与服务费，并在右侧价格明细中汇总。不同房型的早餐与取消政策可能不同。','价格');
INSERT INTO faqs (question,answer,category) VALUES ('可以携带宠物入住吗？','是否允许宠物以酒店详情页的设施说明为准。预订前建议通过帮助中心或酒店联系方式再次确认。','入住');
INSERT INTO faqs (question,answer,category) VALUES ('如何查看我的订单？','登录后进入“我的行程”，可按即将入住、历史订单和已取消筛选。本地完成的演示订单会自动保存在浏览器中。','账户');
INSERT INTO faqs (question,answer,category) VALUES ('忘记密码怎么办？','账户中心的“登录与安全”页面提供密码找回入口。课程演示不会发送真实短信或邮件。','账户');
INSERT INTO faqs (question,answer,category) VALUES ('网站的数据来自哪里？','首页、搜索结果、酒店详情、订单和后台统计均来自项目 data 目录下的本地 JSON mock 数据，通过 fetch 接口读取。','技术');
INSERT INTO users (name,initials,email,phone,password_hash,role,created_at) VALUES ('贾皓尧','JHY','jhy24001011116@student.example.com','13800138116','49cf09f88f0990523e8d2a350fcf47b1:ffd08e6d01c4c61a902300816018f221aaeb3bd4e05c98788572022940bc6ea1205180afd3aef7a2a4c39c3c15882213e4bf48d62e9f0288d14f4be7e66006b5','admin','2026-12-07T05:51:55.878Z');
INSERT INTO orders (id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at) VALUES ('BK20261018001',(SELECT id FROM users WHERE email='jhy24001011116@student.example.com'),'waitan-cloud','deluxe-river','2026-10-24','2026-10-26',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,1576,189,79,1786,'upcoming','2026-10-18T12:00:00.000Z');
INSERT INTO orders (id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at) VALUES ('BK20261012008',(SELECT id FROM users WHERE email='jhy24001011116@student.example.com'),'hangzhou-lake','lake-view','2026-11-06','2026-11-08',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,1276,153,64,1426,'upcoming','2026-10-12T12:00:00.000Z');
INSERT INTO orders (id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at) VALUES ('BK20260928016',(SELECT id FROM users WHERE email='jhy24001011116@student.example.com'),'sanya-bay','family-ocean','2026-10-02','2026-10-05',3,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',3,3564,428,178,3204,'completed','2026-09-28T12:00:00.000Z');
INSERT INTO orders (id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at) VALUES ('BK20260915003',(SELECT id FROM users WHERE email='jhy24001011116@student.example.com'),'chengdu-teahouse','tea-room','2026-09-20','2026-09-22',1,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,796,96,40,856,'completed','2026-09-15T12:00:00.000Z');
INSERT INTO orders (id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at) VALUES ('BK20260822009',(SELECT id FROM users WHERE email='jhy24001011116@student.example.com'),'xian-wall','wall-view','2026-08-28','2026-08-30',2,'贾皓尧','jhy24001011116@student.example.com','13800138116','16:00–18:00','',2,712,85,36,772,'cancelled','2026-08-22T12:00:00.000Z');
COMMIT;

