-- Register the original site photo files stored in the media bucket.
-- In a new environment, run scripts/content/seed-site-photo-library.ts before applying.
-- Static URL redirects preserve older page revisions and bookmarks.
WITH assets(old_src, id, r2_key, filename, size, width, height, alt) AS (VALUES
  ('/static/photos/climate-justice-lab-opening.webp', 'm_d3c2feffbb0c8094ed50', 'uploads/2026/12/m_d3c2feffbb0c8094ed50-climate-justice-lab-opening.webp', 'climate-justice-lab-opening.webp', 111610, 1600, 905, 'Youth and community members cut the ribbon at the Climate Justice Lab opening'),
  ('/static/photos/climate-lab-volunteers.webp', 'm_360c6704dfa8fe2ba20d', 'uploads/2026/12/m_360c6704dfa8fe2ba20d-climate-lab-volunteers.webp', 'climate-lab-volunteers.webp', 135032, 1600, 1200, 'Families and volunteers sorting donated goods at the Climate Justice Lab warehouse'),
  ('/static/photos/clinic-screening.webp', 'm_cae49307f382df0fecce', 'uploads/2026/12/m_cae49307f382df0fecce-clinic-screening.webp', 'clinic-screening.webp', 103292, 1600, 1200, 'Clinic screening'),
  ('/static/photos/collaborators-archive.webp', 'm_0fb34669a8b6cfec66b8', 'uploads/2026/12/m_0fb34669a8b6cfec66b8-collaborators-archive.webp', 'collaborators-archive.webp', 38048, 491, 491, 'Collaborators archive'),
  ('/static/photos/community-cafe-meal-packing.webp', 'm_397c7f9b381a14debea2', 'uploads/2026/12/m_397c7f9b381a14debea2-community-cafe-meal-packing.webp', 'community-cafe-meal-packing.webp', 211816, 1500, 1169, 'MY Leaders Lab volunteers with packed food at MY Community Café'),
  ('/static/photos/community-cafe-volunteers.webp', 'm_61867ac7d9d74546bf4e', 'uploads/2026/12/m_61867ac7d9d74546bf4e-community-cafe-volunteers.webp', 'community-cafe-volunteers.webp', 224752, 1500, 1169, 'MY Leaders Lab volunteers pack food at MY Community Café'),
  ('/static/photos/community-meals.webp', 'm_913816a8b8ee5c55e3c9', 'uploads/2026/12/m_913816a8b8ee5c55e3c9-community-meals.webp', 'community-meals.webp', 103462, 960, 720, 'Volunteers packing hot meals from serving trays for neighbours in need'),
  ('/static/photos/community.webp', 'm_294882c01bb64ab3c191', 'uploads/2026/12/m_294882c01bb64ab3c191-community.webp', 'community.webp', 347310, 1280, 960, 'Young people gathered in front of a colourful mural that reads “Empower”'),
  ('/static/photos/covid-response-banner.webp', 'm_e999cf0388f8d9c44db0', 'uploads/2026/12/m_e999cf0388f8d9c44db0-covid-response-banner.webp', 'covid-response-banner.webp', 23670, 861, 166, 'Covid response banner'),
  ('/static/photos/donation-drop-off-bins.webp', 'm_c05d3bb0e80f02f6a28a', 'uploads/2026/12/m_c05d3bb0e80f02f6a28a-donation-drop-off-bins.webp', 'donation-drop-off-bins.webp', 181410, 1500, 844, 'Two outdoor MY Project USA donation bins'),
  ('/static/photos/donation-sorting.webp', 'm_e58c1a4fa5be27ce0c86', 'uploads/2026/12/m_e58c1a4fa5be27ce0c86-donation-sorting.webp', 'donation-sorting.webp', 88526, 1600, 1200, 'Volunteers sorting donated household items into bins at the Climate Justice Lab'),
  ('/static/photos/family-pantry-produce-2026.webp', 'm_8b5ee7cba6d5c7913607', 'uploads/2026/12/m_8b5ee7cba6d5c7913607-family-pantry-produce-2026.webp', 'family-pantry-produce-2026.webp', 144064, 1600, 1197, 'Two volunteers hold fresh produce at MY Family Pantry'),
  ('/static/photos/fun-run-2026.webp', 'm_d49b0ec8fbaa86b2b027', 'uploads/2026/12/m_d49b0ec8fbaa86b2b027-fun-run-2026.webp', 'fun-run-2026.webp', 365482, 1600, 1200, 'Children collect medals at the finish line of the 2026 Empower the Future 5K, cheered on by families and volunteers'),
  ('/static/photos/green-future-store-volunteers-2026.webp', 'm_e93ae2eb74cd28d3e8f9', 'uploads/2026/12/m_e93ae2eb74cd28d3e8f9-green-future-store-volunteers-2026.webp', 'green-future-store-volunteers-2026.webp', 192644, 1600, 838, 'Climate Justice Warriors and volunteers at the Green Future Store warehouse'),
  ('/static/photos/hilltop-clinic-volunteers-2026.webp', 'm_f45504edffad997e8149', 'uploads/2026/12/m_f45504edffad997e8149-hilltop-clinic-volunteers-2026.webp', 'hilltop-clinic-volunteers-2026.webp', 164390, 1536, 838, 'Hilltop Free Clinic volunteers gathered for cancer screening outreach'),
  ('/static/photos/hilltop-community-event.webp', 'm_742e53ea2990dc00b60e', 'uploads/2026/12/m_742e53ea2990dc00b60e-hilltop-community-event.webp', 'hilltop-community-event.webp', 208240, 1600, 1200, 'Families gather for an event at the Hilltop Youth Empowerment Center'),
  ('/static/photos/hilltop-event-setup.webp', 'm_b48a383b3b5220d02a18', 'uploads/2026/12/m_b48a383b3b5220d02a18-hilltop-event-setup.webp', 'hilltop-event-setup.webp', 195090, 1600, 1200, 'Guests seated at the Youth for Change Summit at the Hilltop Youth Empowerment Center'),
  ('/static/photos/hilltop-sustainability-banner.webp', 'm_2544fc5ee878f9f40b4e', 'uploads/2026/12/m_2544fc5ee878f9f40b4e-hilltop-sustainability-banner.webp', 'hilltop-sustainability-banner.webp', 27498, 1292, 455, 'Hilltop sustainability banner'),
  ('/static/photos/hilltop-youth-garden.webp', 'm_bdbc42d6f96b0df9908d', 'uploads/2026/12/m_bdbc42d6f96b0df9908d-hilltop-youth-garden.webp', 'hilltop-youth-garden.webp', 345422, 1600, 900, 'Young people tend a raised bed at the Hilltop Youth Garden'),
  ('/static/photos/my-pathways-english-class.webp', 'm_3270b37dc4a2d4fc3a94', 'uploads/2026/12/m_3270b37dc4a2d4fc3a94-my-pathways-english-class.webp', 'my-pathways-english-class.webp', 54012, 600, 337, 'Students and volunteers at the first English class held by MY Project USA and Alianza 614 at the Hilltop Youth Empowerment Center'),
  ('/static/photos/my-project-youth-leaders.webp', 'm_11226d5ccf304657df2f', 'uploads/2026/12/m_11226d5ccf304657df2f-my-project-youth-leaders.webp', 'my-project-youth-leaders.webp', 119966, 1354, 732, 'Young people hold a MY Project USA banner at the Hilltop Youth Empowerment Center'),
  ('/static/photos/pantry-volunteer-sorting.webp', 'm_dc89e2036d9be194a83e', 'uploads/2026/12/m_dc89e2036d9be194a83e-pantry-volunteer-sorting.webp', 'pantry-volunteer-sorting.webp', 209528, 1600, 1198, 'A MY Family Pantry volunteer sorts groceries'),
  ('/static/photos/pantry.webp', 'm_d408182224b1ad4c3b8d', 'uploads/2026/12/m_d408182224b1ad4c3b8d-pantry.webp', 'pantry.webp', 46848, 640, 853, 'Volunteers preparing food at MY Family Pantry'),
  ('/static/photos/thrift-store-history.webp', 'm_68c24c68c1199fadd692', 'uploads/2026/12/m_68c24c68c1199fadd692-thrift-store-history.webp', 'thrift-store-history.webp', 318736, 1500, 844, 'Archival photos of clothing, rugs and household items at Global Gifts & Thrift'),
  ('/static/photos/thrift-store-housewares.webp', 'm_aa69117faa606fc10848', 'uploads/2026/12/m_aa69117faa606fc10848-thrift-store-housewares.webp', 'thrift-store-housewares.webp', 131774, 1500, 844, 'Seasonal decorations from MY Project USA’s former Global Gifts & Thrift shop'),
  ('/static/photos/volunteers.webp', 'm_1a58cbef87d51f57843e', 'uploads/2026/12/m_1a58cbef87d51f57843e-volunteers.webp', 'volunteers.webp', 101650, 1280, 960, 'MY Project USA volunteers in purple shirts at MY Family Pantry’s anniversary celebration'),
  ('/static/photos/wellness-parents-summit-2026.webp', 'm_6c7028270db43cf4d3a3', 'uploads/2026/12/m_6c7028270db43cf4d3a3-wellness-parents-summit-2026.webp', 'wellness-parents-summit-2026.webp', 43408, 800, 533, 'Community members attend a presentation at the Mind & Wellness Summit: Connecting Generations'),
  ('/static/photos/wellness-warriors.webp', 'm_a0dfc894a430ba4fa40b', 'uploads/2026/12/m_a0dfc894a430ba4fa40b-wellness-warriors.webp', 'wellness-warriors.webp', 126326, 1600, 1200, 'A facilitator leads an icebreaker at a MY Wellness Warriors youth session'),
  ('/static/photos/youth-awards-2026.webp', 'm_b175f196b10fbb0639e6', 'uploads/2026/12/m_b175f196b10fbb0639e6-youth-awards-2026.webp', 'youth-awards-2026.webp', 116060, 1600, 1200, 'A young honoree holds her award at the 2026 Youth Excellence Awards, alongside MY Project USA leaders'),
  ('/static/photos/youth-for-change-summit.webp', 'm_f175af17c5f8d797c93f', 'uploads/2026/12/m_f175af17c5f8d797c93f-youth-for-change-summit.webp', 'youth-for-change-summit.webp', 204712, 1600, 1200, 'A youth speaker addresses the audience at the Youth for Change Summit'),
  ('/static/photos/youth-iftar-at-hilltop.webp', 'm_93a87689488dd24eeca3', 'uploads/2026/12/m_93a87689488dd24eeca3-youth-iftar-at-hilltop.webp', 'youth-iftar-at-hilltop.webp', 129412, 1500, 844, 'Young people gather for the first MY Project USA Youth Iftar at the Hilltop Youth Empowerment Center')
)
INSERT INTO media (id, r2_key, filename, mime, size, width, height, alt, source_url, created_at)
SELECT id, r2_key, filename, 'image/webp', size, width, height, alt, old_src, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM assets WHERE true
ON CONFLICT(id) DO NOTHING;

