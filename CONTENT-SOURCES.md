# Джерела контенту

- Тексти, телефони, адреса, умови оплати/доставки: veon/client.json (C-001…C-006, contacts.*).
- Логотип: оригінальний файл клієнта https://formed.ua/site/images/logo.svg (завантажено 2026-12-01), у `src/assets/formed-logo.svg` прибрано службові id/title та округлено координати до 2 знаків; кольори й форми не змінювались.
- Фото товарів (блок paths), завантажено 2026-12-01 з карток і сторінок каталогу formed.ua. Обробка: обрізка білих полів, однакове поле 10 % навколо товару, полотно 4:3 або 3:4 на білому (у верстці лягає на тон `--color-media` через multiply); фото крісла без обрізки. Формати avif/webp + jpg генерує astro:assets.
  - `src/assets/products/monitor-omni-iii.jpg` — «Монітор пацієнта OMNI III», https://formed.ua/img_tovar/1586351131.jpg (розділ «Монітори пацієнта»).
  - `src/assets/products/microscope-xs-5520.jpg` — «Мікроскоп біологічний XS-5520 LED MICROmed», https://formed.ua/img_tovar/1657821311.jpg (розділ «Мікроскопи»).
  - `src/assets/products/bed-kfm-4nl-1.jpg` — «Ліжко медичне 4-секційне КФМ-4nl-1 lite», https://formed.ua/img_tovar/1687160486.jpeg (розділ «Функціональні медичні ліжка»).
  - `src/assets/products/oxygen-y007-5w.jpg` — «Медичний кисневий концентратор „Формед“ Y007-5W з пультом ДУ», https://formed.ua/img_tovar/1602146914.jpg (розділ «Кисневі концентратори»).
  - `src/assets/products/massage-chair-skyliner-iii.jpg` — «Масажне крісло Skyliner III», https://formed.ua/tovar_img/C_Skyliner_III_brownwhite_produkt_07_WEB.jpg (картка товару).
- Посилань на formed.ua у розмітці немає (лише контактна адреса пошти mailto).
- Шрифти Geologica та Onest (SIL OFL), self-host, public/fonts.
