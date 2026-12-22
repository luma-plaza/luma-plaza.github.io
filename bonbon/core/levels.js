/* LUMA BONBON — dữ liệu màn (bản thử bước 1: 6 màn mẫu đủ 5 loại mục tiêu; 40 màn thật làm ở bước 5 kèm bot kiểm độ khó).
 * Ký hiệu map/floor: xem đầu bonbon/core/match3.js. stars = mốc điểm 1/2/3 sao. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BONBON_LEVELS = factory();
})(this, function () {
  'use strict';
  const FULL = ['........', '........', '........', '........', '........', '........', '........', '........'];
  return [
    {id: 'L1', colors: 4, moves: 15, map: FULL, goals: {score: 5000}, stars: [5000, 9000, 14000]},
    {id: 'L2', colors: 5, moves: 22, map: FULL,
      floor: ['........', '........', '..1111..', '..1111..', '..1111..', '..1111..', '........', '........'],
      goals: {cream: true}, stars: [2500, 5000, 8000]},
    {id: 'L3', colors: 5, moves: 20, map: FULL, goals: {collect: {0: 20, 2: 20}}, stars: [3000, 6000, 9000]},
    {id: 'L4', colors: 5, moves: 25, map: [' ...... ', '........', '........', '........', '........', '........', '........', ' ...... '],
      goals: {drops: 2}, dropsOnBoard: 1, stars: [4000, 7000, 10000]},
    {id: 'L5', colors: 5, moves: 24, map: ['........', '........', '..bbbb..', '.iiiiii.', '.iiiiii.', '..bbbb..', '........', '........'],
      floor: ['........', '........', '........', '.111111.', '.111111.', '........', '........', '........'],
      goals: {cream: true}, stars: [4000, 8000, 12000]},
    {id: 'L6', colors: 5, moves: 26, map: ['........', '........', '........', '........', '...xx...', '..xxxx..', '..xxxx..', '...xx...'],
      goals: {choc: true}, stars: [4000, 8000, 12000]}
  ];
});
