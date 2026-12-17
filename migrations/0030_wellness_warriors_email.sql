-- Update Wellness Warriors contact information in drafts, published content and restorable pages.
-- Save the affected documents in revision history first.
WITH documents(entity_type, entity_id, action, title, doc, path) AS (
  SELECT 'page', id, 'save', title, draft_json, path FROM pages
  UNION ALL
  SELECT 'page', id, 'publish', title, published_json, path FROM pages
  UNION ALL
  SELECT 'entry', id, 'save', title, draft_json, NULL FROM entries
  UNION ALL
  SELECT 'entry', id, 'publish', title, published_json, NULL FROM entries
  UNION ALL
  SELECT 'setting', key, 'save', key, value_json, NULL FROM settings
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT entity_type, entity_id, action, doc, title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents
WHERE instr(doc, 'wellness@myprojectusa.org') > 0
   OR (path = 'services' AND instr(doc, '"label":"Ask About Enrollment","href":"mailto:Youth@MYProjectUSA.org"') > 0);

UPDATE pages
SET draft_json = replace(draft_json, 'wellness@myprojectusa.org', 'wellnessleader@myprojectusa.org'),
    published_json = replace(published_json, 'wellness@myprojectusa.org', 'wellnessleader@myprojectusa.org'),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE instr(draft_json, 'wellness@myprojectusa.org') > 0 OR instr(published_json, 'wellness@myprojectusa.org') > 0;

-- The Wellness Warriors card on the archived Services page used the general youth inbox.
UPDATE pages
SET draft_json = replace(draft_json, '"label":"Ask About Enrollment","href":"mailto:Youth@MYProjectUSA.org"',
                                     '"label":"Ask About Enrollment","href":"mailto:wellnessleader@myprojectusa.org"'),
    published_json = replace(published_json, '"label":"Ask About Enrollment","href":"mailto:Youth@MYProjectUSA.org"',
                                             '"label":"Ask About Enrollment","href":"mailto:wellnessleader@myprojectusa.org"'),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE path = 'services'
  AND (instr(draft_json, '"label":"Ask About Enrollment","href":"mailto:Youth@MYProjectUSA.org"') > 0
    OR instr(published_json, '"label":"Ask About Enrollment","href":"mailto:Youth@MYProjectUSA.org"') > 0);

UPDATE entries
SET draft_json = replace(draft_json, 'wellness@myprojectusa.org', 'wellnessleader@myprojectusa.org'),
    published_json = replace(published_json, 'wellness@myprojectusa.org', 'wellnessleader@myprojectusa.org'),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE instr(draft_json, 'wellness@myprojectusa.org') > 0 OR instr(published_json, 'wellness@myprojectusa.org') > 0;

UPDATE settings
SET value_json = replace(value_json, 'wellness@myprojectusa.org', 'wellnessleader@myprojectusa.org'),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE instr(value_json, 'wellness@myprojectusa.org') > 0;
