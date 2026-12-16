-- Correct image placements and descriptions after auditing published content and source images.
-- Café stills are from MY Project USA's films about café guests and the grand opening, linked in:
-- https://myprojectusa.salsalabs.org/a-delicious-adventure
-- https://myprojectusa.salsalabs.org/lose-no-more
-- Register the verified files after uploading them to the site media bucket.

INSERT INTO media (id, r2_key, filename, mime, size, width, height, alt, source_url, created_at)
VALUES
  ('m_38abdec2402113783c5d', 'uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp', 'community-cafe-diners.webp', 'image/webp', 118382, 1280, 720, 'Two customers seated in the MY Community Café dining room', 'https://i.ytimg.com/vi/Iup6r8uM8Rg/maxresdefault.jpg', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('m_5c70f2589cf3aa099b67', 'uploads/2026/12/m_5c70f2589cf3aa099b67-community-cafe-opening.webp', 'community-cafe-opening.webp', 'image/webp', 87256, 1280, 720, 'MY Project USA and Columbus representatives at the 2023 MY Community Café opening', 'https://i.ytimg.com/vi/92APUGxMLfk/maxresdefault.jpg', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
ON CONFLICT(id) DO NOTHING;

WITH
corrections(route, block_id, pointer, expected_src, replacement, plain_hero) AS (VALUES
  ('', 'home-cafe', '$.image', '/media/uploads/2026/12/m_397c7f9b381a14debea2-community-cafe-meal-packing.webp', '{"mediaId":"m_38abdec2402113783c5d","src":"/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp","alt":"Two customers seated in the MY Community Café dining room","width":1280,"height":720}', 0),
  ('my-community-cafe', 'cafe-hero', '$.image', '/media/uploads/2026/12/m_61867ac7d9d74546bf4e-community-cafe-volunteers.webp', '{"mediaId":"m_5c70f2589cf3aa099b67","src":"/media/uploads/2026/12/m_5c70f2589cf3aa099b67-community-cafe-opening.webp","alt":"MY Project USA and Columbus representatives at the 2023 MY Community Café opening","width":1280,"height":720}', 0),
  ('', 'home-shop', '$.items[0].image', '/media/uploads/2026/12/m_aa69117faa606fc10848-thrift-store-housewares.webp', NULL, 0),
  ('', 'home-shop', '$.items[1].image', '/media/uploads/2026/12/m_742e53ea2990dc00b60e-hilltop-community-event.webp', NULL, 0),
  ('', 'home-shop', '$.items[2].image', '/media/uploads/2026/12/m_c05d3bb0e80f02f6a28a-donation-drop-off-bins.webp', NULL, 0),
  ('event-rentals', 'rentals-hero', '$.image', '/media/uploads/2026/12/m_b48a383b3b5220d02a18-hilltop-event-setup.webp', NULL, 1),
  ('shop', 'shop-hero', '$.image', '/media/uploads/2026/12/m_e58c1a4fa5be27ce0c86-donation-sorting.webp', NULL, 1),
  ('store', 'store-hero', '$.image', '/media/uploads/2026/12/m_68c24c68c1199fadd692-thrift-store-history.webp', '{"src":"/media/uploads/2026/12/m_e58c1a4fa5be27ce0c86-donation-sorting.webp","alt":"Volunteers sort donated goods inside the Climate Justice Lab warehouse","width":1600,"height":1200,"mediaId":"m_e58c1a4fa5be27ce0c86"}', 0),
  ('cjl-dropoff-locations', 'b_0001i', '$.image', '/media/imported/2026/10/m_df7a327be7b04bc2ac89-be0c83-0f80d0e0b3ff4cf695eb96cf7575a4f0-mv1.jpg', '{"src":"/media/uploads/2026/12/m_c05d3bb0e80f02f6a28a-donation-drop-off-bins.webp","alt":"Two outdoor MY Project USA donation drop-off bins","width":1500,"height":844,"mediaId":"m_c05d3bb0e80f02f6a28a"}', 0),
  ('', 'home-hero', '$.image.alt', '/media/uploads/2026/12/m_d49b0ec8fbaa86b2b027-fun-run-2026.webp', '"Participants on the course at MY Project USA’s 2026 Empower the Future 5K"', 0),
  ('myp-cscc-conference2017', 'b_000a6', '$.image.alt', '/media/imported/2026/10/m_f4a9b9e1156146e99837-be0c83-6bd95fc68d66418ca0c7c6f43cfe6df4.jpg', '"Poster for the second annual MY Project USA Youth Leadership Conference in 2017"', 0),
  ('myp-cscc-conference2017-speakers', 'b_000ax', '$.image.alt', '/media/imported/2026/10/m_f4a9b9e1156146e99837-be0c83-6bd95fc68d66418ca0c7c6f43cfe6df4.jpg', '"Poster for the second annual MY Project USA Youth Leadership Conference in 2017"', 0)
),
documents AS (
  SELECT id, title, path AS route, 'save' AS action, draft_json AS doc
  FROM pages WHERE deleted_at IS NULL AND (path) IN ('', 'cjl-dropoff-locations', 'event-rentals', 'my-community-cafe', 'myp-cscc-conference2017', 'myp-cscc-conference2017-speakers', 'shop', 'store')
  UNION ALL
  SELECT id, title, path, 'publish', published_json
  FROM pages WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND (path) IN ('', 'cjl-dropoff-locations', 'event-rentals', 'my-community-cafe', 'myp-cscc-conference2017', 'myp-cscc-conference2017-speakers', 'shop', 'store')
),
locations AS (
  SELECT d.id, d.action, d.doc, b.fullkey || substr(c.pointer, 2) AS json_path,
    c.pointer, c.expected_src, c.replacement, c.plain_hero
  FROM documents d
  CROSS JOIN json_each(d.doc, '$.blocks') b
  JOIN corrections c ON c.route = d.route AND c.block_id = json_extract(b.value, '$.id')
),
matches AS (
  SELECT id, action, json_path, replacement, plain_hero,
    row_number() OVER (PARTITION BY id, action ORDER BY json_path) AS position
  FROM locations
  WHERE json_extract(doc, CASE WHEN pointer LIKE '%.alt'
    THEN substr(json_path, 1, length(json_path) - 3) || 'src' ELSE json_path || '.src' END) = expected_src
    AND (pointer NOT LIKE '%.alt' OR json_extract(doc, json_path) IS NOT json_extract(replacement, '$'))
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
corrections(route, block_id, pointer, expected_src, replacement, plain_hero) AS (VALUES
  ('', 'home-cafe', '$.image', '/media/uploads/2026/12/m_397c7f9b381a14debea2-community-cafe-meal-packing.webp', '{"mediaId":"m_38abdec2402113783c5d","src":"/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp","alt":"Two customers seated in the MY Community Café dining room","width":1280,"height":720}', 0),
  ('my-community-cafe', 'cafe-hero', '$.image', '/media/uploads/2026/12/m_61867ac7d9d74546bf4e-community-cafe-volunteers.webp', '{"mediaId":"m_5c70f2589cf3aa099b67","src":"/media/uploads/2026/12/m_5c70f2589cf3aa099b67-community-cafe-opening.webp","alt":"MY Project USA and Columbus representatives at the 2023 MY Community Café opening","width":1280,"height":720}', 0),
  ('', 'home-shop', '$.items[0].image', '/media/uploads/2026/12/m_aa69117faa606fc10848-thrift-store-housewares.webp', NULL, 0),
  ('', 'home-shop', '$.items[1].image', '/media/uploads/2026/12/m_742e53ea2990dc00b60e-hilltop-community-event.webp', NULL, 0),
  ('', 'home-shop', '$.items[2].image', '/media/uploads/2026/12/m_c05d3bb0e80f02f6a28a-donation-drop-off-bins.webp', NULL, 0),
  ('event-rentals', 'rentals-hero', '$.image', '/media/uploads/2026/12/m_b48a383b3b5220d02a18-hilltop-event-setup.webp', NULL, 1),
  ('shop', 'shop-hero', '$.image', '/media/uploads/2026/12/m_e58c1a4fa5be27ce0c86-donation-sorting.webp', NULL, 1),
  ('store', 'store-hero', '$.image', '/media/uploads/2026/12/m_68c24c68c1199fadd692-thrift-store-history.webp', '{"src":"/media/uploads/2026/12/m_e58c1a4fa5be27ce0c86-donation-sorting.webp","alt":"Volunteers sort donated goods inside the Climate Justice Lab warehouse","width":1600,"height":1200,"mediaId":"m_e58c1a4fa5be27ce0c86"}', 0),
  ('cjl-dropoff-locations', 'b_0001i', '$.image', '/media/imported/2026/10/m_df7a327be7b04bc2ac89-be0c83-0f80d0e0b3ff4cf695eb96cf7575a4f0-mv1.jpg', '{"src":"/media/uploads/2026/12/m_c05d3bb0e80f02f6a28a-donation-drop-off-bins.webp","alt":"Two outdoor MY Project USA donation drop-off bins","width":1500,"height":844,"mediaId":"m_c05d3bb0e80f02f6a28a"}', 0),
  ('', 'home-hero', '$.image.alt', '/media/uploads/2026/12/m_d49b0ec8fbaa86b2b027-fun-run-2026.webp', '"Participants on the course at MY Project USA’s 2026 Empower the Future 5K"', 0),
  ('myp-cscc-conference2017', 'b_000a6', '$.image.alt', '/media/imported/2026/10/m_f4a9b9e1156146e99837-be0c83-6bd95fc68d66418ca0c7c6f43cfe6df4.jpg', '"Poster for the second annual MY Project USA Youth Leadership Conference in 2017"', 0),
  ('myp-cscc-conference2017-speakers', 'b_000ax', '$.image.alt', '/media/imported/2026/10/m_f4a9b9e1156146e99837-be0c83-6bd95fc68d66418ca0c7c6f43cfe6df4.jpg', '"Poster for the second annual MY Project USA Youth Leadership Conference in 2017"', 0)
),
documents AS (
  SELECT id, title, path AS route, 'save' AS action, draft_json AS doc
  FROM pages WHERE deleted_at IS NULL AND (path) IN ('', 'cjl-dropoff-locations', 'event-rentals', 'my-community-cafe', 'myp-cscc-conference2017', 'myp-cscc-conference2017-speakers', 'shop', 'store')
  UNION ALL
  SELECT id, title, path, 'publish', published_json
  FROM pages WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND (path) IN ('', 'cjl-dropoff-locations', 'event-rentals', 'my-community-cafe', 'myp-cscc-conference2017', 'myp-cscc-conference2017-speakers', 'shop', 'store')
),
locations AS (
  SELECT d.id, d.action, d.doc, b.fullkey || substr(c.pointer, 2) AS json_path,
    c.pointer, c.expected_src, c.replacement, c.plain_hero
  FROM documents d
  CROSS JOIN json_each(d.doc, '$.blocks') b
  JOIN corrections c ON c.route = d.route AND c.block_id = json_extract(b.value, '$.id')
),
matches AS (
  SELECT id, action, json_path, replacement, plain_hero,
    row_number() OVER (PARTITION BY id, action ORDER BY json_path) AS position
  FROM locations
  WHERE json_extract(doc, CASE WHEN pointer LIKE '%.alt'
    THEN substr(json_path, 1, length(json_path) - 3) || 'src' ELSE json_path || '.src' END) = expected_src
    AND (pointer NOT LIKE '%.alt' OR json_extract(doc, json_path) IS NOT json_extract(replacement, '$'))
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action,
    CASE WHEN m.plain_hero = 1 THEN json_set(json_remove(p.doc, m.json_path),
      substr(m.json_path, 1, length(m.json_path) - length('image')) || 'variant', 'plain')
      WHEN m.replacement IS NULL THEN json_remove(p.doc, m.json_path)
      ELSE json_replace(p.doc, m.json_path, json(m.replacement)) END,
    m.position
  FROM patched p JOIN matches m ON m.id = p.id AND m.action = p.action AND m.position = p.position + 1
),
latest AS (
  SELECT p.id, p.action, p.doc FROM patched p
  WHERE p.position > 0
    AND NOT EXISTS (SELECT 1 FROM matches m WHERE m.id = p.id AND m.action = p.action AND m.position = p.position + 1)
)
UPDATE pages
SET draft_json = coalesce((SELECT doc FROM latest WHERE id = pages.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM latest WHERE id = pages.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM latest);

WITH
corrections(route, block_id, pointer, expected_src, replacement, plain_hero) AS (VALUES
  ('programs/community-table', '', '$.data.image', '/media/uploads/2026/12/m_913816a8b8ee5c55e3c9-community-meals.webp', '{"src":"/media/imported/2026/10/m_9ad9eefca06d422889e3-be0c83-c1ae73a82cac4f3aa7665fdea54ed2cb.png","alt":"MY Soup Kitchen logo","width":571,"height":571,"mediaId":"m_9ad9eefca06d422889e3"}', 0),
  ('events/my-soup-kitchen-bi-weekly', '', '$.data.image.alt', '/media/imported/2026/10/m_9ad9eefca06d422889e3-be0c83-c1ae73a82cac4f3aa7665fdea54ed2cb.png', '"MY Soup Kitchen logo"', 0),
  ('events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', '', '$.data.image.alt', '/media/imported/2026/10/m_0900bbc7d83540348c7d-a03cd2-5a543e4715dc4207be33403019a22fa3.jpg', '"The Big Table flyer for a discussion about opportunities and challenges facing Hilltop youth"', 0),
  ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', '', '$.data.image', '/media/imported/2026/10/m_dd1a77f4d143404d969a-be0c83-f6b71b858c604ea382daa810ee460965.jpg', '{"src":"/media/imported/2026/10/m_afe953cb4f8c42cf9640-be0c83-049bfcfd783b4296a8092665d1ad3f64.jpg","alt":"Flyer for MY Project USA’s 2016 Iftaar Kitchen","width":960,"height":354,"mediaId":"m_afe953cb4f8c42cf9640"}', 0)
),
documents AS (
  SELECT id, title, collection || '/' || slug AS route, 'save' AS action, draft_json AS doc
  FROM entries WHERE deleted_at IS NULL AND (collection || '/' || slug) IN ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', 'events/my-soup-kitchen-bi-weekly', 'events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', 'programs/community-table')
  UNION ALL
  SELECT id, title, collection || '/' || slug, 'publish', published_json
  FROM entries WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND (collection || '/' || slug) IN ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', 'events/my-soup-kitchen-bi-weekly', 'events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', 'programs/community-table')
),
locations AS (
  SELECT d.id, d.action, d.doc, c.pointer AS json_path,
    c.pointer, c.expected_src, c.replacement, c.plain_hero
  FROM documents d
  JOIN corrections c ON c.route = d.route
),
matches AS (
  SELECT id, action, json_path, replacement, plain_hero,
    row_number() OVER (PARTITION BY id, action ORDER BY json_path) AS position
  FROM locations
  WHERE json_extract(doc, CASE WHEN pointer LIKE '%.alt'
    THEN substr(json_path, 1, length(json_path) - 3) || 'src' ELSE json_path || '.src' END) = expected_src
    AND (pointer NOT LIKE '%.alt' OR json_extract(doc, json_path) IS NOT json_extract(replacement, '$'))
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'entry', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
corrections(route, block_id, pointer, expected_src, replacement, plain_hero) AS (VALUES
  ('programs/community-table', '', '$.data.image', '/media/uploads/2026/12/m_913816a8b8ee5c55e3c9-community-meals.webp', '{"src":"/media/imported/2026/10/m_9ad9eefca06d422889e3-be0c83-c1ae73a82cac4f3aa7665fdea54ed2cb.png","alt":"MY Soup Kitchen logo","width":571,"height":571,"mediaId":"m_9ad9eefca06d422889e3"}', 0),
  ('events/my-soup-kitchen-bi-weekly', '', '$.data.image.alt', '/media/imported/2026/10/m_9ad9eefca06d422889e3-be0c83-c1ae73a82cac4f3aa7665fdea54ed2cb.png', '"MY Soup Kitchen logo"', 0),
  ('events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', '', '$.data.image.alt', '/media/imported/2026/10/m_0900bbc7d83540348c7d-a03cd2-5a543e4715dc4207be33403019a22fa3.jpg', '"The Big Table flyer for a discussion about opportunities and challenges facing Hilltop youth"', 0),
  ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', '', '$.data.image', '/media/imported/2026/10/m_dd1a77f4d143404d969a-be0c83-f6b71b858c604ea382daa810ee460965.jpg', '{"src":"/media/imported/2026/10/m_afe953cb4f8c42cf9640-be0c83-049bfcfd783b4296a8092665d1ad3f64.jpg","alt":"Flyer for MY Project USA’s 2016 Iftaar Kitchen","width":960,"height":354,"mediaId":"m_afe953cb4f8c42cf9640"}', 0)
),
documents AS (
  SELECT id, title, collection || '/' || slug AS route, 'save' AS action, draft_json AS doc
  FROM entries WHERE deleted_at IS NULL AND (collection || '/' || slug) IN ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', 'events/my-soup-kitchen-bi-weekly', 'events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', 'programs/community-table')
  UNION ALL
  SELECT id, title, collection || '/' || slug, 'publish', published_json
  FROM entries WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND (collection || '/' || slug) IN ('events/my-iftaar-kitchen-2016-feeding-homeless-and-needy-in-ramadan-a-youth-initiative', 'events/my-soup-kitchen-bi-weekly', 'events/the-big-table-hilltop-youth-opportunities-and-challenges-noon-session', 'programs/community-table')
),
locations AS (
  SELECT d.id, d.action, d.doc, c.pointer AS json_path,
    c.pointer, c.expected_src, c.replacement, c.plain_hero
  FROM documents d
  JOIN corrections c ON c.route = d.route
),
matches AS (
  SELECT id, action, json_path, replacement, plain_hero,
    row_number() OVER (PARTITION BY id, action ORDER BY json_path) AS position
  FROM locations
  WHERE json_extract(doc, CASE WHEN pointer LIKE '%.alt'
    THEN substr(json_path, 1, length(json_path) - 3) || 'src' ELSE json_path || '.src' END) = expected_src
    AND (pointer NOT LIKE '%.alt' OR json_extract(doc, json_path) IS NOT json_extract(replacement, '$'))
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action,
    CASE WHEN m.plain_hero = 1 THEN json_set(json_remove(p.doc, m.json_path),
      substr(m.json_path, 1, length(m.json_path) - length('image')) || 'variant', 'plain')
      WHEN m.replacement IS NULL THEN json_remove(p.doc, m.json_path)
      ELSE json_replace(p.doc, m.json_path, json(m.replacement)) END,
    m.position
  FROM patched p JOIN matches m ON m.id = p.id AND m.action = p.action AND m.position = p.position + 1
),
latest AS (
  SELECT p.id, p.action, p.doc FROM patched p
  WHERE p.position > 0
    AND NOT EXISTS (SELECT 1 FROM matches m WHERE m.id = p.id AND m.action = p.action AND m.position = p.position + 1)
)
UPDATE entries
SET draft_json = coalesce((SELECT doc FROM latest WHERE id = entries.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM latest WHERE id = entries.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM latest);
