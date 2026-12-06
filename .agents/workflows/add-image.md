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
Đến 06/12/2026 website chưa có ảnh thật nào: `product-cordyceps.png` (ảnh hero) là **ảnh AI** (anh Kha xác nhận)
nên phải gắn nhãn "Ảnh mẫu". Khi Bố gửi ảnh chụp lọ thật thì thay vào và gỡ nhãn.
Ảnh thật thì không bao giờ được thay bằng ảnh AI.

### Step 5: Deploy
Follow the /deploy workflow to push changes.
