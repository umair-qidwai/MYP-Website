-- Repoint Wix image and video URLs to copies served by this site.
-- Preserve the original page versions in the revision history.

WITH
media_urls(wix_url, local_url) AS (VALUES
  ('https://static.wixstatic.com/media/41d000_ca57e88dc6da5d5658f32cd26685b473.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_e6003e658516442ca0ee-41d000-ca57e88dc6da5d5658f32cd26685b473.jpg'),
  ('https://static.wixstatic.com/media/86b002_6de5d1c73c42454f9063efdcff3d2ac1~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_0f0b7abdc3624c89a483-86b002-6de5d1c73c42454f9063efdcff3d2ac1.png'),
  ('https://static.wixstatic.com/media/86b002_7435ead55cfa490198630266a550a744~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_17efdf939d8e4d1896da-86b002-7435ead55cfa490198630266a550a744.png'),
  ('https://static.wixstatic.com/media/86b002_8070ae9ea2004e159c45008bb583fa7d~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_b1984fef299c4b3d83b7-86b002-8070ae9ea2004e159c45008bb583fa7d.png'),
  ('https://static.wixstatic.com/media/86b002_c0f4d5b38bd34e2e882616b9d9106b36~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_d8691fd4a8ea4d4386b6-86b002-c0f4d5b38bd34e2e882616b9d9106b36.png'),
  ('https://static.wixstatic.com/media/86b002_f15d58fcf891467e86cbfd1f3fcf9c50~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_b14ce9219a7a45be8559-86b002-f15d58fcf891467e86cbfd1f3fcf9c50.png'),
  ('https://static.wixstatic.com/media/be0c83_0ac439c3947c42cea1f43cb4a885e393~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5230f2d7ca8d42708f14-be0c83-0ac439c3947c42cea1f43cb4a885e393.jpg'),
  ('https://static.wixstatic.com/media/be0c83_0f80d0e0b3ff4cf695eb96cf7575a4f0~mv1.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_df7a327be7b04bc2ac89-be0c83-0f80d0e0b3ff4cf695eb96cf7575a4f0-mv1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_23609810f3b24ff683625a5066af346f~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_2ecf24f04b304ae4989d-be0c83-23609810f3b24ff683625a5066af346f.png'),
  ('https://static.wixstatic.com/media/be0c83_25acfa5e6c4a4626b7dc2a4b26f8a71e~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_ee159f3cba6d46c0a460-be0c83-25acfa5e6c4a4626b7dc2a4b26f8a71e.png'),
  ('https://static.wixstatic.com/media/be0c83_2ae19d28620b4f6e8f37cda6b814aeb6~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_8345f0f8b54940a99792-be0c83-2ae19d28620b4f6e8f37cda6b814aeb6.jpg'),
  ('https://static.wixstatic.com/media/be0c83_2f646cdd51fd4b719a315a826a8c4f3d~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_2a65474315d1433991cd-be0c83-2f646cdd51fd4b719a315a826a8c4f3d.jpg'),
  ('https://static.wixstatic.com/media/be0c83_3ac1afae147f43658231f315030f3115f000.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_f8c3318104064b9897ac-be0c83-3ac1afae147f43658231f315030f3115f000.jpg'),
  ('https://static.wixstatic.com/media/be0c83_3c7f02edfb2440a5be815cc4403b6630~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_8eb75688c476478dbe61-be0c83-3c7f02edfb2440a5be815cc4403b6630.png'),
  ('https://static.wixstatic.com/media/be0c83_46aba35721704e998eb4faa592d691a1~mv2.jpeg/v1/fit/w_2400,h_2400,q_90/file.jpeg', '/media/imported/2026/10/m_ed15a39634444b759936-be0c83-46aba35721704e998eb4faa592d691a1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_56daeafe3ed8450f87a8347edfb85aaf~mv2.jpg/v1/crop/x_0,y_73,w_1292,h_455/fill/w_1292,h_455,al_c,q_90/file.jpg', '/static/photos/hilltop-sustainability-banner.webp'),
  ('https://static.wixstatic.com/media/be0c83_659d1ec7446349fe91a284aee3e1a922~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_0e9afbbb085c461e8543-be0c83-659d1ec7446349fe91a284aee3e1a922.png'),
  ('https://static.wixstatic.com/media/be0c83_6b971abdc65648e29cb376ae01c2029a~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg'),
  ('https://static.wixstatic.com/media/be0c83_81c8245934a1440ba2386a34f21dd396f000.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_cc7841e7b86b4ae68a9e-be0c83-81c8245934a1440ba2386a34f21dd396f000.jpg'),
  ('https://static.wixstatic.com/media/be0c83_91681a2af87545dbb8a36fa3bff73821~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_68d67d2cf0ef42a6861e-be0c83-91681a2af87545dbb8a36fa3bff73821.jpg'),
  ('https://static.wixstatic.com/media/be0c83_9e46b8684f184d09b4701e90b1f62ba9~mv2.jpg/v1/crop/x_2,y_0,w_861,h_166/fill/w_861,h_166,al_c,q_90/file.jpg', '/static/photos/covid-response-banner.webp'),
  ('https://static.wixstatic.com/media/be0c83_a90aa6f1fc154528a76ce26bcd5ede16~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_f8739d36d25940ecaa90-be0c83-a90aa6f1fc154528a76ce26bcd5ede16.png'),
  ('https://static.wixstatic.com/media/be0c83_bf807bc27f764519a8c7eeb78d900cb1~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_256009f789604e4e810d-be0c83-bf807bc27f764519a8c7eeb78d900cb1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_ca2dfbb6e0304571a55b011f34ae2497~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_c25adeaf6d134c35a56e-be0c83-ca2dfbb6e0304571a55b011f34ae2497.jpg'),
  ('https://static.wixstatic.com/media/be0c83_d459813e06b248cfa77b75a8ebd9c9a5~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_1789a27936724dbc9308-be0c83-d459813e06b248cfa77b75a8ebd9c9a5.jpg'),
  ('https://static.wixstatic.com/media/be0c83_de6ee240975f43628b54f84f2a5fd75c~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_552c4002f7f94cd4a2c8-be0c83-de6ee240975f43628b54f84f2a5fd75c.png'),
  ('https://static.wixstatic.com/media/be0c83_ded71d15476c464abcf8c3fdda317c11~mv2.jpg/v1/crop/x_400,y_0,w_491,h_491/fill/w_491,h_491,al_c,q_90/file.jpg', '/static/photos/collaborators-archive.webp'),
  ('https://static.wixstatic.com/media/be0c83_e0e76d42ce4742ca8173d30017fd62a4~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_23cb16a517774f129273-be0c83-e0e76d42ce4742ca8173d30017fd62a4.jpg'),
  ('https://static.wixstatic.com/media/be0c83_e4da28608b234948a2ffef1a45aa70f8~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5907d56d8986426f9ccf-be0c83-e4da28608b234948a2ffef1a45aa70f8.jpg'),
  ('https://static.wixstatic.com/media/be0c83_e9a43d72d56d454391735327dbd331ce~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_e21a0469f56f4b7180ee-be0c83-e9a43d72d56d454391735327dbd331ce.png'),
  ('https://static.wixstatic.com/media/be0c83_f0cf5189b9c94990b9b23b2982ae6ad3~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_cced9b883fab4c938414-be0c83-f0cf5189b9c94990b9b23b2982ae6ad3.jpg'),
  ('https://static.wixstatic.com/media/be0c83_fabc5b735ceb436bb144e0290d7c4914~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_17ff545eaa104e14922a-be0c83-fabc5b735ceb436bb144e0290d7c4914.png'),
  ('https://static.wixstatic.com/media/be0c83_fe2cc44be6bf400c813a0d46adf9794f~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5cf7443f3b3847009267-be0c83-fe2cc44be6bf400c813a0d46adf9794f.jpg'),
  ('https://video.wixstatic.com/video/be0c83_3ac1afae147f43658231f315030f3115/720p/mp4/file.mp4', '/media/imported/2026/10/m_6fbd8e3f37be4ce69d44-be0c83-3ac1afae147f43658231f315030f3115.mp4'),
  ('https://video.wixstatic.com/video/be0c83_81c8245934a1440ba2386a34f21dd396/720p/mp4/file.mp4', '/media/imported/2026/10/m_5f2b3de3a3bf4f6387f1-be0c83-81c8245934a1440ba2386a34f21dd396.mp4')
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc
  FROM pages WHERE deleted_at IS NULL AND path IN ('', 'awards', 'cjl-dropoff-locations', 'collaborators', 'covid-19-response-center', 'get-involved', 'hilltopsustainability', 'local-chapters-1', 'my-community-cafe', 'news-coverage', 'siblings', 'wellnessresources')
  UNION ALL
  SELECT id, title, 'publish', published_json
  FROM pages WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND path IN ('', 'awards', 'cjl-dropoff-locations', 'collaborators', 'covid-19-response-center', 'get-involved', 'hilltopsustainability', 'local-chapters-1', 'my-community-cafe', 'news-coverage', 'siblings', 'wellnessresources')
),
matches AS (
  SELECT d.id, d.action, ref.fullkey AS json_path, m.local_url,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN media_urls m ON m.wix_url = ref.atom
  WHERE ref.type = 'text' AND ref.key IN ('src', 'url')
)
INSERT INTO revisions (entity_type, entity_id, action, data_json, title, created_at)
SELECT 'page', d.id, d.action, d.doc, d.title, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM documents d
WHERE EXISTS (SELECT 1 FROM matches m WHERE m.id = d.id AND m.action = d.action);

