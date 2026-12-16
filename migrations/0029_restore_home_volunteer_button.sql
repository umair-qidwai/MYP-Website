-- Restore Volunteer in the homepage hero before Donate, keeping existing buttons and staff edits.
-- The hero supports up to four buttons. Back up each document that has room for the new button.

WITH documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc
  FROM pages WHERE path = '' AND deleted_at IS NULL
  UNION ALL
  SELECT id, title, 'publish', published_json
  FROM pages WHERE path = '' AND deleted_at IS NULL AND status = 'published'
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d
WHERE EXISTS (
  SELECT 1 FROM json_each(d.doc, '$.blocks') b
  WHERE json_extract(b.value, '$.id') = 'home-hero' AND json_extract(b.value, '$.type') = 'hero'
    AND json_array_length(b.value, '$.buttons') < 4
    AND NOT EXISTS (SELECT 1 FROM json_each(b.value, '$.buttons') WHERE json_extract(value, '$.href') = '/volunteer')
);

WITH documents AS (
  SELECT id, 'save' AS action, draft_json AS doc
  FROM pages WHERE path = '' AND deleted_at IS NULL
  UNION ALL
  SELECT id, 'publish', published_json
  FROM pages WHERE path = '' AND deleted_at IS NULL AND status = 'published'
), heroes AS (
  SELECT d.*, b.fullkey || '.buttons' AS buttons_path, json_extract(b.value, '$.buttons') AS buttons
  FROM documents d CROSS JOIN json_each(d.doc, '$.blocks') b
  WHERE json_extract(b.value, '$.id') = 'home-hero' AND json_extract(b.value, '$.type') = 'hero'
    AND json_array_length(b.value, '$.buttons') < 4
    AND NOT EXISTS (SELECT 1 FROM json_each(b.value, '$.buttons') WHERE json_extract(value, '$.href') = '/volunteer')
), patched AS (
  SELECT h.id, h.action, json_set(h.doc, h.buttons_path, json((
    SELECT json_group_array(json(button) ORDER BY position) FROM (
      SELECT value AS button, 2 * key AS position FROM json_each(h.buttons)
      UNION ALL
      SELECT '{"label":"Volunteer","href":"/volunteer","style":"secondary"}',
        2 * coalesce(
          (SELECT min(key) FROM json_each(h.buttons) WHERE json_extract(value, '$.href') = '/donate'),
          json_array_length(h.buttons)
        ) - 1
    )
  ))) AS doc
  FROM heroes h
)
UPDATE pages
SET draft_json = coalesce((SELECT doc FROM patched WHERE id = pages.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM patched WHERE id = pages.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM patched);
