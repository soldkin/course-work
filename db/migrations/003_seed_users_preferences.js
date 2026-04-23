exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    insert into users (email, password_hash, role)
    values
      (
        'user.demo@example.com',
        crypt('DemoUser123!', gen_salt('bf')),
        'user'
      ),
      (
        'admin@example.com',
        crypt('admin123', gen_salt('bf')),
        'admin'
      ),
      (
        'user.second@example.com',
        crypt('DemoUser456!', gen_salt('bf')),
        'user'
      )
    on conflict (email) do nothing;
  `);

  pgm.sql(`
    insert into user_preferences (
      user_id,
      preferred_types,
      preferred_seasons,
      preferred_styles,
      preferred_colors,
      price_min,
      price_max
    )
    values
      (
        (select id from users where email = 'user.demo@example.com'),
        array['hoodie', 'sneakers'],
        array['demi', 'all'],
        array['casual', 'street'],
        array['black', 'white', 'gray'],
        3000,
        10000
      ),
      (
        (select id from users where email = 'user.second@example.com'),
        array['coat', 'dress'],
        array['winter', 'summer'],
        array['classic', 'minimal'],
        array['beige', 'black', 'white'],
        6000,
        18000
      )
    on conflict (user_id) do update set
      preferred_types = excluded.preferred_types,
      preferred_seasons = excluded.preferred_seasons,
      preferred_styles = excluded.preferred_styles,
      preferred_colors = excluded.preferred_colors,
      price_min = excluded.price_min,
      price_max = excluded.price_max;
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    delete from user_preferences
    where user_id in (
      select id from users
      where email in (
        'user.demo@example.com',
        'admin.demo@example.com',
        'user.second@example.com'
      )
    );
  `);

  pgm.sql(`
    delete from users
    where email in (
      'user.demo@example.com',
      'admin.demo@example.com',
      'user.second@example.com'
    );
  `);
};
