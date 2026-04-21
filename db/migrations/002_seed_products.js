exports.shorthands = undefined;

exports.up = (pgm) => {
  const sqlString = (value) => `'${String(value).replace(/'/g, "''")}'`;

  const products = [
    {
      title: "Худи базовое",
      description: "Универсальное худи из хлопка.",
      type: "hoodie",
      season: "demi",
      style: "casual",
      color: "black",
      price: 3990,
      image_url:
        "https://images.unsplash.com/photo-1520975958225-35e4fd4e0e9a?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Пальто шерстяное",
      description: "Классическое пальто для холодного сезона.",
      type: "coat",
      season: "winter",
      style: "classic",
      color: "beige",
      price: 15990,
      image_url:
        "https://images.unsplash.com/photo-1520975916263-bd2db1781f02?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Футболка oversize",
      description: "Свободная посадка, плотный трикотаж.",
      type: "tshirt",
      season: "summer",
      style: "street",
      color: "white",
      price: 1990,
      image_url:
        "https://images.unsplash.com/photo-1520975687031-5d5c4fd0d0e9?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Платье миди",
      description: "Лаконичное платье для повседневных образов.",
      type: "dress",
      season: "summer",
      style: "minimal",
      color: "red",
      price: 6490,
      image_url:
        "https://images.unsplash.com/photo-1520975865474-37fdc5f7f1a4?auto=format&fit=crop&w=800&q=80"
    },
    {
      title: "Кроссовки беговые",
      description: "Лёгкие кроссовки для тренировок и города.",
      type: "sneakers",
      season: "all",
      style: "sport",
      color: "gray",
      price: 8990,
      image_url:
        "https://images.unsplash.com/photo-1528701800489-20be3c7b4a45?auto=format&fit=crop&w=800&q=80"
    }
  ];

  for (const p of products) {
    pgm.sql(
      `insert into products (title, description, type, season, style, color, price, image_url)
       values (${sqlString(p.title)}, ${sqlString(p.description)}, ${sqlString(p.type)}, ${sqlString(
        p.season
      )}, ${sqlString(p.style)}, ${sqlString(p.color)}, ${Number(p.price)}, ${sqlString(
        p.image_url
      )})`
    );
  }
};

exports.down = (pgm) => {
  pgm.sql("delete from products");
};

