-- Use the media library copies of the original PDF downloads and two archived page photos.
-- Resolve each object key from the catalogue so this works with different imported keys across environments.

WITH
media_urls(old_url, local_url) AS (
  SELECT 'https://be0c83f6-d42a-4165-80e2-3bee1a395dca.usrfiles.com/ugd/' || substr(source_url, length('wix-doc:') + 1), '/media/' || r2_key
  FROM media WHERE source_url GLOB 'wix-doc:*.pdf' AND mime = 'application/pdf' AND deleted_at IS NULL
  UNION ALL
  SELECT 'https://static.wixstatic.com/media/' || photo.filename || '/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/' || m.r2_key
  FROM media m
  JOIN (
    SELECT 'be0c83_bf807bc27f764519a8c7eeb78d900cb1~mv2.jpg' AS filename, '' AS crop
    UNION ALL
    SELECT 'be0c83_ee7bf02c17e64fa796ba8feae777b7bf~mv2.jpg', '#crop=x_139,y_0,w_923,h_1193'
  ) photo ON m.source_url = 'https://static.wixstatic.com/media/' || photo.filename || photo.crop
  WHERE m.mime = 'image/jpeg' AND m.deleted_at IS NULL
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc FROM pages
  UNION ALL
  SELECT id, title, 'publish', published_json FROM pages WHERE published_json IS NOT NULL
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d
WHERE EXISTS (SELECT 1 FROM media_urls m WHERE instr(d.doc, json_quote(m.old_url)) > 0);

WITH RECURSIVE
media_urls(old_url, local_url) AS (
  SELECT 'https://be0c83f6-d42a-4165-80e2-3bee1a395dca.usrfiles.com/ugd/' || substr(source_url, length('wix-doc:') + 1), '/media/' || r2_key
  FROM media WHERE source_url GLOB 'wix-doc:*.pdf' AND mime = 'application/pdf' AND deleted_at IS NULL
  UNION ALL
  SELECT 'https://static.wixstatic.com/media/' || photo.filename || '/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/' || m.r2_key
  FROM media m
  JOIN (
    SELECT 'be0c83_bf807bc27f764519a8c7eeb78d900cb1~mv2.jpg' AS filename, '' AS crop
    UNION ALL
    SELECT 'be0c83_ee7bf02c17e64fa796ba8feae777b7bf~mv2.jpg', '#crop=x_139,y_0,w_923,h_1193'
  ) photo ON m.source_url = 'https://static.wixstatic.com/media/' || photo.filename || photo.crop
  WHERE m.mime = 'image/jpeg' AND m.deleted_at IS NULL
),
documents AS (
  SELECT id, 'save' AS action, draft_json AS doc FROM pages
  UNION ALL
  SELECT id, 'publish', published_json FROM pages WHERE published_json IS NOT NULL
),
matches AS (
  SELECT d.id, d.action, json_quote(m.old_url) AS old_value, json_quote(m.local_url) AS new_value,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY m.old_url) AS position
  FROM documents d JOIN media_urls m ON instr(d.doc, json_quote(m.old_url)) > 0
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position
  FROM documents d JOIN matches m ON m.id = d.id AND m.action = d.action AND m.position = 1
  UNION ALL
  SELECT p.id, p.action, replace(p.doc, m.old_value, m.new_value), m.position
  FROM patched p JOIN matches m ON m.id = p.id AND m.action = p.action AND m.position = p.position + 1
),
final AS (
  SELECT p.id, p.action, p.doc FROM patched p
  WHERE NOT EXISTS (SELECT 1 FROM matches m WHERE m.id = p.id AND m.action = p.action AND m.position = p.position + 1)
)
UPDATE pages
SET draft_json = coalesce((SELECT doc FROM final WHERE id = pages.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM final WHERE id = pages.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM final);
