exports.shorthands = undefined;

exports.up = (pgm) => {
  const sqlString = (value) => `'${String(value).replace(/'/g, "''")}'`;

  const products = [
    { title: "Худи черное повседневное", description: "Комфортное худи на каждый день.", type: "hoodie", season: "demi", style: "casual", color: "black", price: 4200 },
    { title: "Худи белое свободного кроя", description: "Удобная модель для прогулок.", type: "hoodie", season: "demi", style: "street", color: "white", price: 4500 },
    { title: "Худи серое лаконичное", description: "Простой дизайн и мягкая ткань.", type: "hoodie", season: "demi", style: "minimal", color: "gray", price: 4100 },
    { title: "Худи красное спортивное", description: "Подходит для активного отдыха.", type: "hoodie", season: "all", style: "sport", color: "red", price: 4700 },
    { title: "Худи бежевое базовое", description: "Универсальный вариант.", type: "hoodie", season: "demi", style: "casual", color: "beige", price: 4300 },

    { title: "Пальто серое классического кроя", description: "Идеально для холодной погоды.", type: "coat", season: "winter", style: "classic", color: "gray", price: 16000 },
    { title: "Пальто бежевое удлиненное", description: "Элегантный вариант для зимы.", type: "coat", season: "winter", style: "classic", color: "beige", price: 17000 },
    { title: "Пальто черное прямого силуэта", description: "Современный внешний вид.", type: "coat", season: "winter", style: "minimal", color: "black", price: 15500 },
    { title: "Пальто белое повседневное", description: "Подходит для городских прогулок.", type: "coat", season: "winter", style: "street", color: "white", price: 16500 },
    { title: "Пальто красное утепленное", description: "Яркий и практичный вариант.", type: "coat", season: "winter", style: "casual", color: "red", price: 16200 },

    { title: "Футболка белая свободная", description: "Лёгкая и удобная.", type: "tshirt", season: "summer", style: "street", color: "white", price: 2000 },
    { title: "Футболка черная повседневная", description: "Классический вариант.", type: "tshirt", season: "summer", style: "casual", color: "black", price: 1900 },
    { title: "Футболка серая простого кроя", description: "Минималистичный стиль.", type: "tshirt", season: "summer", style: "minimal", color: "gray", price: 2100 },
    { title: "Футболка красная для спорта", description: "Подходит для тренировок.", type: "tshirt", season: "summer", style: "sport", color: "red", price: 2200 },
    { title: "Футболка бежевая универсальная", description: "Удобна в повседневной носке.", type: "tshirt", season: "summer", style: "casual", color: "beige", price: 1950 },

    { title: "Платье белое лёгкое", description: "Идеально для лета.", type: "dress", season: "summer", style: "minimal", color: "white", price: 6500 },
    { title: "Платье красное повседневное", description: "Удобно и красиво.", type: "dress", season: "summer", style: "casual", color: "red", price: 6800 },
    { title: "Платье серое строгого кроя", description: "Подходит для работы.", type: "dress", season: "summer", style: "classic", color: "gray", price: 7000 },
    { title: "Платье черное лаконичное", description: "Минимализм в деталях.", type: "dress", season: "summer", style: "minimal", color: "black", price: 7200 },
    { title: "Платье бежевое для прогулок", description: "Комфортный вариант.", type: "dress", season: "summer", style: "street", color: "beige", price: 6600 },

    { title: "Кроссовки белые удобные", description: "Для повседневной носки.", type: "sneakers", season: "all", style: "sport", color: "white", price: 9000 },
    { title: "Кроссовки черные для бега", description: "Подходят для тренировок.", type: "sneakers", season: "all", style: "sport", color: "black", price: 9200 },
    { title: "Кроссовки серые повседневные", description: "Комфорт каждый день.", type: "sneakers", season: "all", style: "casual", color: "gray", price: 8800 },
    { title: "Кроссовки красные яркие", description: "Выделяются в образе.", type: "sneakers", season: "all", style: "street", color: "red", price: 9400 },
    { title: "Кроссовки бежевые лёгкие", description: "Удобные и практичные.", type: "sneakers", season: "all", style: "minimal", color: "beige", price: 9100 },

    { title: "Худи черное удобное", description: "Практичный вариант.", type: "hoodie", season: "demi", style: "street", color: "black", price: 4600 },
    { title: "Худи белое повседневное", description: "Комфорт каждый день.", type: "hoodie", season: "demi", style: "casual", color: "white", price: 4300 },
    { title: "Худи серое спортивное", description: "Для активного отдыха.", type: "hoodie", season: "all", style: "sport", color: "gray", price: 4800 },
    { title: "Худи красное лаконичное", description: "Простой стиль.", type: "hoodie", season: "demi", style: "minimal", color: "red", price: 4400 },
    { title: "Худи бежевое свободное", description: "Удобный крой.", type: "hoodie", season: "demi", style: "street", color: "beige", price: 4500 },

    { title: "Пальто серое прямого силуэта", description: "Современный дизайн.", type: "coat", season: "winter", style: "minimal", color: "gray", price: 15800 },
    { title: "Пальто черное классическое", description: "Строгий стиль.", type: "coat", season: "winter", style: "classic", color: "black", price: 17500 },
    { title: "Пальто белое повседневное", description: "Лёгкий образ.", type: "coat", season: "winter", style: "casual", color: "white", price: 16000 },
    { title: "Пальто красное яркое", description: "Выразительный внешний вид.", type: "coat", season: "winter", style: "street", color: "red", price: 16800 },
    { title: "Пальто бежевое лаконичное", description: "Простой стиль.", type: "coat", season: "winter", style: "minimal", color: "beige", price: 16200 },

    { title: "Футболка белая простая", description: "Минимализм.", type: "tshirt", season: "summer", style: "minimal", color: "white", price: 2100 },
    { title: "Футболка черная свободная", description: "Комфортная посадка.", type: "tshirt", season: "summer", style: "street", color: "black", price: 2200 },
    { title: "Футболка серая удобная", description: "Для ежедневной носки.", type: "tshirt", season: "summer", style: "casual", color: "gray", price: 2000 },
    { title: "Футболка красная спортивная", description: "Для активного образа жизни.", type: "tshirt", season: "summer", style: "sport", color: "red", price: 2300 },
    { title: "Футболка бежевая лаконичная", description: "Простой дизайн.", type: "tshirt", season: "summer", style: "minimal", color: "beige", price: 2050 },

    { title: "Платье белое классическое", description: "Элегантный вариант.", type: "dress", season: "summer", style: "classic", color: "white", price: 7100 },
    { title: "Платье черное повседневное", description: "Универсально.", type: "dress", season: "summer", style: "casual", color: "black", price: 6900 },
    { title: "Платье серое простое", description: "Лаконичный стиль.", type: "dress", season: "summer", style: "minimal", color: "gray", price: 6700 },
    { title: "Платье красное яркое", description: "Выразительный образ.", type: "dress", season: "summer", style: "street", color: "red", price: 7300 },
    { title: "Платье бежевое строгого кроя", description: "Классика.", type: "dress", season: "summer", style: "classic", color: "beige", price: 7200 },

    { title: "Кроссовки серые для спорта", description: "Для тренировок.", type: "sneakers", season: "all", style: "sport", color: "gray", price: 9500 },
    { title: "Кроссовки белые повседневные", description: "Удобные.", type: "sneakers", season: "all", style: "casual", color: "white", price: 8800 },
    { title: "Кроссовки черные лаконичные", description: "Минимализм.", type: "sneakers", season: "all", style: "minimal", color: "black", price: 9100 },
    { title: "Кроссовки красные спортивные", description: "Активный стиль.", type: "sneakers", season: "all", style: "sport", color: "red", price: 9600 },
    { title: "Кроссовки бежевые удобные", description: "Комфорт.", type: "sneakers", season: "all", style: "casual", color: "beige", price: 8900 }
  ];

  for (const p of products) {
    pgm.sql(
      `insert into products (title, description, type, season, style, color, price, image_url)
       values (${sqlString(p.title)}, ${sqlString(p.description)}, ${sqlString(p.type)}, ${sqlString(p.season)}, ${sqlString(p.style)}, ${sqlString(p.color)}, ${Number(p.price)}, ${p.image_url ? sqlString(p.image_url) : 'NULL'})`
    );
  }
};

exports.down = (pgm) => {
  pgm.sql("delete from products");
};