WITH RECURSIVE
media_urls(wix_url, local_url) AS (VALUES
  ('https://static.wixstatic.com/media/41d000_ca57e88dc6da5d5658f32cd26685b473.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_e6003e658516442ca0ee-41d000-ca57e88dc6da5d5658f32cd26685b473.jpg'),
  ('https://static.wixstatic.com/media/86b002_6de5d1c73c42454f9063efdcff3d2ac1~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_0f0b7abdc3624c89a483-86b002-6de5d1c73c42454f9063efdcff3d2ac1.png'),
  ('https://static.wixstatic.com/media/86b002_7435ead55cfa490198630266a550a744~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_17efdf939d8e4d1896da-86b002-7435ead55cfa490198630266a550a744.png'),
  ('https://static.wixstatic.com/media/86b002_8070ae9ea2004e159c45008bb583fa7d~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_b1984fef299c4b3d83b7-86b002-8070ae9ea2004e159c45008bb583fa7d.png'),
  ('https://static.wixstatic.com/media/86b002_c0f4d5b38bd34e2e882616b9d9106b36~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_d8691fd4a8ea4d4386b6-86b002-c0f4d5b38bd34e2e882616b9d9106b36.png'),
  ('https://static.wixstatic.com/media/86b002_f15d58fcf891467e86cbfd1f3fcf9c50~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_b14ce9219a7a45be8559-86b002-f15d58fcf891467e86cbfd1f3fcf9c50.png'),
  ('https://static.wixstatic.com/media/be0c83_0ac439c3947c42cea1f43cb4a885e393~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5230f2d7ca8d42708f14-be0c83-0ac439c3947c42cea1f43cb4a885e393.jpg'),
  ('https://static.wixstatic.com/media/be0c83_0f80d0e0b3ff4cf695eb96cf7575a4f0~mv1.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_df7a327be7b04bc2ac89-be0c83-0f80d0e0b3ff4cf695eb96cf7575a4f0-mv1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_23609810f3b24ff683625a5066af346f~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_2ecf24f04b304ae4989d-be0c83-23609810f3b24ff683625a5066af346f.png'),
  ('https://static.wixstatic.com/media/be0c83_25acfa5e6c4a4626b7dc2a4b26f8a71e~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_ee159f3cba6d46c0a460-be0c83-25acfa5e6c4a4626b7dc2a4b26f8a71e.png'),
  ('https://static.wixstatic.com/media/be0c83_2ae19d28620b4f6e8f37cda6b814aeb6~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_8345f0f8b54940a99792-be0c83-2ae19d28620b4f6e8f37cda6b814aeb6.jpg'),
  ('https://static.wixstatic.com/media/be0c83_2f646cdd51fd4b719a315a826a8c4f3d~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_2a65474315d1433991cd-be0c83-2f646cdd51fd4b719a315a826a8c4f3d.jpg'),
  ('https://static.wixstatic.com/media/be0c83_3ac1afae147f43658231f315030f3115f000.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_f8c3318104064b9897ac-be0c83-3ac1afae147f43658231f315030f3115f000.jpg'),
  ('https://static.wixstatic.com/media/be0c83_3c7f02edfb2440a5be815cc4403b6630~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_8eb75688c476478dbe61-be0c83-3c7f02edfb2440a5be815cc4403b6630.png'),
  ('https://static.wixstatic.com/media/be0c83_46aba35721704e998eb4faa592d691a1~mv2.jpeg/v1/fit/w_2400,h_2400,q_90/file.jpeg', '/media/imported/2026/10/m_ed15a39634444b759936-be0c83-46aba35721704e998eb4faa592d691a1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_56daeafe3ed8450f87a8347edfb85aaf~mv2.jpg/v1/crop/x_0,y_73,w_1292,h_455/fill/w_1292,h_455,al_c,q_90/file.jpg', '/static/photos/hilltop-sustainability-banner.webp'),
  ('https://static.wixstatic.com/media/be0c83_659d1ec7446349fe91a284aee3e1a922~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_0e9afbbb085c461e8543-be0c83-659d1ec7446349fe91a284aee3e1a922.png'),
  ('https://static.wixstatic.com/media/be0c83_6b971abdc65648e29cb376ae01c2029a~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg'),
  ('https://static.wixstatic.com/media/be0c83_81c8245934a1440ba2386a34f21dd396f000.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_cc7841e7b86b4ae68a9e-be0c83-81c8245934a1440ba2386a34f21dd396f000.jpg'),
  ('https://static.wixstatic.com/media/be0c83_91681a2af87545dbb8a36fa3bff73821~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_68d67d2cf0ef42a6861e-be0c83-91681a2af87545dbb8a36fa3bff73821.jpg'),
  ('https://static.wixstatic.com/media/be0c83_9e46b8684f184d09b4701e90b1f62ba9~mv2.jpg/v1/crop/x_2,y_0,w_861,h_166/fill/w_861,h_166,al_c,q_90/file.jpg', '/static/photos/covid-response-banner.webp'),
  ('https://static.wixstatic.com/media/be0c83_a90aa6f1fc154528a76ce26bcd5ede16~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_f8739d36d25940ecaa90-be0c83-a90aa6f1fc154528a76ce26bcd5ede16.png'),
  ('https://static.wixstatic.com/media/be0c83_bf807bc27f764519a8c7eeb78d900cb1~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_256009f789604e4e810d-be0c83-bf807bc27f764519a8c7eeb78d900cb1.jpg'),
  ('https://static.wixstatic.com/media/be0c83_ca2dfbb6e0304571a55b011f34ae2497~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_c25adeaf6d134c35a56e-be0c83-ca2dfbb6e0304571a55b011f34ae2497.jpg'),
  ('https://static.wixstatic.com/media/be0c83_d459813e06b248cfa77b75a8ebd9c9a5~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_1789a27936724dbc9308-be0c83-d459813e06b248cfa77b75a8ebd9c9a5.jpg'),
  ('https://static.wixstatic.com/media/be0c83_de6ee240975f43628b54f84f2a5fd75c~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_552c4002f7f94cd4a2c8-be0c83-de6ee240975f43628b54f84f2a5fd75c.png'),
  ('https://static.wixstatic.com/media/be0c83_ded71d15476c464abcf8c3fdda317c11~mv2.jpg/v1/crop/x_400,y_0,w_491,h_491/fill/w_491,h_491,al_c,q_90/file.jpg', '/static/photos/collaborators-archive.webp'),
  ('https://static.wixstatic.com/media/be0c83_e0e76d42ce4742ca8173d30017fd62a4~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_23cb16a517774f129273-be0c83-e0e76d42ce4742ca8173d30017fd62a4.jpg'),
  ('https://static.wixstatic.com/media/be0c83_e4da28608b234948a2ffef1a45aa70f8~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5907d56d8986426f9ccf-be0c83-e4da28608b234948a2ffef1a45aa70f8.jpg'),
  ('https://static.wixstatic.com/media/be0c83_e9a43d72d56d454391735327dbd331ce~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_e21a0469f56f4b7180ee-be0c83-e9a43d72d56d454391735327dbd331ce.png'),
  ('https://static.wixstatic.com/media/be0c83_f0cf5189b9c94990b9b23b2982ae6ad3~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_cced9b883fab4c938414-be0c83-f0cf5189b9c94990b9b23b2982ae6ad3.jpg'),
  ('https://static.wixstatic.com/media/be0c83_fabc5b735ceb436bb144e0290d7c4914~mv2.png/v1/fit/w_2400,h_2400,q_90/file.png', '/media/imported/2026/10/m_17ff545eaa104e14922a-be0c83-fabc5b735ceb436bb144e0290d7c4914.png'),
  ('https://static.wixstatic.com/media/be0c83_fe2cc44be6bf400c813a0d46adf9794f~mv2.jpg/v1/fit/w_2400,h_2400,q_90/file.jpg', '/media/imported/2026/10/m_5cf7443f3b3847009267-be0c83-fe2cc44be6bf400c813a0d46adf9794f.jpg'),
  ('https://video.wixstatic.com/video/be0c83_3ac1afae147f43658231f315030f3115/720p/mp4/file.mp4', '/media/imported/2026/10/m_6fbd8e3f37be4ce69d44-be0c83-3ac1afae147f43658231f315030f3115.mp4'),
  ('https://video.wixstatic.com/video/be0c83_81c8245934a1440ba2386a34f21dd396/720p/mp4/file.mp4', '/media/imported/2026/10/m_5f2b3de3a3bf4f6387f1-be0c83-81c8245934a1440ba2386a34f21dd396.mp4')
),
documents AS (
  SELECT id, title, 'save' AS action, draft_json AS doc
  FROM pages WHERE deleted_at IS NULL AND path IN ('', 'awards', 'cjl-dropoff-locations', 'collaborators', 'covid-19-response-center', 'get-involved', 'hilltopsustainability', 'local-chapters-1', 'my-community-cafe', 'news-coverage', 'siblings', 'wellnessresources')
  UNION ALL
  SELECT id, title, 'publish', published_json
  FROM pages WHERE deleted_at IS NULL AND status = 'published' AND published_json IS NOT NULL
    AND path IN ('', 'awards', 'cjl-dropoff-locations', 'collaborators', 'covid-19-response-center', 'get-involved', 'hilltopsustainability', 'local-chapters-1', 'my-community-cafe', 'news-coverage', 'siblings', 'wellnessresources')
),
matches AS (
  SELECT d.id, d.action, ref.fullkey AS json_path, m.local_url,
    row_number() OVER (PARTITION BY d.id, d.action ORDER BY ref.fullkey) AS position
  FROM documents d
  CROSS JOIN json_tree(d.doc) ref
  JOIN media_urls m ON m.wix_url = ref.atom
  WHERE ref.type = 'text' AND ref.key IN ('src', 'url')
),
patched AS (
  SELECT d.id, d.action, d.doc, 0 AS position FROM documents d
  UNION ALL
  SELECT p.id, p.action, json_replace(p.doc, m.json_path, m.local_url), m.position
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
