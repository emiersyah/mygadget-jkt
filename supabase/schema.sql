create extension if not exists "uuid-ossp";

create table if not exists users_internal (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  username text unique not null,
  password text not null,
  role text not null check (role in ('Admin','Karyawan')),
  status text not null default 'Aktif' check (status in ('Aktif','Non-aktif')),
  created_at timestamptz default now(),
  last_login timestamptz
);

insert into users_internal (name, username, password, role, status)
values
('Admin mygadget', 'admin', 'admin123', 'Admin', 'Aktif'),
('Karyawan mygadget', 'karyawan', 'karyawan123', 'Karyawan', 'Aktif')
on conflict (username) do nothing;

create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  whatsapp text not null,
  sources text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists units (
  id uuid primary key default uuid_generate_v4(),
  kode_unit text unique,
  seri text not null,
  varian text,
  storage text,
  warna text,
  imei text,
  sumber_unit text check (sumber_unit in ('Supplier','Seller')),
  harga_beli numeric default 0,
  lokasi_lat numeric,
  lokasi_lng numeric,
  catatan text,
  foto_url text,
  status_internal text default 'Menunggu Pengecekan',
  detail_status text default 'Belum Lengkap',
  input_by uuid references users_internal(id),
  created_at timestamptz default now()
);

create table if not exists unit_details (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid references units(id) on delete cascade,
  body_housing text,
  ring_kamera text,
  layar text,
  lcd_shadow text,
  zoom_kamera text,
  face_id text,
  jamur_kamera text,
  nfc text,
  speaker_atas text,
  speaker_bawah text,
  m360 text,
  komponen_baterai text,
  battery_health_status text,
  battery_health_percent text,
  tools_3u text,
  tools_i4 text,
  minus_kendala text,
  kelengkapan text,
  catatan_detail text,
  foto_urls text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists available_units (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid references units(id) on delete cascade,
  foto_cover_url text,
  foto_deskripsi_urls text[] default '{}',
  harga_jual numeric not null,
  deskripsi text,
  status text not null default 'Tersedia' check (status in ('Tersedia','Booked','Sembunyi')),
  published_at timestamptz default now()
);

create table if not exists sold_units (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid references units(id) on delete cascade,
  harga_jual_final numeric not null,
  catatan_penjualan text,
  bukti_url text,
  sold_at timestamptz default now()
);

create table if not exists pre_orders (
  id uuid primary key default uuid_generate_v4(),
  kode_po text unique,
  customer_id uuid references customers(id),
  nama text not null,
  whatsapp text not null,
  seri text not null,
  varian text,
  storage text,
  warna text,
  status text default 'Pengajuan Masuk' check (status in ('Pengajuan Masuk','Sedang Dicari','Deal','Canceled')),
  created_at timestamptz default now()
);

create table if not exists trade_ins (
  id uuid primary key default uuid_generate_v4(),
  kode_tt text unique,
  customer_id uuid references customers(id),
  nama text not null,
  whatsapp text not null,
  old_seri text,
  old_varian text,
  old_storage text,
  old_warna text,
  kondisi_singkat text,
  battery_health text,
  minus_kendala text,
  foto_urls text[] default '{}',
  tujuan_type text check (tujuan_type in ('Unit Tersedia','Pre-Order')),
  tujuan_detail text,
  status text default 'Pengajuan Masuk' check (status in ('Pengajuan Masuk','Proses Pengecekan','Deal','Canceled')),
  created_at timestamptz default now()
);

create table if not exists sell_iphone_requests (
  id uuid primary key default uuid_generate_v4(),
  kode_jual text unique,
  customer_id uuid references customers(id),
  nama text not null,
  whatsapp text not null,
  seri text,
  varian text,
  storage text,
  warna text,
  kondisi_singkat text,
  battery_health text,
  minus_kendala text,
  kelengkapan text,
  foto_urls text[] default '{}',
  status text default 'Pengajuan Masuk' check (status in ('Pengajuan Masuk','Proses Pengecekan','Deal','Canceled')),
  created_at timestamptz default now()
);

create table if not exists service_history (
  id uuid primary key default uuid_generate_v4(),
  unit_id uuid references units(id) on delete cascade,
  jenis_servis text not null,
  biaya_servis numeric not null default 0,
  catatan_servis text,
  foto_bukti_url text,
  input_by uuid references users_internal(id),
  created_at timestamptz default now()
);

create table if not exists operational_costs (
  id uuid primary key default uuid_generate_v4(),
  kategori text,
  nama_biaya text not null,
  nominal numeric not null default 0,
  catatan text,
  foto_bukti_url text,
  created_at timestamptz default now()
);

create table if not exists website_settings (
  id int primary key default 1,
  nama_toko text default 'mygadget.jkt',
  logo_url text,
  footer_description text default 'Jual iPhone second trusted, ready stock, pre-order, dan tuker tambah dengan proses yang simpel dan jelas.',
  instagram_username text default '@mygadget.jkt',
  instagram_link text default 'https://instagram.com/mygadget.jkt',
  whatsapp_number text default '081298496783',
  whatsapp_link text default 'https://wa.me/6281298496783',
  about_banner_url text,
  about_description text,
  terms_pre_order_url text,
  terms_trade_in_url text,
  terms_sell_iphone_url text,
  updated_at timestamptz default now()
);

insert into website_settings (id) values (1) on conflict (id) do nothing;

create table if not exists activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users_internal(id),
  user_name text,
  role text,
  activity text not null,
  detail text,
  created_at timestamptz default now()
);

alter table users_internal enable row level security;
alter table customers enable row level security;
alter table units enable row level security;
alter table unit_details enable row level security;
alter table available_units enable row level security;
alter table sold_units enable row level security;
alter table pre_orders enable row level security;
alter table trade_ins enable row level security;
alter table sell_iphone_requests enable row level security;
alter table service_history enable row level security;
alter table operational_costs enable row level security;
alter table website_settings enable row level security;
alter table activity_logs enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'users_internal','customers','units','unit_details','available_units','sold_units',
    'pre_orders','trade_ins','sell_iphone_requests','service_history','operational_costs',
    'website_settings','activity_logs'
  ]
  loop
    execute format('drop policy if exists "dev all access" on %I', t);
    execute format('create policy "dev all access" on %I for all using (true) with check (true)', t);
  end loop;
end $$;
