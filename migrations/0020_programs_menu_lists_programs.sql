-- "Our Programs" in the header menu lists each program instead of the categories migration 0017 put there.
-- The links come from the published Programs entries, in directory order, so programs staff renamed or added since
-- 0017 appear with their current titles. The menu item's own label and link (/programs) are kept, as is every other
-- menu item. The category filters stay on the /programs directory page itself.
-- The menu is backed up in revisions first. Safe to run more than once.
-- Source: PROGRAMS_NAV in shared/programs-content.ts (what this produces on a fresh database).

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'setting', key, 'save', value_json, 'navigation', strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM settings WHERE key = 'navigation';

UPDATE settings SET value_json = json_set(value_json, '$.main', json((
  SELECT json_group_array(json(CASE WHEN json_extract(m.value, '$.href') = '/programs'
    THEN json_set(m.value, '$.children', json(coalesce((
      SELECT json_group_array(json_object('label', p.label, 'href', '/programs/' || p.slug))
      FROM (
        SELECT coalesce(json_extract(published_json, '$.title'), title) AS label, slug FROM entries
        WHERE collection = 'programs' AND status = 'published' AND published_json IS NOT NULL AND deleted_at IS NULL
        ORDER BY sort_order, slug
      ) p
    ), '[]')))
    ELSE m.value END))
  FROM (SELECT value FROM json_each(settings.value_json, '$.main') ORDER BY CAST(key AS INTEGER)) m
))),
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE key = 'navigation';
