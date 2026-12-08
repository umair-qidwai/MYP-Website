-- Remove the old translated clinic pages (Arabic, Spanish, French, Haitian Creole) imported from the previous site.
-- Nothing on the site linked to them, and they had drifted from the English pages: the wrong street number
-- (3725 instead of 3275 Sullivant Ave.), no appointment-request step, and parts still in English.
-- Their old addresses now redirect to the English pages, which browsers can translate.
-- On the English clinic page, the language list that linked nowhere becomes a short note that interpreters are available.
-- The pages are archived (restorable from the admin's deleted pages), not erased. Safe to run more than once.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages
WHERE path IN ('free-clinic', 'ar/free-clinic', 'es/free-clinic', 'fr/free-clinic', 'ht/free-clinic', 'ar/freeclinicteam', 'es/freeclinicteam', 'fr/freeclinicteam', 'ht/freeclinicteam') AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages
WHERE path IN ('free-clinic', 'ar/free-clinic', 'es/free-clinic', 'fr/free-clinic', 'ht/free-clinic', 'ar/freeclinicteam', 'es/freeclinicteam', 'fr/freeclinicteam', 'ht/freeclinicteam') AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE pages SET status = 'archived', deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path IN ('ar/free-clinic', 'es/free-clinic', 'fr/free-clinic', 'ht/free-clinic', 'ar/freeclinicteam', 'es/freeclinicteam', 'fr/freeclinicteam', 'ht/freeclinicteam') AND deleted_at IS NULL;

INSERT INTO redirects (from_path, to_path, status_code, source, created_at) VALUES
  ('/ar/free-clinic', '/free-clinic', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/es/free-clinic', '/free-clinic', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/fr/free-clinic', '/free-clinic', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/ht/free-clinic', '/free-clinic', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/ar/freeclinicteam', '/freeclinicteam', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/es/freeclinicteam', '/freeclinicteam', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/fr/freeclinicteam', '/freeclinicteam', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('/ht/freeclinicteam', '/freeclinicteam', 301, 'manual', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
ON CONFLICT(from_path) DO NOTHING;

-- English clinic page: the logo section keeps its logo; its "select your language" text becomes the interpreter note,
-- and the language list above "About Our Clinic" is dropped. Only touches the blocks while they still hold the old list.
UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(value, '$.id') = 'b_0006z' AND value LIKE '%select your language%' THEN json_set(value,
      '$.heading', 'Care in your language',
      '$.doc', json('{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Interpreters are available during your visit in many languages, through Martti on-demand audio interpretation. Let the clinic team know which language you need when you request a visit."}]}]}'),
      '$.image.alt', 'Hilltop Free Clinic logo: an initiative of MY Project USA')
    WHEN json_extract(value, '$.id') = 'b_00070' AND value LIKE '%Af-Soomaali%' THEN json_set(value,
      '$.doc', json('{"type":"doc","content":[{"type":"heading","attrs":{"level":3},"content":[{"type":"text","text":"About Our Clinic"}]}]}'))
    ELSE value END))
  FROM (SELECT value FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER))
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(value, '$.id') = 'b_0006z' AND value LIKE '%select your language%' THEN json_set(value,
      '$.heading', 'Care in your language',
      '$.doc', json('{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Interpreters are available during your visit in many languages, through Martti on-demand audio interpretation. Let the clinic team know which language you need when you request a visit."}]}]}'),
      '$.image.alt', 'Hilltop Free Clinic logo: an initiative of MY Project USA')
    WHEN json_extract(value, '$.id') = 'b_00070' AND value LIKE '%Af-Soomaali%' THEN json_set(value,
      '$.doc', json('{"type":"doc","content":[{"type":"heading","attrs":{"level":3},"content":[{"type":"text","text":"About Our Clinic"}]}]}'))
    ELSE value END))
  FROM (SELECT value FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER))
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'free-clinic' AND deleted_at IS NULL;
