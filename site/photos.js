/* Ảnh chụp từ Wikimedia Commons. Giấy phép yêu cầu giữ tên tác giả và link nguồn. */
window.PHOTOS = {
 "ip18pm": {
  "file": "images/ip18pm.jpg",
  "author": "茅野ふたば",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:IPhone_18_Pro_Max_rear.jpg"
 },
 "ip18p": {
  "file": "images/ip18p.jpg",
  "author": "Olgierd Rudak",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Silver_Apple_iPhone_18_Pro_(2026-11-13).jpg"
 },
 "ip17pm": {
  "file": "images/ip17pm.jpg",
  "author": "Ahmad Ali Karim",
  "license": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:Cosmic_Orange_iPhone_17_Pro_Max.jpg"
 },
 "ip17p": {
  "file": "images/ip17p.jpg",
  "author": "Olgierd Rudak",
  "license": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:IPhone_17_Pro_(2025-12-28).jpg"
 },
 "ip17": {
  "file": "images/ip17.jpg",
  "author": "Ahmad Ali Karim",
  "license": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:White_iPhone_17.jpg"
 },
 "ipair": {
  "file": "images/ipair.jpg",
  "author": "Ahmad Ali Karim",
  "license": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:Sky_Blue_iPhone_Air.jpg"
 },
 "ip17e": {
  "file": "images/ip17e.jpg",
  "author": "茅野ふたば",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:IPhone_17e_white.jpg"
 },
 "s26u": {
  "file": "images/s26u.jpg",
  "author": "เวียร์",
  "license": "CC BY 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Galaxy_S26_Ultra_lavender.jpg"
 },
 "s26": {
  "file": "images/s26.jpg",
  "author": "Kyu3a",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Galaxy_S26.jpg"
 },
 "zflip8": {
  "file": "images/zflip8.jpg",
  "author": "Kyu3a",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Galaxy_Z_Flip8_-_1.jpg"
 },
 "a57": {
  "file": "images/a57.jpg",
  "author": "Maksdroider",
  "license": "CC BY 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Galaxy_A57_back.jpg"
 },
 "findx9": {
  "file": "images/findx9.jpg",
  "author": "Leongyy02",
  "license": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Oppo_Find_X9_Titanium_Grey.jpg"
 }
};
window.PHONES.forEach(p => { if (window.PHOTOS[p.id]) p.img = window.PHOTOS[p.id].file; });
