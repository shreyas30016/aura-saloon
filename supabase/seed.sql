-- Seed data for Aura Unisex Salon & Studio (prices in INR ₹)
insert into public.services (name, category, price, duration_minutes, active, sort_order) values
  -- Hair
  ('Signature Haircut & Blow-Dry', 'Hair', 499, 45, true, 1),
  ('Keratin Gloss Smooth Therapy', 'Hair', 2999, 150, true, 2),
  ('Balayage & Dimensional Colour', 'Hair', 3499, 180, true, 3),
  ('Global Hair Colour (Ammonia-Free)', 'Hair', 1999, 90, true, 4),
  ('Deep Nourish Hair Spa', 'Hair', 799, 45, true, 5),
  -- Skin
  ('Hydra-Glow Signature Facial', 'Skin', 1299, 60, true, 6),
  ('De-Tan & Brightening Cleanup', 'Skin', 699, 40, true, 7),
  ('O3+ Radiance Ritual', 'Skin', 1799, 60, true, 8),
  ('Gel Manicure & Cuticle Care', 'Skin', 799, 45, true, 9),
  -- Grooming
  ('Textured Fade & Styling', 'Grooming', 349, 35, true, 10),
  ('Beard Sculpt & Hot Towel Shave', 'Grooming', 249, 25, true, 11),
  ('Men’s Haircut + Charcoal Cleanup', 'Grooming', 799, 60, true, 12),
  ('Express Scalp Massage & Wash', 'Grooming', 299, 25, true, 13),
  -- Makeup
  ('Soft-Glam Party Makeup', 'Makeup', 2499, 75, true, 14),
  ('Engagement / Haldi Look', 'Makeup', 4999, 120, true, 15),
  ('Saree / Lehenga Draping & Hair', 'Makeup', 999, 45, true, 16),
  -- Bridal
  ('HD Bridal Makeup + Hair + Drape', 'Bridal', 11999, 180, true, 17),
  ('Airbrush Bridal Studio Package', 'Bridal', 15999, 210, true, 18),
  ('Pre-Bridal 3-Day Glow Prep', 'Bridal', 5499, 120, true, 19)
on conflict do nothing;
