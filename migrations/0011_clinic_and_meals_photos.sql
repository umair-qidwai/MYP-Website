-- Two more real photos, replacing "photo needed" placeholders (follows 0010, which ran before these were added):
--   home clinic card + Services "Hilltop Free Clinic": a clinic health screening (Hilltop Free Clinic folder, Oct 2024)
--   home meals card + Services meals section: volunteers packing hot meals (old website, 2017)
-- Source: PHOTOS in shared/site-layout.ts. Each image changes only while the placeholder is still in place, so photos
-- staff have already chosen are kept. Drafts with unpublished staff changes are left alone. Safe to run more than once.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path IN ('', 'services') AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path IN ('', 'services') AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-programs' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-programs' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = '' AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'healthcare' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'meals' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'healthcare' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'meals' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'services' AND deleted_at IS NULL;
