# พจนานุกรม UI Design

สรุป 108 รูปแบบจาก [UI Design Dictionary](https://ui-design-dictionary.pages.dev/) โดยตรวจทั้งโหมด JA และ EN และรายละเอียดของแต่ละรายการ ข้อความด้านล่างเรียบเรียงใหม่และตัวอย่างโค้ดเขียนขึ้นเพื่ออธิบาย ไม่ใช่โค้ดจากเว็บไซต์ต้นทาง รายการต่าง ๆ เปิดเป็นหน้าต่างรายละเอียดภายในหน้าเดียว ไม่ได้มี URL หน้าศัพท์แยก

ตัวอย่างเป็น HTML/CSS แบบย่อ แต่ละตัวอย่างแยกจากกันและปรับใช้ได้ตามบริบท สถานะที่ต้องอาศัย JavaScript หรือเซิร์ฟเวอร์เป็นเพียงภาพประกอบ ไม่ได้ทำงานครบ เช่น การเปิดปิดด้วยปุ่ม การค้นหา การลาก การโหลดข้อมูล การตรวจสอบ หรือการบันทึกข้อมูล การนำไปใช้จริงควรเพิ่มพฤติกรรม การจัดการโฟกัส การเข้าถึงด้วยคีย์บอร์ด และการเชื่อมต่อข้อมูลตามความเหมาะสม

## Navigation

### Hamburger Menu
**ความหมาย:** ปุ่มไอคอนสามขีดสำหรับเปิดเมนูนำทาง  
**ใช้เมื่อ:** พื้นที่หน้าจอแคบและมีลิงก์นำทางหลายรายการ
```html
<button type="button" aria-label="เปิดเมนู" aria-expanded="false" aria-controls="menu">☰</button>
<nav id="menu" hidden><a href="/about">เกี่ยวกับ</a></nav>
```

### Tab Bar
**ความหมาย:** แถบนำทางระหว่างส่วนหลัก มักอยู่ด้านล่างของแอป  
**ใช้เมื่อ:** แอปมีส่วนหลักประมาณ 3–5 ส่วน
```html
<nav aria-label="เมนูหลัก" style="position:fixed;bottom:0;display:flex;gap:1rem;background:white">
  <a href="/home" aria-current="page">หน้าหลัก</a><a href="/search">ค้นหา</a><a href="/profile">โปรไฟล์</a>
</nav>
```

### Breadcrumb
**ความหมาย:** เส้นทางลำดับชั้นที่บอกตำแหน่งหน้าปัจจุบัน  
**ใช้เมื่อ:** เว็บไซต์มีหลายระดับและผู้ใช้ควรกลับไปยังหน้าระดับบนได้
```html
<nav aria-label="เส้นทาง"><a href="/">หน้าแรก</a> / <a href="/products">สินค้า</a> / <span aria-current="page">รองเท้า</span></nav>
```

### Sidebar Navigation
**ความหมาย:** เมนูนำทางที่วางไว้ด้านข้างของเนื้อหา  
**ใช้เมื่อ:** หน้าจอเดสก์ท็อปหรือระบบจัดการมีเมนูจำนวนมาก
```html
<div style="display:flex;gap:1rem"><nav aria-label="เมนูจัดการ" style="width:12rem"><a href="/reports">รายงาน</a></nav><main>เนื้อหาหลัก</main></div>
```

### Mega Menu
**ความหมาย:** เมนูขนาดใหญ่ที่จัดลิงก์เป็นกลุ่ม  
**ใช้เมื่อ:** เว็บไซต์มีหมวดสินค้าหรือบริการจำนวนมาก
```html
<details><summary>สินค้า</summary><nav aria-label="หมวดสินค้า" style="display:flex;gap:2rem"><div><strong>เสื้อผ้า</strong><p><a href="/shirts">เสื้อ</a></p></div><div><strong>รองเท้า</strong><p><a href="/shoes">รองเท้าทั้งหมด</a></p></div></nav></details>
```

### Pagination
**ความหมาย:** การแบ่งรายการออกเป็นหน้าและมีลิงก์สำหรับเปลี่ยนหน้า  
**ใช้เมื่อ:** แสดงผลค้นหาหรือรายการสินค้าจำนวนมาก
```html
<nav aria-label="หน้าผลลัพธ์"><a href="?page=1" aria-current="page">1</a> <a href="?page=2">2</a> <a href="?page=2">ถัดไป</a></nav>
```

### Infinite Scroll
**ความหมาย:** โหลดรายการเพิ่มเมื่อเลื่อนใกล้ท้ายเนื้อหา  
**ใช้เมื่อ:** ดูฟีดหรือแกลเลอรีต่อเนื่อง
```html
<section aria-label="ฟีด"><article>รายการแรก</article><div id="load-more-marker"></div><button type="button">โหลดเพิ่ม</button></section>
```

### Sticky Header
**ความหมาย:** ส่วนหัวที่คงอยู่ด้านบนขณะเลื่อนหน้า  
**ใช้เมื่อ:** ต้องการให้เข้าถึงเมนูได้ตลอด
```html
<header style="position:sticky;top:0;background:white;z-index:1"><nav><a href="/">หน้าหลัก</a></nav></header>
```

### Drawer
**ความหมาย:** แผงที่เปิดเข้ามาจากขอบหน้าจอ  
**ใช้เมื่อ:** แสดงเมนูหรือตัวกรองบนหน้าจอมือถือ
```html
<button type="button" aria-expanded="false" aria-controls="drawer">ตัวกรอง</button>
<aside id="drawer" hidden style="position:fixed;right:0;top:0;height:100vh;background:white">ตัวเลือกตัวกรอง</aside>
```

### Command Palette
**ความหมาย:** ช่องค้นหาคำสั่งและการทำงานแบบรวมศูนย์  
**ใช้เมื่อ:** แอปมีฟังก์ชันมากและผู้ใช้ต้องการทำงานอย่างรวดเร็ว
```html
<div role="dialog" aria-label="ค้นหาคำสั่ง"><label>คำสั่ง <input type="search" placeholder="ค้นหาคำสั่ง"></label><ul><li><button type="button">สร้างไฟล์</button></li></ul></div>
```

### Segmented Control
**ความหมาย:** กลุ่มตัวเลือกติดกันที่เลือกได้หนึ่งค่า  
**ใช้เมื่อ:** สลับมุมมองหรือตัวกรองจำนวนน้อย
```html
<fieldset style="display:flex"><legend>ช่วงเวลา</legend><label><input type="radio" name="period" checked>วัน</label><label><input type="radio" name="period">สัปดาห์</label></fieldset>
```

### Tabs
**ความหมาย:** ตัวเลือกสำหรับสลับพื้นที่เนื้อหาที่เกี่ยวข้องในหน้าเดียว  
**ใช้เมื่อ:** มีมุมมองหลายส่วนที่อยู่ในบริบทเดียวกัน
```html
<div role="tablist" aria-label="ข้อมูลบัญชี"><button role="tab" aria-selected="true" aria-controls="profile">โปรไฟล์</button><button role="tab" aria-selected="false" tabindex="-1">การตั้งค่า</button></div>
<section role="tabpanel" id="profile">ข้อมูลโปรไฟล์</section>
```

### Stepper / Wizard
**ความหมาย:** ตัวบอกลำดับขั้นในกระบวนการหลายขั้นตอน  
**ใช้เมื่อ:** สมัครสมาชิก ชำระเงิน หรือเริ่มใช้งาน
```html
<nav aria-label="ขั้นตอน"><ol style="display:flex;gap:2rem"><li aria-current="step">ข้อมูล</li><li>ตรวจสอบ</li><li>เสร็จสิ้น</li></ol></nav>
```

### Anchor Navigation
**ความหมาย:** ลิงก์ที่นำไปยังส่วนต่าง ๆ ภายในหน้า  
**ใช้เมื่อ:** หน้าเนื้อหายาว เช่น คู่มือหรือหน้าแนะนำสินค้า
```html
<nav><a href="#details">รายละเอียด</a></nav><section id="details"><h2>รายละเอียด</h2></section>
```

## Layout

### Grid Layout
**ความหมาย:** จัดเนื้อหาเป็นช่องตารางที่มีระยะสม่ำเสมอ  
**ใช้เมื่อ:** แสดงสินค้า การ์ด หรือแดชบอร์ด
```html
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:1rem"><article>หนึ่ง</article><article>สอง</article></div>
```

### Masonry Layout
**ความหมาย:** จัดรายการที่สูงต่างกันเป็นแนวคล้ายการเรียงอิฐ  
**ใช้เมื่อ:** แสดงภาพหรือการ์ดที่มีความสูงไม่เท่ากัน
```html
<div style="columns:2;column-gap:1rem"><article style="break-inside:avoid">ภาพแนวตั้ง</article><article style="break-inside:avoid">ภาพแนวนอน</article></div>
```

### Card Layout
**ความหมาย:** แบ่งข้อมูลออกเป็นการ์ดแต่ละหน่วย  
**ใช้เมื่อ:** แสดงรายการสินค้า บทความ หรือผู้ใช้
```html
<article style="border:1px solid #aaa;border-radius:.5rem;padding:1rem"><h3>บทความ</h3><p>คำอธิบายสั้น ๆ</p><a href="/article">อ่านต่อ</a></article>
```

### Split Screen
**ความหมาย:** แบ่งพื้นที่หน้าจอเป็นสองส่วนสำหรับเนื้อหาต่างกัน  
**ใช้เมื่อ:** เปรียบเทียบข้อมูลหรือแสดงรายการคู่กับรายละเอียด
```html
<div style="display:flex;flex-wrap:wrap"><section style="flex:1 1 16rem">รายการ</section><section style="flex:1 1 16rem">รายละเอียด</section></div>
```

### Hero Section
**ความหมาย:** ส่วนเด่นด้านบนที่รวมข้อความ ภาพ และคำกระตุ้นการตัดสินใจ  
**ใช้เมื่อ:** หน้าแรกหรือหน้าแนะนำผลิตภัณฑ์
```html
<section style="padding:4rem 1rem;background:#dcecff"><h1>จัดการงานได้ง่ายขึ้น</h1><p>รวมงานไว้ในที่เดียว</p><a href="/start">เริ่มต้น</a></section>
```

### Bento Grid
**ความหมาย:** ตารางที่ใช้ช่องขนาดต่างกันเพื่อเน้นข้อมูลแต่ละชิ้น  
**ใช้เมื่อ:** แสดงคุณสมบัติผลิตภัณฑ์หรือข้อมูลแดชบอร์ด
```html
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem"><article style="grid-column:span 2">คุณสมบัติหลัก</article><article>ข้อดี A</article><article>ข้อดี B</article></div>
```

### Holy Grail Layout
**ความหมาย:** โครงหน้าที่มีหัว ท้าย และเนื้อหาสามคอลัมน์  
**ใช้เมื่อ:** หน้าเว็บข่าวหรือบล็อกที่มีแถบข้างสองด้าน
```html
<header>ส่วนหัว</header><div style="display:flex;gap:1rem"><nav>เมนู</nav><main style="flex:1">เนื้อหา</main><aside>ข้อมูลเพิ่มเติม</aside></div><footer>ส่วนท้าย</footer>
```

### Full Bleed
**ความหมาย:** เนื้อหาที่ขยายเต็มความกว้างหน้าจอ  
**ใช้เมื่อ:** ต้องการเน้นภาพหรือวิดีโอให้เต็มพื้นที่
```html
<section style="width:100%;background:#345;color:white;padding:3rem 0"><h2>ภาพเต็มความกว้าง</h2></section>
```

### Sticky Sidebar
**ความหมาย:** แถบข้างที่ติดอยู่ในตำแหน่งขณะเลื่อนเนื้อหา  
**ใช้เมื่อ:** แสดงสารบัญหรือปุ่มซื้อข้างบทความและสินค้า
```html
<div style="display:flex;align-items:flex-start;gap:1rem"><aside style="position:sticky;top:1rem"><a href="#chapter">สารบัญ</a></aside><main id="chapter">บทความ</main></div>
```

## Forms & Input

### Text Field
**ความหมาย:** ช่องรับข้อความบรรทัดเดียว  
**ใช้เมื่อ:** รับชื่อ อีเมล หรือข้อมูลสั้น ๆ
```html
<label for="name">ชื่อ</label><input id="name" name="name" type="text" required>
```

### Textarea
**ความหมาย:** ช่องรับข้อความหลายบรรทัด  
**ใช้เมื่อ:** รับความคิดเห็น ข้อความ หรือคำอธิบาย
```html
<label for="message">ข้อความ</label><textarea id="message" name="message" rows="4"></textarea>
```

### Select / Dropdown
**ความหมาย:** รายการตัวเลือกที่ขยายเพื่อเลือกค่า  
**ใช้เมื่อ:** เลือกประเทศ หมวดหมู่ หรือค่าหนึ่งจากหลายตัวเลือก
```html
<label for="country">ประเทศ</label><select id="country" name="country"><option value="th">ไทย</option><option value="jp">ญี่ปุ่น</option></select>
```

### Checkbox
**ความหมาย:** ตัวเลือกที่เปิดหรือปิดได้อย่างอิสระ  
**ใช้เมื่อ:** เลือกได้หลายข้อหรือขอความยินยอม
```html
<label><input type="checkbox" name="topics" value="design"> ออกแบบ</label><label><input type="checkbox" name="topics" value="code"> เขียนโค้ด</label>
```

### Radio Button
**ความหมาย:** ตัวเลือกในกลุ่มที่เลือกได้เพียงหนึ่งข้อ  
**ใช้เมื่อ:** เลือกวิธีชำระเงินหรือจัดส่ง
```html
<fieldset><legend>การจัดส่ง</legend><label><input type="radio" name="shipping" value="standard"> ปกติ</label><label><input type="radio" name="shipping" value="express"> ด่วน</label></fieldset>
```

### Toggle Switch
**ความหมาย:** ตัวสลับสถานะเปิดหรือปิด  
**ใช้เมื่อ:** ตั้งค่าที่มีสองสถานะและเปลี่ยนผลทันที
```html
<label><input type="checkbox" role="switch" name="notifications"> เปิดการแจ้งเตือน</label>
```

### Slider / Range
**ความหมาย:** ตัวเลื่อนเลือกค่าภายในช่วง  
**ใช้เมื่อ:** ปรับระดับเสียง ความสว่าง หรือช่วงราคา
```html
<label for="volume">ระดับเสียง</label><input id="volume" type="range" min="0" max="100" value="50">
```

### Date Picker
**ความหมาย:** ตัวเลือกวันที่ผ่านช่องวันที่หรือปฏิทิน  
**ใช้เมื่อ:** จองวันหรือนัดหมาย
```html
<label for="date">วันที่นัดหมาย</label><input id="date" name="date" type="date">
```

### File Upload
**ความหมาย:** ช่องให้ผู้ใช้เลือกไฟล์เพื่ออัปโหลด  
**ใช้เมื่อ:** ส่งรูปภาพหรือเอกสาร
```html
<label for="file">เลือกเอกสาร</label><input id="file" name="file" type="file" accept=".pdf">
```

### Search Bar
**ความหมาย:** ช่องกรอกคำค้นเพื่อค้นหาเนื้อหา  
**ใช้เมื่อ:** ค้นหาหรือกรองรายการในเว็บไซต์
```html
<form action="/search" role="search"><label for="q">ค้นหา</label><input id="q" name="q" type="search"><button>ค้นหา</button></form>
```

### Autocomplete
**ความหมาย:** แนะนำตัวเลือกขณะผู้ใช้พิมพ์  
**ใช้เมื่อ:** ค้นหา หรือกรอกที่อยู่และแท็ก
```html
<label for="city">เมือง</label><input id="city" list="cities"><datalist id="cities"><option value="Bangkok"><option value="Chiang Mai"></datalist>
```

### Tag Input
**ความหมาย:** ช่องเพิ่มและนำแท็กหลายรายการออก  
**ใช้เมื่อ:** ติดป้ายบทความหรือเลือกตัวกรองหลายค่า
```html
<div aria-label="แท็กที่เลือก"><span>Design <button type="button" aria-label="ลบ Design">×</button></span></div><label>เพิ่มแท็ก <input name="tag"></label>
```

### OTP Input
**ความหมาย:** ช่องกรอกรหัสใช้ครั้งเดียว มักแยกเป็นแต่ละหลัก  
**ใช้เมื่อ:** ยืนยันตัวตนหรือรหัสที่ส่งทาง SMS
```html
<label for="otp">รหัสยืนยัน 6 หลัก</label><input id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6">
```
ตัวอย่างใช้ช่องเดียวเพื่อรองรับการวางและการเติมรหัสอัตโนมัติ

### Password Strength Meter
**ความหมาย:** ตัวบอกระดับความแข็งแรงของรหัสผ่าน  
**ใช้เมื่อ:** สร้างหรือเปลี่ยนรหัสผ่าน
```html
<label for="password">รหัสผ่าน</label><input id="password" type="password"><label for="strength">ความแข็งแรง</label><meter id="strength" min="0" max="4" value="2">ปานกลาง</meter>
```

### Color Picker
**ความหมาย:** ตัวเลือกสีแบบภาพ  
**ใช้เมื่อ:** ตั้งค่าสีธีมหรือใช้ในเครื่องมือออกแบบ
```html
<label for="color">สีหลัก</label><input id="color" type="color" value="#3366cc">
```

### Inline Edit
**ความหมาย:** แก้ไขข้อมูลตรงตำแหน่งที่แสดงโดยไม่ต้องไปหน้าอื่น  
**ใช้เมื่อ:** แก้ชื่อหรือค่าในตารางอย่างรวดเร็ว
```html
<form><label for="title">ชื่อรายการ</label><input id="title" value="โครงการใหม่"><button>บันทึก</button></form>
```

### Multi-step Form
**ความหมาย:** ฟอร์มยาวที่แบ่งเป็นหลายขั้น  
**ใช้เมื่อ:** สมัครสมาชิก ตอบแบบสอบถาม หรือยื่นคำขอ
```html
<form><p>ขั้นที่ 1 จาก 2</p><label>ชื่อ <input name="name"></label><button type="button">ถัดไป</button></form>
```

## Data Display

### Table
**ความหมาย:** แสดงข้อมูลเป็นแถวและคอลัมน์  
**ใช้เมื่อ:** รายงาน ระบบจัดการ หรือข้อมูลที่ต้องเปรียบเทียบ
```html
<table><thead><tr><th scope="col">สินค้า</th><th scope="col">จำนวน</th></tr></thead><tbody><tr><td>สมุด</td><td>5</td></tr></tbody></table>
```

### List View
**ความหมาย:** แสดงรายการเรียงต่อกันในแนวตั้ง  
**ใช้เมื่อ:** รายชื่อผู้ติดต่อ อีเมล หรือรายการตั้งค่า
```html
<ul><li>รายการแรก</li><li>รายการที่สอง</li></ul>
```

### Tree View
**ความหมาย:** แสดงข้อมูลลำดับชั้นที่ขยายหรือยุบได้  
**ใช้เมื่อ:** แสดงโฟลเดอร์หรือโครงสร้างองค์กร
```html
<details><summary>โครงการ</summary><ul><li>เอกสาร</li><li>รูปภาพ</li></ul></details>
```

### Timeline
**ความหมาย:** แสดงเหตุการณ์ตามลำดับเวลา  
**ใช้เมื่อ:** ติดตามกิจกรรมหรือความคืบหน้าโครงการ
```html
<ol style="border-left:2px solid #888"><li><time datetime="2026-01-01">1 ม.ค.</time> เริ่มงาน</li><li><time datetime="2026-01-02">2 ม.ค.</time> ตรวจงาน</li></ol>
```

### Kanban Board
**ความหมาย:** กระดานแบ่งงานเป็นคอลัมน์ตามสถานะ  
**ใช้เมื่อ:** จัดการงานและติดตามขั้นตอนการทำงาน
```html
<div style="display:flex;gap:1rem"><section><h3>รอทำ</h3><article>ออกแบบหน้าแรก</article></section><section><h3>กำลังทำ</h3></section></div>
```

### Stat Card
**ความหมาย:** การ์ดที่เน้นตัวเลขสำคัญ  
**ใช้เมื่อ:** สรุปตัวชี้วัดบนแดชบอร์ด
```html
<article style="border:1px solid #ccc;padding:1rem"><h3>คำสั่งซื้อ</h3><strong style="font-size:2rem">128</strong></article>
```

### Badge
**ความหมาย:** เครื่องหมายขนาดเล็กที่บอกจำนวนหรือสถานะ  
**ใช้เมื่อ:** แสดงจำนวนข้อความที่ยังไม่ได้อ่าน
```html
<a href="/inbox">กล่องข้อความ <span style="border-radius:1rem;background:#b00;color:white;padding:.1rem .4rem" aria-label="3 ข้อความที่ยังไม่ได้อ่าน">3</span></a>
```

### Tag / Chip
**ความหมาย:** ป้ายขนาดเล็กสำหรับจัดประเภทหรือบอกสถานะ  
**ใช้เมื่อ:** แสดงหมวดหมู่ สถานะ หรือตัวกรอง
```html
<span style="display:inline-block;border-radius:1rem;background:#eee;padding:.2rem .6rem">ออกแบบ</span>
```

### Avatar
**ความหมาย:** รูปหรืออักษรย่อที่ใช้แทนผู้ใช้  
**ใช้เมื่อ:** ระบุผู้เขียน ผู้ส่งข้อความ หรือสมาชิก
```html
<span role="img" aria-label="ผู้ใช้ สมชาย" style="display:inline-grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:50%;background:#ddd">ส</span>
```

### Progress Bar
**ความหมาย:** แถบแสดงความคืบหน้าของงาน  
**ใช้เมื่อ:** อัปโหลดไฟล์หรือกรอกโปรไฟล์
```html
<label for="progress">อัปโหลด</label><progress id="progress" value="60" max="100">60%</progress>
```

### Skeleton Screen
**ความหมาย:** โครงร่างชั่วคราวที่แสดงระหว่างโหลดเนื้อหา  
**ใช้เมื่อ:** ต้องการเตรียมพื้นที่ไว้ก่อนข้อมูลจริงมาถึง
```html
<div role="status" aria-label="กำลังโหลด" style="background:#eee;padding:1rem"><div style="height:1rem;width:60%;background:#ccc"></div></div>
```

### Empty State
**ความหมาย:** ข้อความและทางเลือกที่แสดงเมื่อยังไม่มีข้อมูล  
**ใช้เมื่อ:** ยังไม่มีรายการหรือค้นหาไม่พบ
```html
<section><h2>ยังไม่มีรายการ</h2><p>สร้างรายการแรกเพื่อเริ่มต้น</p><a href="/new">สร้างรายการ</a></section>
```

### Chart / Graph
**ความหมาย:** การแสดงข้อมูลเป็นภาพ เช่น กราฟแท่งหรือเส้น  
**ใช้เมื่อ:** สรุปแนวโน้มและเปรียบเทียบตัวเลข
```html
<figure><figcaption>ยอดขาย</figcaption><div style="display:flex;align-items:end;gap:1rem;height:5rem"><div style="height:40%;background:#36c">40</div><div style="height:80%;background:#36c">80</div></div></figure>
```

## Feedback

### Toast / Snackbar
**ความหมาย:** ข้อความแจ้งผลสั้น ๆ ที่ปรากฏชั่วคราว  
**ใช้เมื่อ:** แจ้งว่าบันทึกแล้วหรือเกิดข้อผิดพลาดเล็กน้อย
```html
<div role="status" style="position:fixed;bottom:1rem;right:1rem;background:#222;color:white;padding:1rem">บันทึกแล้ว</div>
```

### Modal / Dialog
**ความหมาย:** หน้าต่างเนื้อหาเหนือหน้าปัจจุบันเพื่อให้ผู้ใช้สนใจงานนั้น  
**ใช้เมื่อ:** ยืนยันข้อมูลหรือแสดงฟอร์มสำคัญ
```html
<dialog open aria-labelledby="dialog-title"><h2 id="dialog-title">รายละเอียด</h2><p>ข้อมูลเพิ่มเติม</p><button type="button">ปิด</button></dialog>
```
การทำ modal จริงต้องเปิดด้วย `showModal()` และจัดการปิด/โฟกัส

### Alert / Banner
**ความหมาย:** แถบประกาศข้อมูลสำคัญที่มองเห็นได้ชัด  
**ใช้เมื่อ:** แจ้งปัญหาระบบหรือกำหนดการบำรุงรักษา
```html
<div role="alert" style="background:#fff1c2;padding:1rem">ระบบจะปิดปรับปรุงคืนนี้</div>
```

### Tooltip
**ความหมาย:** ข้อความสั้นที่อธิบายองค์ประกอบเพิ่มเติมเมื่อโฟกัสหรือชี้  
**ใช้เมื่อ:** อธิบายไอคอนหรือคำย่อ
```html
<span class="tip"><button type="button" aria-describedby="help-tip">?</button><span id="help-tip" role="tooltip">ข้อมูลเพิ่มเติม</span></span>
<style>.tip [role=tooltip]{display:none}.tip:hover [role=tooltip],.tip:focus-within [role=tooltip]{display:inline}</style>
```

### Popover
**ความหมาย:** แผงลอยที่เปิดจากตัวควบคุมเพื่อแสดงข้อมูลเพิ่มเติม  
**ใช้เมื่อ:** แสดงรายละเอียดหรือการทำงานเพิ่มเติมใกล้ปุ่ม
```html
<button type="button" popovertarget="info">รายละเอียด</button><div id="info" popover>ข้อมูลเพิ่มเติม</div>
```

### Loading Spinner
**ความหมาย:** สัญลักษณ์หมุนที่บอกว่าระบบกำลังทำงาน  
**ใช้เมื่อ:** รอผลคำขอหรือประมวลผล
```html
<div role="status"><span class="spinner" aria-hidden="true"></span> กำลังโหลด</div>
<style>.spinner{display:inline-block;width:1em;height:1em;border:2px solid #ccc;border-top-color:#333;border-radius:50%;animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.spinner{animation:none}}</style>
```

### Confirmation Dialog
**ความหมาย:** หน้าต่างขอให้ยืนยันก่อนดำเนินการ  
**ใช้เมื่อ:** ลบข้อมูล ส่งข้อมูล หรือชำระเงิน
```html
<dialog open aria-labelledby="confirm-title"><h2 id="confirm-title">ลบรายการนี้?</h2><button type="button">ยกเลิก</button><button type="button">ลบ</button></dialog>
```

### Notification Panel
**ความหมาย:** แผงรวมรายการแจ้งเตือน  
**ใช้เมื่อ:** ให้ผู้ใช้ตรวจการแจ้งเตือนภายในแอป
```html
<details><summary>การแจ้งเตือน</summary><ul><li>มีความคิดเห็นใหม่</li><li>งานเสร็จแล้ว</li></ul></details>
```

## Content

### Accordion
**ความหมาย:** ส่วนเนื้อหาที่ขยายและยุบจากหัวข้อได้  
**ใช้เมื่อ:** แสดง FAQ หรือเนื้อหายาวเป็นหมวด
```html
<details><summary>วิธีเริ่มต้น</summary><p>สร้างบัญชีและเข้าสู่ระบบ</p></details>
```

### Carousel / Slider
**ความหมาย:** พื้นที่แสดงเนื้อหาหลายชิ้นโดยสลับทีละชิ้น  
**ใช้เมื่อ:** แสดงภาพสินค้า แบนเนอร์ หรือคำแนะนำ
```html
<section aria-label="ภาพสินค้า"><div style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory"><img src="product-1.jpg" alt="สินค้าด้านหน้า" style="width:100%;flex:none;scroll-snap-align:start"><img src="product-2.jpg" alt="สินค้าด้านหลัง" style="width:100%;flex:none;scroll-snap-align:start"></div></section>
```

### Lightbox
**ความหมาย:** การแสดงภาพขนาดใหญ่บนชั้นเนื้อหาเหนือหน้าเดิม  
**ใช้เมื่อ:** ขยายภาพในแกลเลอรีหรือหน้าสินค้า
```html
<dialog open aria-label="ภาพขยาย"><img src="photo.jpg" alt="ภาพสินค้า" style="max-width:90vw;max-height:80vh"><button type="button">ปิด</button></dialog>
```

### Pricing Table
**ความหมาย:** ตารางหรือชุดการ์ดเปรียบเทียบราคาแพ็กเกจ  
**ใช้เมื่อ:** แสดงแผนบริการและตัวเลือกสมัคร
```html
<div style="display:flex;gap:1rem"><article><h3>พื้นฐาน</h3><p>฿100 / เดือน</p><a href="/basic">เลือก</a></article><article><h3>โปร</h3><p>฿200 / เดือน</p><a href="/pro">เลือก</a></article></div>
```

### Testimonial
**ความหมาย:** คำกล่าวหรือความเห็นจากผู้ใช้บริการ  
**ใช้เมื่อ:** เสริมความน่าเชื่อถือบนหน้าผลิตภัณฑ์
```html
<figure><blockquote>ใช้งานง่ายและช่วยจัดระเบียบงานได้</blockquote><figcaption>— ผู้ใช้ตัวอย่าง</figcaption></figure>
```

### CTA Section
**ความหมาย:** ส่วนที่ชวนผู้ใช้ทำสิ่งสำคัญด้วยข้อความและปุ่มหรือลิงก์  
**ใช้เมื่อ:** ท้ายบทความหรือหน้าแนะนำผลิตภัณฑ์
```html
<section style="padding:2rem;background:#eef"><h2>พร้อมเริ่มต้นแล้วหรือยัง</h2><a href="/signup">สมัครใช้งาน</a></section>
```

### FAQ Section
**ความหมาย:** ส่วนรวมคำถามที่พบบ่อยและคำตอบ  
**ใช้เมื่อ:** ช่วยผู้ใช้หาคำตอบก่อนติดต่อฝ่ายสนับสนุน
```html
<section><h2>คำถามที่พบบ่อย</h2><details><summary>สมัครอย่างไร?</summary><p>เลือกปุ่มสมัครและกรอกข้อมูล</p></details></section>
```

### Feature Section
**ความหมาย:** ส่วนแสดงคุณสมบัติสำคัญของผลิตภัณฑ์  
**ใช้เมื่อ:** อธิบายจุดเด่นบนหน้าแนะนำสินค้า
```html
<section><h2>คุณสมบัติ</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:1rem"><article><h3>ค้นหาเร็ว</h3><p>หาข้อมูลได้ง่าย</p></article></div></section>
```

### Comparison Table
**ความหมาย:** ตารางเปรียบเทียบคุณสมบัติของตัวเลือกหลายแบบ  
**ใช้เมื่อ:** เปรียบเทียบสินค้า หรือแผนบริการ
```html
<table><thead><tr><th>คุณสมบัติ</th><th>พื้นฐาน</th><th>โปร</th></tr></thead><tbody><tr><th scope="row">รายงาน</th><td>ไม่มี</td><td>มี</td></tr></tbody></table>
```

## Actions

### Button
**ความหมาย:** ปุ่มสำหรับเริ่มการทำงาน  
**ใช้เมื่อ:** ส่งฟอร์ม บันทึก หรือดำเนินการอื่น
```html
<button type="button" style="background:#2457c5;color:white;padding:.5rem 1rem">บันทึก</button>
```

### FAB
**ความหมาย:** ปุ่มลอยทรงกลมสำหรับการทำงานหลัก  
**ใช้เมื่อ:** ต้องการเน้นการสร้างหรือส่งข้อความ
```html
<button type="button" aria-label="สร้างรายการ" style="position:fixed;right:1rem;bottom:1rem;border-radius:50%;width:3rem;height:3rem">+</button>
```

### Context Menu
**ความหมาย:** เมนูการทำงานที่สัมพันธ์กับวัตถุที่เลือก มักเปิดด้วยคลิกขวา  
**ใช้เมื่อ:** จัดการไฟล์หรือข้อความ
```html
<div>เอกสาร <button type="button" aria-expanded="false" aria-controls="file-actions">การทำงาน</button><div id="file-actions" hidden><button type="button">เปลี่ยนชื่อ</button><button type="button">ลบ</button></div></div>
```

### Action Sheet
**ความหมาย:** แผงตัวเลือกการกระทำที่ปรากฏจากด้านล่างบนมือถือ  
**ใช้เมื่อ:** เลือกวิธีแชร์หรือการทำงานกับรายการ
```html
<section aria-label="ตัวเลือกการแชร์" style="position:fixed;bottom:0;left:0;right:0;background:white;padding:1rem"><button type="button">คัดลอกลิงก์</button><button type="button">ยกเลิก</button></section>
```

### Split Button
**ความหมาย:** ปุ่มการทำงานหลักที่มีตัวเปิดตัวเลือกเพิ่มเติมอยู่ติดกัน  
**ใช้เมื่อ:** มีการทำงานหลักและรูปแบบอื่น เช่น บันทึกเป็น
```html
<div style="display:flex"><button type="button">บันทึก</button><button type="button" aria-label="ตัวเลือกการบันทึก" aria-expanded="false">▾</button></div>
```

### Button Group
**ความหมาย:** กลุ่มปุ่มการทำงานที่เกี่ยวข้องวางติดกัน  
**ใช้เมื่อ:** แถบเครื่องมือแก้ไขหรือชุดการทำงานเดียวกัน
```html
<div role="group" aria-label="จัดรูปแบบ"><button type="button">ตัวหนา</button><button type="button">ตัวเอียง</button></div>
```

### Swipe Actions
**ความหมาย:** การปัดรายการเพื่อเปิดการทำงาน เช่น ลบหรือเก็บ  
**ใช้เมื่อ:** จัดการรายการบนมือถือ
```html
<article style="display:flex;justify-content:space-between"><span>ข้อความใหม่</span><button type="button">เก็บถาวร</button></article>
```

### Pull to Refresh
**ความหมาย:** ดึงเนื้อหาลงเพื่อเรียกโหลดข้อมูลใหม่  
**ใช้เมื่อ:** อัปเดตฟีดหรือกล่องข้อความบนมือถือ
```html
<section aria-label="ฟีด"><button type="button">รีเฟรช</button><p>รายการล่าสุด</p></section>
```

## Mobile

### Bottom Sheet
**ความหมาย:** แผงเนื้อหาที่เลื่อนขึ้นจากขอบล่างของจอ  
**ใช้เมื่อ:** แสดงรายละเอียดหรือตัวกรองเพิ่มเติม
```html
<section aria-label="ตัวกรอง" style="position:fixed;bottom:0;left:0;right:0;border-radius:1rem 1rem 0 0;background:white;padding:1rem"><h2>ตัวกรอง</h2><button type="button">ปิด</button></section>
```

### Stories
**ความหมาย:** แถวรายการที่เปิดเนื้อหาสั้นเต็มจอ ซึ่งมักมีอายุจำกัด  
**ใช้เมื่อ:** แชร์เนื้อหาชั่วคราว
```html
<nav aria-label="สตอรี" style="display:flex;gap:1rem"><a href="/stories/1"><img src="avatar.jpg" alt="" style="width:3rem;height:3rem;border-radius:50%"> สตอรีของเมย์</a></nav>
```

### App Bar
**ความหมาย:** แถบด้านบนของแอปที่มีชื่อหน้าและปุ่มการทำงาน  
**ใช้เมื่อ:** จัดโครงหน้าจอแอปมือถือ
```html
<header style="display:flex;align-items:center;gap:1rem"><a href="/home" aria-label="กลับ">←</a><h1>โปรไฟล์</h1><button type="button">แก้ไข</button></header>
```

### Speed Dial
**ความหมาย:** ปุ่มหลักที่เปิดชุดการทำงานย่อย  
**ใช้เมื่อ:** มีการกระทำหลักหลายอย่างที่สัมพันธ์กัน
```html
<details style="position:fixed;bottom:1rem;right:1rem"><summary aria-label="การทำงานเพิ่มเติม">+</summary><button type="button">สร้างข้อความ</button><button type="button">สร้างงาน</button></details>
```

## Social & Communication

### Chat UI
**ความหมาย:** หน้าสนทนาที่จัดข้อความตามผู้ส่ง  
**ใช้เมื่อ:** แชต การช่วยเหลือลูกค้า หรือสนทนากับ AI
```html
<section aria-label="บทสนทนา"><p style="text-align:left">สวัสดี</p><p style="text-align:right">สวัสดีครับ</p><label>ข้อความ <input name="message"></label><button type="button">ส่ง</button></section>
```

### Comment Thread
**ความหมาย:** ความคิดเห็นและคำตอบที่เรียงซ้อนตามบทสนทนา  
**ใช้เมื่อ:** บล็อก เว็บบอร์ด หรือรีวิวโค้ด
```html
<article><p><strong>เมย์:</strong> เห็นด้วย</p><article style="margin-left:2rem"><p><strong>นัท:</strong> ขอบคุณ</p></article></article>
```

### Emoji Reactions
**ความหมาย:** การตอบสนองต่อเนื้อหาด้วยอีโมจิ  
**ใช้เมื่อ:** แสดงความรู้สึกต่อข้อความหรือโพสต์อย่างรวดเร็ว
```html
<div role="group" aria-label="ตอบสนอง"><button type="button" aria-label="ถูกใจ">👍 2</button><button type="button" aria-label="ชอบ">❤️ 1</button></div>
```

### Feed Card
**ความหมาย:** การ์ดโพสต์ที่รวมผู้เขียน เนื้อหา และปุ่มโต้ตอบ  
**ใช้เมื่อ:** แสดงโพสต์บนฟีดสังคมหรือข่าว
```html
<article style="border:1px solid #ccc;padding:1rem"><h3>เมย์</h3><p>ข่าวสารวันนี้</p><button type="button">ถูกใจ</button><button type="button">แสดงความคิดเห็น</button></article>
```

### @Mention
**ความหมาย:** การอ้างถึงผู้ใช้ด้วย @ พร้อมตัวเลือกชื่อที่แนะนำ  
**ใช้เมื่อ:** แท็กคนในแชต ความคิดเห็น หรืองาน
```html
<label for="mention">กล่าวถึง</label><input id="mention" list="users" placeholder="@ชื่อ"><datalist id="users"><option value="@may"><option value="@nat"></datalist>
```

## Onboarding & Guidance

### Walkthrough
**ความหมาย:** คำแนะนำทีละขั้นที่ชี้ให้เห็นส่วนต่าง ๆ ของ UI  
**ใช้เมื่อ:** แนะนำฟังก์ชันให้ผู้ใช้ใหม่
```html
<aside aria-label="คำแนะนำ"><p>ขั้นที่ 1: ใช้ปุ่มสร้างเพื่อเพิ่มงาน</p><button type="button">ถัดไป</button><button type="button">ข้าม</button></aside>
```

### Welcome Screen
**ความหมาย:** หน้าต้อนรับและแนะนำการใช้งานช่วงแรก  
**ใช้เมื่อ:** เปิดแอปครั้งแรกหรือแนะนำคุณสมบัติ
```html
<main style="text-align:center"><h1>ยินดีต้อนรับ</h1><p>จัดงานทั้งหมดในที่เดียว</p><button type="button">เริ่มต้น</button></main>
```

### Progress Checklist
**ความหมาย:** รายการตรวจสอบที่แสดงงานตั้งค่าและความคืบหน้า  
**ใช้เมื่อ:** ช่วยผู้ใช้ตั้งค่าเริ่มต้นหรือเติมโปรไฟล์
```html
<section><h2>ตั้งค่าบัญชี</h2><ul><li>✓ ยืนยันอีเมลแล้ว</li><li>○ เพิ่มรูปโปรไฟล์</li></ul></section>
```

## Media

### Video Player
**ความหมาย:** ตัวเล่นวิดีโอพร้อมปุ่มควบคุม  
**ใช้เมื่อ:** แสดงวิดีโอหรือเนื้อหาสตรีม
```html
<video controls width="480"><source src="video.mp4" type="video/mp4">เบราว์เซอร์ไม่รองรับวิดีโอ</video>
```

### Audio Player
**ความหมาย:** ตัวเล่นเสียงที่มีปุ่มเล่นและแถบเวลา  
**ใช้เมื่อ:** เล่นเพลง พอดแคสต์ หรือข้อความเสียง
```html
<audio controls><source src="audio.mp3" type="audio/mpeg">เบราว์เซอร์ไม่รองรับเสียง</audio>
```

### Image Gallery
**ความหมาย:** ชุดภาพที่แสดงเป็นตารางหรือแถบเลื่อน  
**ใช้เมื่อ:** แสดงภาพสินค้าและผลงาน
```html
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem"><a href="photo-1.jpg"><img src="photo-1.jpg" alt="ภาพผลงาน 1" style="width:100%"></a><a href="photo-2.jpg"><img src="photo-2.jpg" alt="ภาพผลงาน 2" style="width:100%"></a></div>
```

## Commerce

### Product Card
**ความหมาย:** การ์ดที่สรุปข้อมูลสินค้า เช่น ภาพ ชื่อ ราคา และคะแนน  
**ใช้เมื่อ:** แสดงสินค้าในหน้ารายการ
```html
<article><img src="product.jpg" alt="แก้วน้ำ" width="120"><h3>แก้วน้ำ</h3><p>฿150 · 4 จาก 5 ดาว</p><a href="/product">ดูสินค้า</a></article>
```

### Shopping Cart
**ความหมาย:** รายการสินค้าที่เลือกพร้อมจำนวนและยอดรวม  
**ใช้เมื่อ:** ตรวจสินค้าและไปขั้นตอนชำระเงิน
```html
<section><h2>ตะกร้า</h2><p>แก้วน้ำ × 2 = ฿300</p><p>รวม ฿300</p><a href="/checkout">ชำระเงิน</a></section>
```

### Rating / Review
**ความหมาย:** คะแนนและความคิดเห็นเกี่ยวกับสินค้าหรือบริการ  
**ใช้เมื่อ:** ให้ผู้ใช้ประเมินหรือดูรีวิว
```html
<fieldset><legend>ให้คะแนน</legend><label><input type="radio" name="rating" value="1"> 1 ดาว</label><label><input type="radio" name="rating" value="5"> 5 ดาว</label></fieldset>
```

## Advanced Patterns

### Dark Mode Toggle
**ความหมาย:** ตัวควบคุมสลับธีมสว่างและมืด  
**ใช้เมื่อ:** ให้ผู้ใช้เลือกธีมที่ต้องการ
```html
<label><input type="checkbox" role="switch" id="dark-mode"> โหมดมืด</label>
<style>body.dark{background:#171717;color:#fff}</style>
```

### Drag & Drop
**ความหมาย:** การลากองค์ประกอบไปวางเพื่อย้ายหรือจัดลำดับ  
**ใช้เมื่อ:** ย้ายไฟล์หรือจัดลำดับรายการ
```html
<ul><li draggable="true">งาน A <button type="button">ย้ายลง</button></li><li draggable="true">งาน B <button type="button">ย้ายขึ้น</button></li></ul>
```

### Virtual Scroll
**ความหมาย:** แสดงเฉพาะส่วนของรายการขนาดใหญ่ที่อยู่ใกล้พื้นที่มองเห็น  
**ใช้เมื่อ:** รายการมีข้อมูลจำนวนมากจนการสร้างทุกแถวพร้อมกันช้า
```html
<div style="height:12rem;overflow:auto" aria-label="รายการ"><div style="height:2000px;position:relative"><div style="position:absolute;top:0">แถวที่มองเห็น</div></div></div>
```
ต้องใช้ JavaScript คำนวณตำแหน่งและแถวที่จะแสดง

### Responsive Breakpoints
**ความหมาย:** จุดเปลี่ยนรูปแบบตามขนาดหน้าจอ  
**ใช้เมื่อ:** ต้องปรับเลย์เอาต์ให้เหมาะกับมือถือและเดสก์ท็อป
```html
<div class="responsive"><aside>เมนู</aside><main>เนื้อหา</main></div>
<style>.responsive{display:block}@media(min-width:48rem){.responsive{display:grid;grid-template-columns:12rem 1fr;gap:1rem}}</style>
```

### Micro-interactions
**ความหมาย:** การตอบสนองเล็ก ๆ เช่น สีหรือการเคลื่อนไหวเมื่อโต้ตอบ  
**ใช้เมื่อ:** บอกสถานะปุ่มและช่วยให้การกระทำเข้าใจง่าย
```html
<button class="action" type="button">บันทึก</button>
<style>.action{transition:background .15s}.action:hover,.action:focus-visible{background:#bcd}@media(prefers-reduced-motion:reduce){.action{transition:none}}</style>
```

### Keyboard Shortcuts
**ความหมาย:** ชุดปุ่มลัดสำหรับสั่งงานและหน้ารวมคำอธิบายปุ่มลัด  
**ใช้เมื่อ:** แอปมีการทำงานจำนวนมากและผู้ใช้ต้องการความรวดเร็ว
```html
<section aria-label="ปุ่มลัด"><h2>ปุ่มลัด</h2><p><kbd>Ctrl</kbd> + <kbd>K</kbd> เปิดค้นหา</p></section>
```

## Authentication

### Login Form
**ความหมาย:** ฟอร์มเข้าสู่ระบบด้วยข้อมูลบัญชี  
**ใช้เมื่อ:** ผู้ใช้ต้องยืนยันตัวตนก่อนเข้าใช้งาน
```html
<form action="/login" method="post"><label>อีเมล <input type="email" name="email" autocomplete="username" required></label><label>รหัสผ่าน <input type="password" name="password" autocomplete="current-password" required></label><button>เข้าสู่ระบบ</button></form>
```

### Sign Up Form
**ความหมาย:** ฟอร์มสำหรับสร้างบัญชีใหม่  
**ใช้เมื่อ:** ลงทะเบียนผู้ใช้
```html
<form action="/signup" method="post"><label>อีเมล <input type="email" name="email" autocomplete="email" required></label><label>รหัสผ่าน <input type="password" name="password" autocomplete="new-password" required></label><button>สมัครสมาชิก</button></form>
```

## Error & System

### 404 Page
**ความหมาย:** หน้าที่แจ้งว่าไม่พบหน้าที่ร้องขอ  
**ใช้เมื่อ:** ผู้ใช้เปิด URL ที่ไม่มีอยู่
```html
<main><h1>404 — ไม่พบหน้า</h1><p>ตรวจสอบที่อยู่หรือกลับไปหน้าแรก</p><a href="/">หน้าแรก</a></main>
```

### Error State
**ความหมาย:** สถานะที่อธิบายความผิดพลาดและทางแก้  
**ใช้เมื่อ:** โหลดข้อมูลหรือดำเนินการไม่สำเร็จ
```html
<div role="alert"><p>โหลดข้อมูลไม่สำเร็จ</p><button type="button">ลองอีกครั้ง</button></div>
```

### Maintenance Page
**ความหมาย:** หน้าที่แจ้งว่าระบบอยู่ระหว่างบำรุงรักษา  
**ใช้เมื่อ:** ปิดบริการชั่วคราวตามแผนหรือเพื่อแก้ปัญหา
```html
<main><h1>กำลังปรับปรุงระบบ</h1><p>โปรดลองใหม่ภายหลัง</p></main>
```

### Cookie Banner
**ความหมาย:** แถบแจ้งและให้ผู้ใช้เลือกเกี่ยวกับคุกกี้  
**ใช้เมื่อ:** เว็บไซต์ต้องขอความยินยอมหรือแจ้งการใช้คุกกี้
```html
<section aria-label="การตั้งค่าคุกกี้" style="position:fixed;bottom:0;background:white;padding:1rem"><p>เราใช้คุกกี้ โปรดเลือกการตั้งค่าของคุณ</p><button type="button">ยอมรับ</button><button type="button">ปฏิเสธ</button><a href="/cookies">รายละเอียด</a></section>
```
การปฏิบัติตามกฎหมายขึ้นอยู่กับการทำงานจริงและข้อกำหนดที่เกี่ยวข้อง ไม่ใช่เพียงหน้าตาของแบนเนอร์
