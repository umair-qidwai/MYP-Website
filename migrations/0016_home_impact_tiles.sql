-- Puts the home page's impact section back as it was before the 0007 layout: the full 11-year figures in coloured
-- tiles (Impact, Food access, Youth, Health), copied from the Impact page's "impact-highlights" section so both pages
-- show the same figures. It replaces the cut-down four-number row on a dark background, but only while that row is
-- unchanged (dark tone, four figures), so a section staff edited is kept. A draft with unpublished staff changes is left
-- alone. Safe to run more than once. Source: HOME in shared/site-layout.ts.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = '' AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = '' AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-impact' AND json_extract(b.bv, '$.tone') = 'ink' AND json_array_length(b.bv, '$.items') = 4
      THEN coalesce((
        SELECT json_set(s.value, '$.id', 'home-impact')
        FROM pages i, json_each(i.published_json, '$.blocks') s
        WHERE i.path = 'impact' AND i.deleted_at IS NULL AND json_extract(s.value, '$.id') = 'impact-highlights'
      ), b.bv)
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-impact' AND json_extract(b.bv, '$.tone') = 'ink' AND json_array_length(b.bv, '$.items') = 4
      THEN coalesce((
        SELECT json_set(s.value, '$.id', 'home-impact')
        FROM pages i, json_each(i.published_json, '$.blocks') s
        WHERE i.path = 'impact' AND i.deleted_at IS NULL AND json_extract(s.value, '$.id') = 'impact-highlights'
      ), b.bv)
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = '' AND deleted_at IS NULL;
