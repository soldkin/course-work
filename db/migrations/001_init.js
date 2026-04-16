/**
 * @type {import("node-pg-migrate").MigrationBuilder}
 */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createExtension("pgcrypto", { ifNotExists: true });

  pgm.createTable("users", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    email: { type: "text", notNull: true, unique: true },
    password_hash: { type: "text", notNull: true },
    role: { type: "text", notNull: true, default: "user" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") }
  });

  pgm.createTable("user_preferences", {
    user_id: { type: "uuid", primaryKey: true, references: "users", onDelete: "cascade" },
    preferred_types: { type: "text[]", notNull: true, default: "{}" },
    preferred_seasons: { type: "text[]", notNull: true, default: "{}" },
    preferred_styles: { type: "text[]", notNull: true, default: "{}" },
    preferred_colors: { type: "text[]", notNull: true, default: "{}" },
    price_min: { type: "int" },
    price_max: { type: "int" }
  });

  pgm.createTable("products", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    title: { type: "text", notNull: true },
    description: { type: "text", notNull: true, default: "" },
    type: { type: "text", notNull: true },
    season: { type: "text", notNull: true },
    style: { type: "text", notNull: true },
    color: { type: "text", notNull: true },
    price: { type: "int", notNull: true },
    image_url: { type: "text" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") }
  });

  pgm.createIndex("products", ["type"]);
  pgm.createIndex("products", ["season"]);
  pgm.createIndex("products", ["style"]);
  pgm.createIndex("products", ["color"]);
  pgm.createIndex("products", ["price"]);

  pgm.createTable("orders", {
    id: { type: "uuid", primaryKey: true, default: pgm.func("gen_random_uuid()") },
    user_id: { type: "uuid", notNull: true, references: "users", onDelete: "restrict" },
    status: { type: "text", notNull: true, default: "NEW" },
    total_price: { type: "int", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") }
  });

  pgm.createIndex("orders", ["user_id"]);

  pgm.createTable("order_items", {
    order_id: { type: "uuid", notNull: true, references: "orders", onDelete: "cascade" },
    product_id: { type: "uuid", notNull: true, references: "products", onDelete: "restrict" },
    quantity: { type: "int", notNull: true },
    price_at_time: { type: "int", notNull: true }
  });

  pgm.addConstraint("order_items", "order_items_pk", {
    primaryKey: ["order_id", "product_id"]
  });
};

exports.down = (pgm) => {
  pgm.dropTable("order_items");
  pgm.dropTable("orders");
  pgm.dropTable("products");
  pgm.dropTable("user_preferences");
  pgm.dropTable("users");
};

