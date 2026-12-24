/* Lọc từ tục, dùng chung cho tên, tin nhắn riêng, chat bàn Card và chat phòng xem. Thuần, không gọi ra ngoài.
 *  loc(chữ) → chữ đã thay từ tục bằng ***   ·   ban(chữ) → true nếu có từ tục   ·   tenSach(tên, thay) → tên, hoặc `thay` nếu tên có từ tục
 * Chỉ bắt từ chắc chắn tục. Chữ không dấu dễ nhầm (cac, lon, buoi, du) KHÔNG bắt, vì "các", "lớn", "buổi" hay được gõ không dấu; "dm" cũng không, vì còn là "nhắn riêng".
 * Bắt được cả kiểu lách: kéo dài (vcllll), chèn dấu (đ.m, f*u*c*k), cách từng chữ (f u c k), ký tự vô hình. */
const VI = ['địt', 'đụ', 'lồn', 'cặc', 'buồi', 'đĩ', 'chịch', 'đm', 'đcm', 'dcm', 'đkm', 'dkm', 'dmm', 'đmm', 'vcl', 'vkl', 'clgt', 'cmm', 'dit me', 'dit con me', 'du ma', 'gái điếm', 'con điếm', 'ấu dâm', 'hiếp dâm'];
const EN = ['fuck', 'fucker', 'fucking', 'motherfucker', 'shit', 'bitch', 'cunt', 'whore', 'slut', 'nigger', 'nigga', 'faggot', 'pussy', 'dick', 'porn', 'sex', 'rape', 'pedo', 'pedophile'];
const NOI = '[.\\-_*\'"~,|/]{0,2}';                                      // dấu chen giữa hai chữ
const kep = c => c === ' ' ? '[\\s.\\-_*]+' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '+';
const lien = w => [...w].map(kep).join(NOI);
const cach = w => [...w].map(kep).join('\\s');                       // "f u c k": cách đều từng chữ, chỉ cho từ từ 3 chữ cái trở lên
const TU = VI.concat(EN).sort((a, b) => b.length - a.length);
const RE = new RegExp('(?<![\\p{L}\\p{N}])(?:' + TU.map(lien).concat(TU.filter(w => w.length > 2 && !w.includes(' ')).map(cach)).join('|') + ')(?:s|ed|ing)?(?![\\p{L}\\p{N}])', 'giu');
const VO_HINH = /[\u00ad\u200b-\u200c\u2060\ufeff]/g;                    // giữ \u200d: biểu tượng cảm xúc ghép cần nó
const chuan = x => String(x == null ? '' : x).normalize('NFC').replace(VO_HINH, '');

export const loc = x => chuan(x).replace(RE, '***');
export const ban = x => loc(x) !== chuan(x);
export const tenSach = (x, thay) => ban(x) ? thay : chuan(x);
