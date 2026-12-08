-- Real photos replacing "photo needed" placeholders and older photos (from the Communication shared drive, the
-- Hilltop Free Clinic folder and the old website):
--   home hero: 2026 Empower the Future 5K finish line (was the mural photo, which repeated the mural strip below it)
--   home youth card + Services "Youth & family support": MY Wellness Warriors session (2026)
--   home clinic card + Services "Hilltop Free Clinic": a clinic health screening (Oct 2024)
--   home meals card + Services meals section: volunteers packing hot meals (old website, 2017)
--   home Climate Justice Lab section: families and volunteers at the Lab's warehouse (2026)
--   "Donate goods" cards (home, Shop & Rentals): volunteers sorting donations (2026)
--   About "Awards & Recognition": a 2026 Youth Excellence Awards honoree
-- Source: PHOTOS in shared/site-layout.ts. Each image changes only while the old one is still in place, so photos staff
-- have already changed are kept. Drafts with unpublished staff changes are left alone. Safe to run more than once.

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'save', draft_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path IN ('', 'services', 'shop', 'about') AND deleted_at IS NULL;

INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', id, 'publish', published_json, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now') FROM pages WHERE path IN ('', 'services', 'shop', 'about') AND published_json IS NOT NULL AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-hero' AND json_extract(b.bv, '$.image.src') = '/static/photos/community.webp' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/fun-run-2026.webp","alt":"Children collect medals at the finish line of the 2026 Empower the Future 5K, cheered on by families and volunteers","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'home-programs' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') LIKE '%be0c83_ee7bf02c17e64fa796ba8feae777b7bf%' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/wellness-warriors.webp","alt":"A facilitator leads an icebreaker at a MY Wellness Warriors youth session","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    WHEN json_extract(b.bv, '$.id') = 'home-climate' AND json_extract(b.bv, '$.image.src') LIKE '%be0c83_bf807bc27f764519a8c7eeb78d900cb1%' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/climate-lab-volunteers.webp","alt":"Families and volunteers sorting donated goods at the Climate Justice Lab warehouse","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'home-shop' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/goods-donation.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/donation-sorting.webp","alt":"Volunteers sorting donated household items into bins at the Climate Justice Lab","width":1600,"height":1200}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'home-hero' AND json_extract(b.bv, '$.image.src') = '/static/photos/community.webp' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/fun-run-2026.webp","alt":"Children collect medals at the finish line of the 2026 Empower the Future 5K, cheered on by families and volunteers","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'home-programs' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') LIKE '%be0c83_ee7bf02c17e64fa796ba8feae777b7bf%' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/wellness-warriors.webp","alt":"A facilitator leads an icebreaker at a MY Wellness Warriors youth session","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    WHEN json_extract(b.bv, '$.id') = 'home-climate' AND json_extract(b.bv, '$.image.src') LIKE '%be0c83_bf807bc27f764519a8c7eeb78d900cb1%' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/climate-lab-volunteers.webp","alt":"Families and volunteers sorting donated goods at the Climate Justice Lab warehouse","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'home-shop' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/goods-donation.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/donation-sorting.webp","alt":"Volunteers sorting donated household items into bins at the Climate Justice Lab","width":1600,"height":1200}'))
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
    WHEN json_extract(b.bv, '$.id') = 'family' AND json_extract(b.bv, '$.image.src') LIKE '%be0c83_ee7bf02c17e64fa796ba8feae777b7bf%' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/wellness-warriors.webp","alt":"A facilitator leads an icebreaker at a MY Wellness Warriors youth session","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'healthcare' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'meals' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'family' AND json_extract(b.bv, '$.image.src') LIKE '%be0c83_ee7bf02c17e64fa796ba8feae777b7bf%' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/wellness-warriors.webp","alt":"A facilitator leads an icebreaker at a MY Wellness Warriors youth session","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'healthcare' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/clinic.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/clinic-screening.webp","alt":"A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening","width":1600,"height":1200}'))
    WHEN json_extract(b.bv, '$.id') = 'meals' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/meals.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/community-meals.webp","alt":"Volunteers packing hot meals from serving trays for neighbours in need","width":960,"height":720}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'services' AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'shop-choices' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/goods-donation.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/donation-sorting.webp","alt":"Volunteers sorting donated household items into bins at the Climate Justice Lab","width":1600,"height":1200}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'shop-choices' THEN json_set(b.bv, '$.items', json((
      SELECT json_group_array(json(CASE
        WHEN json_extract(i.iv, '$.image.src') = '/static/placeholders/needed/goods-donation.svg' THEN json_set(i.iv, '$.image', json('{"src":"/static/photos/donation-sorting.webp","alt":"Volunteers sorting donated household items into bins at the Climate Justice Lab","width":1600,"height":1200}'))
        ELSE i.iv END))
      FROM (SELECT value AS iv FROM json_each(b.bv, '$.items') ORDER BY CAST(key AS INTEGER)) i)))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'shop' AND deleted_at IS NULL;

UPDATE pages SET
draft_json = CASE WHEN has_changes = 0 THEN json_set(draft_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'about-awards' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/awards.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/youth-awards-2026.webp","alt":"A young honoree holds her award at the 2026 Youth Excellence Awards, alongside MY Project USA leaders","width":1600,"height":1200}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(draft_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE draft_json END,
published_json = CASE WHEN published_json IS NOT NULL THEN json_set(published_json, '$.blocks', json((
  SELECT json_group_array(json(CASE
    WHEN json_extract(b.bv, '$.id') = 'about-awards' AND json_extract(b.bv, '$.image.src') = '/static/placeholders/needed/awards.svg' THEN json_set(b.bv, '$.image', json('{"src":"/static/photos/youth-awards-2026.webp","alt":"A young honoree holds her award at the 2026 Youth Excellence Awards, alongside MY Project USA leaders","width":1600,"height":1200}'))
    ELSE b.bv END))
  FROM (SELECT value AS bv FROM json_each(published_json, '$.blocks') ORDER BY CAST(key AS INTEGER)) b
))) ELSE NULL END,
updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'about' AND deleted_at IS NULL;