WITH
assets AS (
  SELECT id, '/media/' || r2_key AS url, source_url, width, height FROM media
  WHERE deleted_at IS NULL AND source_url LIKE '/static/photos/%' AND r2_key LIKE 'uploads/2026/12/%'
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc FROM pages
  WHERE deleted_at IS NULL AND instr(draft_json, '/static/photos/') > 0
  UNION ALL
  SELECT id, title, 'publish', published_json FROM pages
  WHERE deleted_at IS NULL AND status = 'published' AND instr(published_json, '/static/photos/') > 0
),
matches AS (
  SELECT d.id, d.action, ref.path AS image_path, ref.fullkey AS src_path, a.id AS media_id, a.url, a.width, a.height,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN assets a ON a.source_url = ref.atom
  WHERE ref.key = 'src' AND ref.type = 'text'
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
assets AS (
  SELECT id, '/media/' || r2_key AS url, source_url, width, height FROM media
  WHERE deleted_at IS NULL AND source_url LIKE '/static/photos/%' AND r2_key LIKE 'uploads/2026/12/%'
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc FROM pages
  WHERE deleted_at IS NULL AND instr(draft_json, '/static/photos/') > 0
  UNION ALL
  SELECT id, title, 'publish', published_json FROM pages
  WHERE deleted_at IS NULL AND status = 'published' AND instr(published_json, '/static/photos/') > 0
),
matches AS (
  SELECT d.id, d.action, ref.path AS image_path, ref.fullkey AS src_path, a.id AS media_id, a.url, a.width, a.height,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN assets a ON a.source_url = ref.atom
  WHERE ref.key = 'src' AND ref.type = 'text'
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action,
    json_set(p.doc, m.src_path, m.url, m.image_path || '.mediaId', m.media_id,
      m.image_path || '.width', m.width, m.image_path || '.height', m.height),
    m.position
  FROM patched p JOIN matches m ON m.id = p.id AND m.action = p.action AND m.position = p.position + 1
),
latest AS (
  SELECT p.id, p.action, p.doc FROM patched p
  WHERE p.position > 0
    AND NOT EXISTS (SELECT 1 FROM matches m WHERE m.id = p.id AND m.action = p.action AND m.position = p.position + 1)
)
UPDATE pages
SET draft_json = coalesce((SELECT doc FROM latest WHERE id = pages.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM latest WHERE id = pages.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM latest);

WITH
assets AS (
  SELECT id, '/media/' || r2_key AS url, source_url, width, height FROM media
  WHERE deleted_at IS NULL AND source_url LIKE '/static/photos/%' AND r2_key LIKE 'uploads/2026/12/%'
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc FROM entries
  WHERE deleted_at IS NULL AND instr(draft_json, '/static/photos/') > 0
  UNION ALL
  SELECT id, title, 'publish', published_json FROM entries
  WHERE deleted_at IS NULL AND status = 'published' AND instr(published_json, '/static/photos/') > 0
),
matches AS (
  SELECT d.id, d.action, ref.path AS image_path, ref.fullkey AS src_path, a.id AS media_id, a.url, a.width, a.height,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN assets a ON a.source_url = ref.atom
  WHERE ref.key = 'src' AND ref.type = 'text'
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'entry', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
assets AS (
  SELECT id, '/media/' || r2_key AS url, source_url, width, height FROM media
  WHERE deleted_at IS NULL AND source_url LIKE '/static/photos/%' AND r2_key LIKE 'uploads/2026/12/%'
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc FROM entries
  WHERE deleted_at IS NULL AND instr(draft_json, '/static/photos/') > 0
  UNION ALL
  SELECT id, title, 'publish', published_json FROM entries
  WHERE deleted_at IS NULL AND status = 'published' AND instr(published_json, '/static/photos/') > 0
),
matches AS (
  SELECT d.id, d.action, ref.path AS image_path, ref.fullkey AS src_path, a.id AS media_id, a.url, a.width, a.height,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN assets a ON a.source_url = ref.atom
  WHERE ref.key = 'src' AND ref.type = 'text'
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action,
    json_set(p.doc, m.src_path, m.url, m.image_path || '.mediaId', m.media_id,
      m.image_path || '.width', m.width, m.image_path || '.height', m.height),
    m.position
  FROM patched p JOIN matches m ON m.id = p.id AND m.action = p.action AND m.position = p.position + 1
),
latest AS (
  SELECT p.id, p.action, p.doc FROM patched p
  WHERE p.position > 0
    AND NOT EXISTS (SELECT 1 FROM matches m WHERE m.id = p.id AND m.action = p.action AND m.position = p.position + 1)
)
UPDATE entries
SET draft_json = coalesce((SELECT doc FROM latest WHERE id = entries.id AND action = 'save'), draft_json),
    published_json = coalesce((SELECT doc FROM latest WHERE id = entries.id AND action = 'publish'), published_json),
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE id IN (SELECT id FROM latest);
