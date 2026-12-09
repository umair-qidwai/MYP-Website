-- The header menu lists pages; a page links to its own sections.
--   * Removed from the menu: Program Directory (Our Programs), Menu & Ordering and Catering (Café & Catering now has no
--     dropdown), Partner & Sponsor (Get Involved). Each was a jump to a section of the page the menu item already opens,
--     and each page's header already has a button for it.
--   * About Us keeps its four section links (Leadership & Board, Partners, Awards & Recognition, Jobs); the header now
--     shows them indented under About Us on desktop and leaves them out of the phone menu (see isSectionLink in
--     src/public/layout/Header.tsx).
--   * The About page gets the same four links in an "On this page" row under its header ("about-jumps"; the buttons
--     block's new label field shows its links as a row of shortcuts).
-- Menu items staff added are kept. A draft with unpublished staff changes is left alone. Safe to run more than once.
-- Source: LAYOUT_NAVIGATION and ABOUT_JUMPS in shared/site-layout.ts.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'setting', key, 'save', value_json, 'navigation', strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM settings WHERE key = 'navigation';

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = 'about' AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = 'about' AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE settings SET value_json = json_set(value_json, '$.main', json((
  SELECT json_group_array(json(json_set(item.value, '$.children', json(coalesce((
    SELECT json_group_array(json(child.value)) FROM (SELECT value FROM json_each(item.value, '$.children') ORDER BY CAST(key AS INTEGER)) child
    WHERE json_extract(child.value, '$.href') NOT IN (
      '/services#section-program-directory',
      '/my-community-cafe#section-order',
      '/my-community-cafe#section-catering-intro',
      '/get-involved#section-partnership-inquiry'
    )
  ), '[]')))))
  FROM (SELECT value FROM json_each(value_json, '$.main') ORDER BY CAST(key AS INTEGER)) item
))),
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE key = 'navigation';

-- The link row goes straight after the About header, unless the page already has it
UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 AND NOT EXISTS (SELECT 1 FROM json_each(draft_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-jumps')
  THEN json_set(draft_json, '$.blocks', json((
    SELECT json_group_array(json(v)) FROM (SELECT v FROM (
      SELECT value AS v, CAST(key AS REAL) AS pos FROM json_each(draft_json, '$.blocks')
      UNION ALL
      SELECT json('{"id":"about-jumps","type":"buttons","label":"On this page","align":"start","buttons":[{"label":"Leadership & Board","href":"#section-team-profiles","style":"link"},{"label":"Partners","href":"#section-about-collaborators-b_0001m","style":"link"},{"label":"Awards & Recognition","href":"#section-about-awards","style":"link"},{"label":"Jobs","href":"#section-about-jobs","style":"link"}]}'),
        coalesce((SELECT CAST(key AS REAL) + 0.5 FROM json_each(draft_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-hero' LIMIT 1), -1)
    ) ORDER BY pos)
  )))
  ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL AND NOT EXISTS (SELECT 1 FROM json_each(published_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-jumps')
  THEN json_set(published_json, '$.blocks', json((
    SELECT json_group_array(json(v)) FROM (SELECT v FROM (
      SELECT value AS v, CAST(key AS REAL) AS pos FROM json_each(published_json, '$.blocks')
      UNION ALL
      SELECT json('{"id":"about-jumps","type":"buttons","label":"On this page","align":"start","buttons":[{"label":"Leadership & Board","href":"#section-team-profiles","style":"link"},{"label":"Partners","href":"#section-about-collaborators-b_0001m","style":"link"},{"label":"Awards & Recognition","href":"#section-about-awards","style":"link"},{"label":"Jobs","href":"#section-about-jobs","style":"link"}]}'),
        coalesce((SELECT CAST(key AS REAL) + 0.5 FROM json_each(published_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-hero' LIMIT 1), -1)
    ) ORDER BY pos)
  )))
  ELSE published_json END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'about' AND deleted_at IS NULL;
