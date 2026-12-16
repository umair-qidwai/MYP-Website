-- Put the photo of customers dining at the Café on its main page.
-- The Café's official artwork identifies the homepage feature.
-- Record the original documents and preserve photos staff have since replaced.

WITH
images(path, block_id, expected_src, replacement) AS (VALUES
  ('', 'home-cafe', '/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp', '{"mediaId":"m_935c613dfb824778a3ab","src":"/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg","alt":"MY Community Café banner advertising kabobs and gyro","width":2400,"height":599}'),
  ('my-community-cafe', 'cafe-hero', '/media/uploads/2026/12/m_5c70f2589cf3aa099b67-community-cafe-opening.webp', '{"mediaId":"m_38abdec2402113783c5d","src":"/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp","alt":"Two customers having lunch in the MY Community Café dining room","width":1280,"height":720}'),
  ('my-community-cafe', 'cafe-mission', '/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg', NULL)
),
documents AS (
  SELECT id, path, title, 'save' AS action, draft_json AS doc
  FROM pages WHERE path IN ('', 'my-community-cafe') AND deleted_at IS NULL
  UNION ALL
  SELECT id, path, title, 'publish', published_json
  FROM pages WHERE path IN ('', 'my-community-cafe') AND deleted_at IS NULL
    AND status = 'published' AND published_json IS NOT NULL
),
matches AS (
  SELECT d.id, d.action, b.fullkey || '.image' AS image_path, i.replacement,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY b.fullkey) AS position
  FROM documents d
  CROSS JOIN json_each(d.doc, '$.blocks') b
  JOIN images i ON i.path = d.path AND i.block_id = json_extract(b.value, '$.id')
    AND i.expected_src = json_extract(b.value, '$.image.src')
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
images(path, block_id, expected_src, replacement) AS (VALUES
  ('', 'home-cafe', '/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp', '{"mediaId":"m_935c613dfb824778a3ab","src":"/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg","alt":"MY Community Café banner advertising kabobs and gyro","width":2400,"height":599}'),
  ('my-community-cafe', 'cafe-hero', '/media/uploads/2026/12/m_5c70f2589cf3aa099b67-community-cafe-opening.webp', '{"mediaId":"m_38abdec2402113783c5d","src":"/media/uploads/2026/12/m_38abdec2402113783c5d-community-cafe-diners.webp","alt":"Two customers having lunch in the MY Community Café dining room","width":1280,"height":720}'),
  ('my-community-cafe', 'cafe-mission', '/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg', NULL)
),
documents AS (
  SELECT id, path, title, 'save' AS action, draft_json AS doc
  FROM pages WHERE path IN ('', 'my-community-cafe') AND deleted_at IS NULL
  UNION ALL
  SELECT id, path, title, 'publish', published_json
  FROM pages WHERE path IN ('', 'my-community-cafe') AND deleted_at IS NULL
    AND status = 'published' AND published_json IS NOT NULL
),
matches AS (
  SELECT d.id, d.action, b.fullkey || '.image' AS image_path, i.replacement,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY b.fullkey) AS position
  FROM documents d
  CROSS JOIN json_each(d.doc, '$.blocks') b
  JOIN images i ON i.path = d.path AND i.block_id = json_extract(b.value, '$.id')
    AND i.expected_src = json_extract(b.value, '$.image.src')
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action,
    CASE WHEN m.replacement IS NULL THEN json_remove(p.doc, m.image_path)
      ELSE json_replace(p.doc, m.image_path, json(m.replacement)) END,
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
