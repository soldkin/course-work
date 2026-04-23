exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    with
    u as (
      select id from users where email = 'user.demo@example.com'
    ),
    p1 as (
      select id, price from products where title = 'Худи черное повседневное' order by created_at asc limit 1
    ),
    p2 as (
      select id, price from products where title = 'Кроссовки белые удобные' order by created_at asc limit 1
    ),
    p3 as (
      select id, price from products where title = 'Футболка серая простого кроя' order by created_at asc limit 1
    ),
    created_order as (
      insert into orders (user_id, status, total_price)
      select
        u.id,
        'NEW',
        (p1.price * 1) + (p2.price * 1) + (p3.price * 2)
      from u, p1, p2, p3
      returning id
    )
    insert into order_items (order_id, product_id, quantity, price_at_time)
    select created_order.id, p1.id, 1, p1.price
    from created_order, p1
    union all
    select created_order.id, p2.id, 1, p2.price
    from created_order, p2
    union all
    select created_order.id, p3.id, 2, p3.price
    from created_order, p3;
  `);

  pgm.sql(`
    with
    u as (
      select id from users where email = 'user.second@example.com'
    ),
    p1 as (
      select id, price from products where title = 'Пальто черное классическое' order by created_at asc limit 1
    ),
    p2 as (
      select id, price from products where title = 'Платье белое классическое' order by created_at asc limit 1
    ),
    created_order as (
      insert into orders (user_id, status, total_price)
      select
        u.id,
        'NEW',
        (p1.price * 1) + (p2.price * 1)
      from u, p1, p2
      returning id
    )
    insert into order_items (order_id, product_id, quantity, price_at_time)
    select created_order.id, p1.id, 1, p1.price
    from created_order, p1
    union all
    select created_order.id, p2.id, 1, p2.price
    from created_order, p2;
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    delete from orders
    where user_id in (
      select id from users
      where email in (
        'user.demo@example.com',
        'user.second@example.com'
      )
    )
    and status = 'NEW';
  `);
};
