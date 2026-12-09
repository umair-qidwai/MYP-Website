-- Page headers lose the small purple label above the headline ("Columbus, Ohio · Since 2014", "About us", …): it read
-- like a template and mostly repeated the menu name. Only the eight labels the layout added are removed, so a label staff
-- wrote is kept. On the home page only "Empower" is purple (the new hero "highlight" field), while the headline still
-- reads "Protect. Educate. Empower Our Youth." Drafts with unpublished staff changes are left alone. Safe to run more
-- than once. Source: hero() in shared/site-layout.ts.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages
WHERE path IN ('', 'services', 'about', 'my-community-cafe', 'shop', 'store', 'event-rentals', 'get-involved') AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages
WHERE path IN ('', 'services', 'about', 'my-community-cafe', 'shop', 'store', 'event-rentals', 'get-involved') AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.type') <> 'hero' THEN b.bv
    ELSE (SELECT CASE
      WHEN json_extract(h.v, '$.id') = 'home-hero' AND json_extract(h.v, '$.heading') = 'Protect. Educate. Empower Our Youth.' AND json_extract(h.v, '$.highlight') IS NULL
        THEN json_set(h.v, '$.highlight', 'Empower')
      ELSE h.v END
      FROM (SELECT CASE
        WHEN json_extract(b.bv, '$.eyebrow') IN ('Columbus, Ohio · Since 2014', 'Our programs & get help', 'About us', 'Takeout & catering', 'Shop & rentals', 'Community Store', 'Event rentals', 'Get involved')
          THEN json_remove(b.bv, '$.eyebrow')
        ELSE b.bv END AS v) h)
    END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.type') <> 'hero' THEN b.bv
    ELSE (SELECT CASE
      WHEN json_extract(h.v, '$.id') = 'home-hero' AND json_extract(h.v, '$.heading') = 'Protect. Educate. Empower Our Youth.' AND json_extract(h.v, '$.highlight') IS NULL
        THEN json_set(h.v, '$.highlight', 'Empower')
      ELSE h.v END
      FROM (SELECT CASE
        WHEN json_extract(b.bv, '$.eyebrow') IN ('Columbus, Ohio · Since 2014', 'Our programs & get help', 'About us', 'Takeout & catering', 'Shop & rentals', 'Community Store', 'Event rentals', 'Get involved')
          THEN json_remove(b.bv, '$.eyebrow')
        ELSE b.bv END AS v) h)
    END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path IN ('', 'services', 'about', 'my-community-cafe', 'shop', 'store', 'event-rentals', 'get-involved') AND deleted_at IS NULL;
