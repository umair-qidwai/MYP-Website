-- About Us menu: every item jumps to a section of the About page, except "Impact & Reports" (its own page), which goes last.
-- Adds an "Awards & Recognition" section to the About page (above Jobs) and a menu item that lands on it.
-- Source: ABOUT_AWARDS and LAYOUT_NAVIGATION in shared/site-layout.ts. Drafts with unpublished staff changes,
-- other menus and staff menu edits are left as they are. Safe to run more than once.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = 'about' AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path = 'about' AND published_json IS NOT NULL AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'setting', key, 'save', value_json, 'navigation', strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM settings WHERE key = 'navigation';

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 AND NOT EXISTS (SELECT 1 FROM json_each(draft_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-awards') THEN json_set(draft_json, '$.blocks', json((
    SELECT json_group_array(json(v)) FROM (
      SELECT v FROM (
        SELECT value AS v, CAST(key AS REAL) AS pos FROM json_each(draft_json, '$.blocks')
        UNION ALL
        SELECT json('{"id":"about-awards","type":"split","eyebrow":"Awards & Recognition","heading":"Youth Excellence Awards","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"MY Project USA’s Youth Excellence Awards celebrate outstanding young people and the allies, advocates, organizations and community leaders who support, empower and create opportunities for youth."}]},{"type":"paragraph","content":[{"type":"text","text":"Originally established in honor of Deah Barakat and Chrys Gee, the awards recognize the values they represented: service, compassion, activism, social justice and a commitment to building stronger communities."}]}]},"image":{"src":"/static/placeholders/needed/awards.svg","alt":"Photo needed: Honorees on stage at the Youth Excellence Awards ceremony","width":1200,"height":900},"imageSide":"right","buttons":[{"label":"About the awards","href":"/awards","style":"primary"},{"label":"2026 honoree book","href":"/awards/2026honorees","style":"secondary"}],"tone":"paper"}'), coalesce((SELECT CAST(key AS REAL) - 0.5 FROM json_each(draft_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-jobs' LIMIT 1), 1e9)
      ) ORDER BY pos
    )
  ))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL AND NOT EXISTS (SELECT 1 FROM json_each(published_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-awards') THEN json_set(published_json, '$.blocks', json((
    SELECT json_group_array(json(v)) FROM (
      SELECT v FROM (
        SELECT value AS v, CAST(key AS REAL) AS pos FROM json_each(published_json, '$.blocks')
        UNION ALL
        SELECT json('{"id":"about-awards","type":"split","eyebrow":"Awards & Recognition","heading":"Youth Excellence Awards","doc":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"MY Project USA’s Youth Excellence Awards celebrate outstanding young people and the allies, advocates, organizations and community leaders who support, empower and create opportunities for youth."}]},{"type":"paragraph","content":[{"type":"text","text":"Originally established in honor of Deah Barakat and Chrys Gee, the awards recognize the values they represented: service, compassion, activism, social justice and a commitment to building stronger communities."}]}]},"image":{"src":"/static/placeholders/needed/awards.svg","alt":"Photo needed: Honorees on stage at the Youth Excellence Awards ceremony","width":1200,"height":900},"imageSide":"right","buttons":[{"label":"About the awards","href":"/awards","style":"primary"},{"label":"2026 honoree book","href":"/awards/2026honorees","style":"secondary"}],"tone":"paper"}'), coalesce((SELECT CAST(key AS REAL) - 0.5 FROM json_each(published_json, '$.blocks') WHERE json_extract(value, '$.id') = 'about-jobs' LIMIT 1), 1e9)
      ) ORDER BY pos
    )
  ))) ELSE published_json END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'about' AND deleted_at IS NULL;

UPDATE settings SET
value_json = json_set(value_json, '$.main', json((
  SELECT json_group_array(json(CASE WHEN json_extract(item.value, '$.label') = 'About Us' THEN json_set(item.value, '$.children', json((
    SELECT json_group_array(json(child.v)) FROM (
      SELECT v FROM (
        SELECT value AS v, CAST(key AS REAL) AS pos FROM json_each(item.value, '$.children')
        UNION ALL
        SELECT json_object('label', 'Awards & Recognition', 'href', '/about#section-about-awards'),
          coalesce((SELECT CAST(key AS REAL) - 0.5 FROM json_each(item.value, '$.children') WHERE json_extract(value, '$.href') = '/about#section-about-jobs' LIMIT 1), 1e9)
        WHERE NOT EXISTS (SELECT 1 FROM json_each(item.value, '$.children') WHERE json_extract(value, '$.href') IN ('/awards', '/about#section-about-awards'))
      ) ORDER BY json_extract(v, '$.href') = '/impact', pos
    ) child
  ))) ELSE item.value END))
  FROM (SELECT value FROM json_each(value_json, '$.main') ORDER BY CAST(key AS INTEGER)) item
))),
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE key = 'navigation';
