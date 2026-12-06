---
description: How to add new images to the website, with rules for real vs sample images
---

## Add Image Workflow

### Step 1: Determine image type
- **Real image** (uploaded by user/owner): Use directly, NO label needed
- **AI-generated / sample image**: MUST add "Ảnh mẫu" badge

### Step 2: Place image in correct location
All images go to `/public/images/`. Use `.png` or `.webp` format.

### Step 3: Add to HTML
For real images:
```html
<img src="/images/your-image.png" alt="Mô tả chi tiết" class="gallery-img" loading="lazy" />
```

For sample/AI images:
```html
<div class="gallery-item">
  <img src="/images/your-image.png" alt="Mô tả chi tiết" class="gallery-img" loading="lazy" />
  <span class="sample-badge">Ảnh mẫu</span>
  <div class="gallery-caption">
    <h4>Tiêu đề</h4>
    <p>Mô tả</p>
  </div>
</div>
```

### Step 4: Không bao giờ thay ảnh thật bằng ảnh AI
Ảnh thật hiện có: `that-hop-mo-*` (hộp mở), `that-tui-hop-lo-*` (túi + hộp + lọ), `that-lo-*` (cắt từ ảnh hộp mở:
lọ trong hộp) — không gắn nhãn. Ảnh AI (`vong-doi-*`, `vien-nang-dong-*`) luôn có nhãn "Ảnh mẫu".
Khi Bố gửi ảnh chụp thật thì thay ảnh AI tương ứng và gỡ nhãn. Ảnh thật thì không bao giờ được thay bằng ảnh AI.
Mọi file trong `public/images/` phải được dùng ở đâu đó (test e2e kiểm); ảnh thôi dùng thì xóa (lịch sử git vẫn giữ).

### Step 5: Deploy
Follow the /deploy workflow to push changes.
