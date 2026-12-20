/* ---- data.js ---- */
﻿(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  function food(id, name, category, emoji, kcal, p, c, f, extra) {
    return Object.assign({
      id, name, aliases: [], category, emoji,
      kcal, p, c, f,
      allergens: [], tags: [], baseOil: 0, noOil: true,
      noCook: false, spicy: false, cilantro: false, organ: false,
      vegetarian: false, priceTier: 2, servings: ['1 份'], servingGrams: 100,
      cookware: [], cookMinutes: 0, color: '#f2c8ba'
    }, extra || {});
  }

  const foods = [
    // 主食
    food('rice', '米饭', '主食', '🍚', 116, 2.6, 25.9, 0.3, { aliases: ['白米饭'], servings: ['一小碗 100g', '一碗 150g', '一大碗 200g'], servingGrams: 150, color: '#f2dfc2' }),
    food('brown_rice', '糙米饭', '主食', '🌾', 111, 2.6, 23.0, 0.9, { aliases: ['杂粮饭'], servings: ['一小碗 100g', '一碗 150g'], servingGrams: 150, color: '#d8be96' }),
    food('oats', '燕麦片', '主食', '🥣', 377, 15.0, 66.3, 6.7, { aliases: ['燕麦'], allergens: ['小麦'], tags: ['highFiber'], servings: ['3 勺 30g', '半碗 40g'], servingGrams: 40, color: '#e8d2ad' }),
    food('whole_bread', '全麦面包', '主食', '🍞', 246, 9.0, 45.0, 2.8, { aliases: ['全麦吐司'], allergens: ['小麦'], noCook: true, servings: ['1 片 35g', '2 片 70g'], servingGrams: 35, color: '#d9ae78' }),
    food('sweet_potato', '蒸红薯', '主食', '🍠', 86, 1.6, 20.1, 0.1, { aliases: ['红薯', '地瓜'], tags: ['veg'], servings: ['半个 100g', '一个 180g'], servingGrams: 150, color: '#dd927f' }),
    food('corn', '即食玉米', '主食', '🌽', 112, 4.0, 24.0, 1.2, { aliases: ['玉米棒'], noCook: true, tags: ['veg'], servings: ['半根 100g', '一根 180g'], servingGrams: 180, color: '#f2ce65' }),
    food('potato', '土豆', '主食', '🥔', 81, 2.0, 17.8, 0.2, { aliases: ['马铃薯'], tags: ['veg'], servings: ['一个 150g'], servingGrams: 150, color: '#d9ba77' }),
    food('mantou', '馒头', '主食', '⚪', 223, 7.0, 47.0, 1.1, { aliases: ['白馒头'], allergens: ['小麦'], noCook: true, servings: ['一个 80g'], servingGrams: 80, color: '#efe6d6' }),
    food('quinoa', '藜麦饭', '主食', '🌱', 120, 4.4, 21.3, 1.9, { tags: ['highFiber'], servings: ['一碗 150g'], servingGrams: 150, color: '#dccba7' }),

    // 肉蛋奶与豆制品
    food('egg', '鸡蛋', '肉蛋奶', '🥚', 144, 13.3, 2.8, 8.8, { aliases: ['水煮蛋', '蛋'], allergens: ['鸡蛋'], tags: ['highProtein'], servings: ['一个 50g', '两个 100g'], servingGrams: 50, color: '#f4deb6' }),
    food('chicken_breast', '鸡胸肉', '肉蛋奶', '🍗', 133, 24.6, 2.5, 3.2, { aliases: ['鸡胸'], tags: ['highProtein'], servings: ['一掌 100g', '一份 150g'], servingGrams: 120, color: '#e8bc9e' }),
    food('chicken_thigh', '去皮鸡腿肉', '肉蛋奶', '🍗', 161, 20.0, 0.0, 8.5, { aliases: ['鸡腿肉'], tags: ['highProtein'], servings: ['一份 120g'], servingGrams: 120, color: '#dca583' }),
    food('lean_beef', '瘦牛肉', '肉蛋奶', '🥩', 125, 20.2, 1.2, 4.2, { aliases: ['牛肉'], tags: ['highProtein'], servings: ['一掌 100g', '一份 130g'], servingGrams: 100, color: '#cb887b' }),
    food('salmon', '三文鱼', '肉蛋奶', '🐟', 208, 20.0, 0.0, 13.0, { aliases: ['鲑鱼'], allergens: ['海鲜'], tags: ['highProtein'], servings: ['一块 120g'], servingGrams: 120, priceTier: 4, color: '#ef9f87' }),
    food('shrimp', '虾仁', '肉蛋奶', '🍤', 99, 20.1, 0.8, 1.4, { aliases: ['虾'], allergens: ['海鲜'], tags: ['highProtein'], servings: ['一份 100g'], servingGrams: 100, color: '#f1c0ad' }),
    food('tuna', '水浸金枪鱼', '肉蛋奶', '🐟', 116, 25.0, 0.0, 1.0, { aliases: ['金枪鱼'], allergens: ['海鲜'], tags: ['highProtein'], noCook: true, servings: ['一罐 100g'], servingGrams: 100, color: '#d8b7ab' }),
    food('milk', '纯牛奶', '肉蛋奶', '🥛', 54, 3.2, 4.8, 3.0, { aliases: ['牛奶'], allergens: ['牛奶'], tags: ['highProtein'], noCook: true, servings: ['一盒 250ml'], servingGrams: 250, color: '#f5eee1' }),
    food('yogurt', '无糖酸奶', '肉蛋奶', '🥛', 62, 3.5, 5.0, 3.2, { aliases: ['酸奶', '希腊酸奶'], allergens: ['牛奶'], tags: ['highProtein'], noCook: true, servings: ['一杯 150g'], servingGrams: 150, color: '#f2e9df' }),
    food('soy_milk', '无糖豆浆', '豆制品', '🥛', 31, 3.0, 1.2, 1.6, { aliases: ['豆浆'], allergens: ['大豆'], vegetarian: true, noCook: true, servings: ['一杯 300ml'], servingGrams: 300, color: '#eee1c8' }),
    food('tofu', '北豆腐', '豆制品', '🧈', 98, 12.2, 1.5, 4.8, { aliases: ['豆腐', '老豆腐'], allergens: ['大豆'], vegetarian: true, tags: ['highProtein'], servings: ['半块 150g'], servingGrams: 150, color: '#f1e5ca' }),
    food('tofu_dried', '香干', '豆制品', '🟫', 146, 16.2, 4.5, 8.0, { aliases: ['豆腐干', '五香豆干'], allergens: ['大豆'], vegetarian: true, noCook: true, tags: ['highProtein'], servings: ['一小块 80g'], servingGrams: 80, color: '#c9a27f' }),
    food('silken_tofu', '内酯豆腐', '豆制品', '🥣', 55, 5.0, 2.0, 3.0, { aliases: ['嫩豆腐'], allergens: ['大豆'], vegetarian: true, noCook: true, servings: ['一盒 200g'], servingGrams: 200, color: '#f4ebd8' }),
    food('chickpea', '熟鹰嘴豆', '豆制品', '🫘', 164, 8.9, 27.4, 2.6, { aliases: ['鹰嘴豆'], vegetarian: true, tags: ['highFiber'], noCook: true, servings: ['半碗 100g'], servingGrams: 100, color: '#dcbe86' }),
    food('edamame', '毛豆仁', '豆制品', '🫛', 131, 13.1, 10.5, 5.0, { aliases: ['毛豆'], allergens: ['大豆'], vegetarian: true, tags: ['highProtein'], noCook: true, servings: ['一小碗 80g'], servingGrams: 80, color: '#a9c68e' }),

    // 蔬菜
    food('broccoli', '西兰花', '蔬菜', '🥦', 36, 4.1, 4.3, 0.6, { tags: ['veg'], vegetarian: true, servings: ['一碗 150g'], servingGrams: 150, color: '#93b97c' }),
    food('spinach', '菠菜', '蔬菜', '🥬', 28, 2.6, 4.5, 0.3, { tags: ['veg'], vegetarian: true, servings: ['一盘 150g'], servingGrams: 150, color: '#7fad70' }),
    food('tomato', '番茄', '蔬菜', '🍅', 15, 0.9, 3.3, 0.2, { aliases: ['西红柿'], tags: ['veg'], vegetarian: true, servings: ['一个 150g'], servingGrams: 150, color: '#e58a79' }),
    food('cucumber', '黄瓜', '蔬菜', '🥒', 16, 0.8, 2.9, 0.2, { tags: ['veg'], vegetarian: true, noCook: true, servings: ['一根 150g'], servingGrams: 150, color: '#a8c78e' }),
    food('lettuce', '生菜', '蔬菜', '🥬', 16, 1.4, 2.1, 0.4, { tags: ['veg'], vegetarian: true, noCook: true, servings: ['一碗 100g'], servingGrams: 100, color: '#a9ca82' }),
    food('bokchoy', '小白菜', '蔬菜', '🥬', 17, 1.5, 2.7, 0.3, { aliases: ['青菜', '上海青'], tags: ['veg'], vegetarian: true, servings: ['一盘 150g'], servingGrams: 150, color: '#88b27a' }),
    food('bell_pepper', '彩椒', '蔬菜', '🫑', 26, 1.0, 6.0, 0.2, { aliases: ['甜椒'], tags: ['veg'], vegetarian: true, servings: ['一个 120g'], servingGrams: 120, color: '#e8a16f' }),
    food('mushroom', '香菇', '蔬菜', '🍄', 26, 2.2, 5.2, 0.3, { tags: ['veg'], vegetarian: true, servings: ['一份 100g'], servingGrams: 100, color: '#b69a83' }),
    food('cherry_tomato', '圣女果', '蔬菜', '🍅', 25, 0.9, 5.8, 0.2, { aliases: ['小番茄'], tags: ['veg'], vegetarian: true, noCook: true, servings: ['一小盒 120g'], servingGrams: 120, color: '#ea7e6c' }),
    food('seaweed', '即食海带丝', '蔬菜', '🌿', 35, 1.3, 5.0, 1.0, { aliases: ['海带'], tags: ['veg'], vegetarian: true, noCook: true, servings: ['一包 80g'], servingGrams: 80, color: '#6f9b78' }),

    // 水果
    food('apple', '苹果', '水果', '🍎', 53, 0.4, 13.7, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一个 180g'], servingGrams: 180, color: '#dc8c81' }),
    food('banana', '香蕉', '水果', '🍌', 93, 1.4, 22.0, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一根 120g'], servingGrams: 120, color: '#ebcf7c' }),
    food('blueberry', '蓝莓', '水果', '🫐', 57, 0.7, 14.5, 0.3, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一小盒 100g'], servingGrams: 100, color: '#8990ba' }),
    food('orange', '橙子', '水果', '🍊', 48, 0.8, 11.1, 0.2, { tags: ['fruit', 'veg'], vegetarian: true, noCook: true, servings: ['一个 180g'], servingGrams: 180, color: '#e9ad68' }),

    // 家常菜（每100g数据不含烹饪油，基准用油单独存储）
    food('tomato_egg', '番茄炒蛋', '家常菜', '🍳', 86, 4.4, 4.2, 5.8, { aliases: ['西红柿炒鸡蛋'], allergens: ['鸡蛋'], baseOil: 10, noOil: false, tags: ['veg'], cookMinutes: 12, cookware: ['炒锅'], servings: ['半盘 150g', '一盘 250g'], servingGrams: 200, color: '#e9a186' }),
    food('stir_fry_greens', '清炒时蔬', '家常菜', '🥬', 42, 2.0, 3.6, 2.1, { aliases: ['炒青菜'], baseOil: 10, noOil: false, tags: ['veg'], vegetarian: true, cookMinutes: 8, cookware: ['炒锅'], servings: ['一盘 200g'], servingGrams: 200, color: '#9eb985' }),
    food('kungpao_chicken', '宫保鸡丁', '家常菜', '🍗', 168, 13.0, 8.5, 9.2, { aliases: ['宫爆鸡丁'], allergens: ['花生', '坚果', '大豆', '小麦'], baseOil: 12, noOil: false, spicy: true, tags: ['highProtein'], cookMinutes: 18, cookware: ['炒锅'], servings: ['一份 250g'], servingGrams: 220, color: '#c98068' }),
    food('mapo_tofu', '麻婆豆腐', '家常菜', '🌶️', 128, 8.0, 6.0, 8.2, { aliases: ['麻辣豆腐'], allergens: ['大豆'], baseOil: 12, noOil: false, spicy: true, cookMinutes: 15, cookware: ['炒锅'], servings: ['一份 250g'], servingGrams: 220, color: '#cf806c' }),
    food('braised_pork', '红烧肉', '家常菜', '🥩', 330, 12.0, 6.0, 29.0, { aliases: ['五花肉'], allergens: ['大豆'], baseOil: 12, noOil: false, cookMinutes: 50, cookware: ['炖锅'], servings: ['小份 120g'], servingGrams: 120, color: '#a96e60' }),
    food('steamed_fish', '清蒸鱼', '家常菜', '🐟', 112, 18.0, 1.0, 4.2, { aliases: ['清蒸鲈鱼'], allergens: ['海鲜'], baseOil: 5, noOil: false, tags: ['highProtein'], cookMinutes: 18, cookware: ['蒸锅'], servings: ['一份 200g'], servingGrams: 200, color: '#d4b7a9' }),
    food('hot_sour_potato', '酸辣土豆丝', '家常菜', '🥔', 92, 1.8, 14.5, 3.2, { aliases: ['土豆丝'], baseOil: 8, noOil: false, spicy: true, servings: ['一盘 200g'], servingGrams: 200, color: '#dfbd78' }),
    food('mushroom_chicken', '香菇滑鸡', '家常菜', '🍄', 132, 14.5, 5.0, 6.2, { aliases: ['香菇鸡肉'], allergens: ['大豆'], baseOil: 8, noOil: false, tags: ['highProtein'], cookMinutes: 20, cookware: ['炒锅', '蒸锅'], servings: ['一份 220g'], servingGrams: 220, color: '#b89377' }),
    food('tomato_beef', '番茄炖牛腩', '家常菜', '🍲', 148, 13.0, 5.5, 8.0, { aliases: ['番茄牛肉'], baseOil: 6, noOil: false, tags: ['highProtein'], cookMinutes: 40, cookware: ['炖锅'], servings: ['一份 250g'], servingGrams: 240, color: '#d58e77' }),
    food('coriander_beef', '香菜拌牛肉', '家常菜', '🥗', 126, 17.5, 2.0, 5.2, { aliases: ['凉拌牛肉'], allergens: ['大豆'], cilantro: true, tags: ['highProtein'], noCook: true, servings: ['一份 180g'], servingGrams: 180, color: '#ba8b74' }),

    // 便利店与外卖
    food('ready_chicken', '即食鸡胸肉', '便利店', '🍗', 126, 23.5, 3.0, 2.5, { aliases: ['鸡胸肉即食'], allergens: ['大豆'], tags: ['highProtein', 'noCook'], noCook: true, servings: ['一袋 100g'], servingGrams: 100, priceTier: 2, color: '#e3b392' }),
    food('onigiri', '三文鱼饭团', '便利店', '🍙', 171, 4.2, 31.0, 3.2, { aliases: ['饭团'], allergens: ['海鲜', '大豆'], noCook: true, servings: ['一个 110g'], servingGrams: 110, color: '#e8d8bd' }),
    food('tea_egg', '茶叶蛋', '便利店', '🥚', 151, 12.5, 2.5, 10.0, { aliases: ['卤蛋'], allergens: ['鸡蛋', '大豆'], tags: ['highProtein'], noCook: true, servings: ['一个 50g'], servingGrams: 50, color: '#d4aa86' }),
    food('instant_congee', '即食鸡丝粥', '便利店', '🥣', 68, 4.2, 10.0, 1.3, { aliases: ['鸡丝粥'], allergens: ['大豆'], noCook: true, servings: ['一杯 300g'], servingGrams: 300, color: '#eee2cb' }),
    food('milk_tea', '珍珠奶茶', '奶茶', '🧋', 92, 1.2, 14.0, 3.5, { aliases: ['奶茶'], allergens: ['牛奶'], tags: ['sweet'], servings: ['中杯 500ml', '大杯 700ml'], servingGrams: 500, color: '#cda98c', estimated: true }),
    food('sugar_free_tea', '无糖茶', '饮品', '🍵', 0, 0, 0, 0, { aliases: ['乌龙茶', '绿茶'], noCook: true, vegetarian: true, servings: ['一瓶 500ml'], servingGrams: 500, color: '#a8c5a0' }),

    // 其他常用食材
    food('olive_oil', '食用油', '零食', '🫗', 899, 0, 0, 99.9, { aliases: ['植物油', '橄榄油'], baseOil: 0, noOil: true, servings: ['1 瓷勺 10g'], servingGrams: 10, color: '#e8ce7e' }),
    food('almonds', '原味巴旦木', '零食', '🌰', 579, 21.2, 21.6, 49.9, { aliases: ['杏仁', '坚果'], allergens: ['坚果'], vegetarian: true, noCook: true, servings: ['一小把 15g'], servingGrams: 15, color: '#c69c76' }),
    food('peanut', '花生', '零食', '🥜', 567, 25.8, 16.1, 49.2, { aliases: ['花生米'], allergens: ['花生'], vegetarian: true, noCook: true, servings: ['一小把 15g'], servingGrams: 15, color: '#d1a279' }),
    food('seaweed_soup', '紫菜蛋花汤', '家常菜', '🍲', 32, 2.2, 2.2, 1.6, { aliases: ['紫菜汤'], allergens: ['鸡蛋'], baseOil: 2, noOil: false, servings: ['一碗 250g'], servingGrams: 250, color: '#a4a782' })
  ];

  const mealMeta = {
    breakfast: { key: 'breakfast', label: '早餐', icon: '🌅', time: '07:30', defaultShare: 0.25 },
    lunch: { key: 'lunch', label: '午餐', icon: '☀️', time: '12:00', defaultShare: 0.35 },
    snack: { key: 'snack', label: '加餐', icon: '🍎', time: '15:30', defaultShare: 0.10 },
    dinner: { key: 'dinner', label: '晚餐', icon: '🌙', time: '18:30', defaultShare: 0.30 }
  };

  const recipes = [
    {
      id: 'r_tomato_egg_rice', name: '番茄滑蛋糙米饭', emoji: '🍅', color: '#f0b49e', time: 22,
      desc: '酸甜番茄配嫩滑鸡蛋，一碗里有主食也有蛋白质。', tastes: ['咸鲜', '清淡'], tags: ['家常', '一碗餐'],
      costTier: 2, cookware: ['炒锅', '电饭煲'], noCook: false, vegetarian: false, ovoLacto: true,
      allergens: ['鸡蛋'], restrictions: [], ingredients: [
        { foodId: 'brown_rice', grams: 150 }, { foodId: 'tomato', grams: 180 }, { foodId: 'egg', grams: 100 }
      ], oil: 8, steps: ['糙米饭提前煮熟盛出。', '番茄切块，小火炒软出汁。', '倒入蛋液轻推至凝固，和番茄拌匀。', '盖在糙米饭上，按口味少盐调味。']
    },
    {
      id: 'r_chicken_quinoa', name: '香煎鸡胸谷物碗', emoji: '🥗', color: '#b8c99a', time: 20,
      desc: '鸡胸肉、谷物和两色蔬菜，适合想补一点蛋白质的一餐。', tastes: ['清淡', '咸鲜'], tags: ['高蛋白', '食材多样'],
      costTier: 3, cookware: ['平底锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: [], restrictions: [], ingredients: [
        { foodId: 'chicken_breast', grams: 130 }, { foodId: 'quinoa', grams: 140 }, { foodId: 'broccoli', grams: 120 }, { foodId: 'cherry_tomato', grams: 80 }
      ], oil: 6, steps: ['鸡胸肉切片，用少量盐和黑胡椒抓匀。', '平底锅刷油，中火煎至两面熟透。', '西兰花焯熟，与藜麦饭、圣女果装碗。', '放上鸡胸肉，按喜好加一点柠檬汁。']
    },
    {
      id: 'r_tofu_greens', name: '豆腐青菜菌菇饭', emoji: '🥬', color: '#acc39a', time: 18,
      desc: '豆腐和菌菇带来饱足感，清爽不费厨房。', tastes: ['清淡', '咸鲜'], tags: ['素食', '一锅餐'],
      costTier: 1, cookware: ['炒锅'], noCook: false, vegetarian: true, ovoLacto: true,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'tofu', grams: 150 }, { foodId: 'mushroom', grams: 100 }, { foodId: 'bokchoy', grams: 150 }, { foodId: 'rice', grams: 140 }
      ], oil: 5, steps: ['豆腐切小块，香菇切片，小白菜洗净。', '锅中少油，先煸香香菇，再放豆腐轻轻翻动。', '加入小白菜炒软，少量生抽调味。', '配米饭装盘。']
    },
    {
      id: 'r_beef_pepper', name: '牛肉彩椒盖饭', emoji: '🥩', color: '#d99a86', time: 20,
      desc: '瘦牛肉配彩椒，咸鲜下饭，主食量看得见。', tastes: ['咸鲜'], tags: ['高蛋白', '快手'],
      costTier: 3, cookware: ['炒锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'lean_beef', grams: 120 }, { foodId: 'bell_pepper', grams: 120 }, { foodId: 'rice', grams: 150 }, { foodId: 'broccoli', grams: 80 }
      ], oil: 8, steps: ['牛肉切薄片，用少量生抽抓匀。', '彩椒切块，西兰花焯熟备用。', '热锅少油，下牛肉快速滑熟，再放彩椒翻炒。', '米饭铺底，盖上牛肉彩椒与西兰花。']
    },
    {
      id: 'r_salmon_tray', name: '三文鱼蔬菜烤盘', emoji: '🐟', color: '#efad94', time: 30,
      desc: '一盘烤熟，少看火；三文鱼和蔬菜一起出炉。', tastes: ['清淡', '咸鲜'], tags: ['烤箱', '高蛋白'],
      costTier: 4, cookware: ['烤箱'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['海鲜'], restrictions: [], ingredients: [
        { foodId: 'salmon', grams: 110 }, { foodId: 'potato', grams: 150 }, { foodId: 'broccoli', grams: 120 }, { foodId: 'bell_pepper', grams: 80 }
      ], oil: 8, steps: ['土豆切小块，先微波或蒸至半熟。', '三文鱼和蔬菜铺在烤盘上，刷一半油。', '200℃ 烤约 15 分钟，中途补刷剩余油。', '出炉后用黑胡椒和少量盐调味。']
    },
    {
      id: 'r_shrimp_egg', name: '虾仁玉米蒸蛋', emoji: '🍤', color: '#f0d5a9', time: 18,
      desc: '口感软嫩的一份蒸菜，搭配主食也很合适。', tastes: ['清淡', '咸鲜'], tags: ['蒸菜', '高蛋白'],
      costTier: 3, cookware: ['蒸锅'], noCook: false, vegetarian: false, ovoLacto: true,
      allergens: ['海鲜', '鸡蛋'], restrictions: [], ingredients: [
        { foodId: 'shrimp', grams: 90 }, { foodId: 'egg', grams: 100 }, { foodId: 'corn', grams: 100 }, { foodId: 'bokchoy', grams: 100 }
      ], oil: 3, steps: ['鸡蛋打散，加入约 1.5 倍温水搅匀过筛。', '虾仁和玉米铺入碗中，倒入蛋液。', '水开后中小火蒸 10 至 12 分钟。', '出锅淋少量油和生抽。']
    },
    {
      id: 'r_chickpea_bowl', name: '鹰嘴豆能量碗', emoji: '🫘', color: '#e2c58e', time: 12,
      desc: '谷物、豆类和蔬菜组合，适合不想开火的中午。', tastes: ['清淡', '喜酸'], tags: ['免开火', '素食'],
      costTier: 2, cookware: [], noCook: true, vegetarian: true, ovoLacto: true,
      allergens: [], restrictions: ['不吃香菜'], ingredients: [
        { foodId: 'chickpea', grams: 100 }, { foodId: 'brown_rice', grams: 130 }, { foodId: 'cucumber', grams: 100 }, { foodId: 'cherry_tomato', grams: 100 }, { foodId: 'edamame', grams: 60 }
      ], oil: 5, steps: ['即食糙米饭加热或放至常温。', '鹰嘴豆、毛豆仁沥干，黄瓜切丁。', '所有食材装碗，圣女果对半切。', '淋少量橄榄油和果醋拌匀。']
    },
    {
      id: 'r_tuna_wrap', name: '金枪鱼全麦卷', emoji: '🌯', color: '#d9b787', time: 8,
      desc: '不用开火，卷一卷就能带走。', tastes: ['清淡', '咸鲜'], tags: ['免开火', '快手'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: false,
      allergens: ['海鲜', '小麦'], restrictions: [], ingredients: [
        { foodId: 'whole_bread', grams: 70 }, { foodId: 'tuna', grams: 80 }, { foodId: 'lettuce', grams: 60 }, { foodId: 'cucumber', grams: 80 }, { foodId: 'corn', grams: 60 }
      ], oil: 3, steps: ['全麦面包略微压实，铺上生菜。', '金枪鱼沥水后与玉米拌匀。', '铺上黄瓜条，淋少量油，卷紧对半切开。']
    },
    {
      id: 'r_store_combo', name: '便利店轻食组合', emoji: '🍱', color: '#c4c998', time: 5,
      desc: '不需要厨房的便利店组合，赶时间也能好好吃一餐。', tastes: ['清淡', '咸鲜'], tags: ['免开火', '便利店'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: false,
      allergens: ['大豆', '小麦'], restrictions: [], ingredients: [
        { foodId: 'ready_chicken', grams: 100 }, { foodId: 'corn', grams: 150 }, { foodId: 'whole_bread', grams: 35 }, { foodId: 'cherry_tomato', grams: 100 }
      ], oil: 0, steps: ['挑选配料表清晰的即食鸡胸肉。', '搭配即食玉米和全麦面包。', '加一盒圣女果或黄瓜，饮料选无糖茶。']
    },
    {
      id: 'r_apple_yogurt', name: '苹果酸奶燕麦杯', emoji: '🥣', color: '#efd7b7', time: 6,
      desc: '早餐或加餐都方便，前一晚也能准备。', tastes: ['喜甜', '清淡'], tags: ['免开火', '早餐'],
      costTier: 2, cookware: [], noCook: true, vegetarian: false, ovoLacto: true,
      allergens: ['牛奶', '小麦'], restrictions: [], ingredients: [
        { foodId: 'yogurt', grams: 150 }, { foodId: 'oats', grams: 35 }, { foodId: 'apple', grams: 120 }, { foodId: 'almonds', grams: 10 }
      ], oil: 0, steps: ['苹果洗净切小丁。', '酸奶铺底，加入燕麦片拌匀。', '铺上苹果丁和巴旦木碎，冷藏或直接食用。']
    },
    {
      id: 'r_spinach_tofu_rice', name: '菠菜豆腐饭', emoji: '🍲', color: '#a7bd8e', time: 18,
      desc: '家常食材的一碗餐，口味清淡，蔬菜量充足。', tastes: ['清淡'], tags: ['家常', '素食'],
      costTier: 1, cookware: ['炒锅'], noCook: false, vegetarian: true, ovoLacto: true,
      allergens: ['大豆'], restrictions: [], ingredients: [
        { foodId: 'silken_tofu', grams: 180 }, { foodId: 'spinach', grams: 150 }, { foodId: 'rice', grams: 140 }, { foodId: 'mushroom', grams: 60 }
      ], oil: 6, steps: ['菠菜焯水后切段，香菇切片。', '锅中少油炒香香菇，加入内酯豆腐轻推。', '放入菠菜，少量盐调味。', '搭配米饭盛出。']
    },
    {
      id: 'r_spicy_chicken', name: '酸辣鸡丝土豆饭', emoji: '🌶️', color: '#df947a', time: 20,
      desc: '酸辣开胃，鸡丝补充蛋白质，土豆丝当一部分主食。', tastes: ['喜辣', '喜酸'], tags: ['家常', '高蛋白'],
      costTier: 2, cookware: ['炒锅'], noCook: false, vegetarian: false, ovoLacto: false,
      allergens: ['大豆'], restrictions: ['不吃辣'], spicy: true, ingredients: [
        { foodId: 'chicken_breast', grams: 100 }, { foodId: 'potato', grams: 160 }, { foodId: 'bell_pepper', grams: 60 }, { foodId: 'rice', grams: 80 }
      ], oil: 8, steps: ['鸡胸肉煮熟撕丝，土豆切细丝泡水。', '热锅少油，放土豆丝和彩椒丝快炒。', '加入鸡丝、少量醋和生抽翻匀。', '搭配小半碗米饭。']
    }
  ];

  const clothes = [
    { id: 'c1', name: '燕麦色针织开衫', emoji: '🧥', color: '#d7b99d', category: '外套', occasion: ['通勤', '约会'], warmth: '微凉', favorite: true },
    { id: 'c2', name: '奶油白衬衫', emoji: '👔', color: '#f3ebdd', category: '上衣', occasion: ['通勤', '休闲'], warmth: '四季', favorite: true },
    { id: 'c3', name: '雾粉直筒裙', emoji: '👗', color: '#dcb0aa', category: '下装', occasion: ['约会', '休闲'], warmth: '春夏', favorite: true },
    { id: 'c4', name: '浅蓝牛仔裤', emoji: '👖', color: '#9bb2c7', category: '下装', occasion: ['通勤', '休闲', '出行'], warmth: '四季', favorite: true },
    { id: 'c5', name: '鼠尾草绿卫衣', emoji: '🧶', color: '#a9b797', category: '上衣', occasion: ['休闲', '出行'], warmth: '微凉', favorite: false },
    { id: 'c6', name: '米色风衣', emoji: '🧥', color: '#c8ae88', category: '外套', occasion: ['通勤', '出行'], warmth: '微凉', favorite: true },
    { id: 'c7', name: '帆布托特包', emoji: '👜', color: '#e0d0b8', category: '配饰', occasion: ['通勤', '出行', '休闲'], warmth: '四季', favorite: true },
    { id: 'c8', name: '白色软底鞋', emoji: '👟', color: '#ece7df', category: '鞋履', occasion: ['通勤', '休闲', '出行'], warmth: '四季', favorite: true }
  ];

  const rooms = [
    { id: 'sunroom', name: '晨光小窗', icon: '🪟', need: 0, desc: '第一间小屋，已经住得很舒服啦。', position: '0% 18%' },
    { id: 'bakery', name: '早餐角', icon: '🥐', need: 8, desc: '有一张小圆桌，早上会飘来面包香。', position: '35% 18%' },
    { id: 'garden', name: '薄荷阳台', icon: '🪴', need: 16, desc: '种了几盆薄荷，风一吹就晃呀晃。', position: '68% 18%' },
    { id: 'studio', name: '贴纸工作台', icon: '✂️', need: 28, desc: '摆满纸胶带和贴纸的小工作台。', position: '100% 18%' }
  ];

  const takeoutOptions = {
    lunch: [
      { id: 'to_malatang', name: '麻辣烫', kind: '外卖', proteinRange: [24, 34], kcalRange: [480, 620], tip: '少油汤底，多选豆制品与绿叶菜，主食选半份红薯粉', allergens: ['大豆'], restrictions: ['不吃辣'], spicy: true },
      { id: 'to_wrap', name: '全麦卷饼', kind: '外卖', proteinRange: [20, 28], kcalRange: [400, 520], tip: '酱汁分装，加一份鸡肉或鸡蛋，配无糖茶', allergens: ['小麦', '鸡蛋'], restrictions: [], spicy: false },
      { id: 'to_rice_bowl', name: '盖饭', kind: '外卖', proteinRange: [22, 32], kcalRange: [480, 640], tip: '米饭减半，加一份青菜，酱汁另放', allergens: ['大豆'], restrictions: [], spicy: false },
      { id: 'to_light', name: '轻食鸡胸碗', kind: '外卖', proteinRange: [26, 36], kcalRange: [420, 560], tip: '酱汁分装，加一份鸡蛋，主食选谷物', allergens: ['鸡蛋'], restrictions: [], spicy: false }
    ],
    dinner: [
      { id: 'to_noodle', name: '清汤米线', kind: '外卖', proteinRange: [20, 28], kcalRange: [430, 560], tip: '选清汤，加一份牛肉或豆腐，少喝汤', allergens: ['大豆'], restrictions: [], spicy: false },
      { id: 'to_store', name: '便利店组合', kind: '便利店', proteinRange: [22, 30], kcalRange: [420, 540], tip: '饭团 + 即食鸡胸肉 + 无糖茶，再配一份蔬菜', allergens: ['海鲜', '大豆'], restrictions: [], spicy: false },
      { id: 'to_congee', name: '粥铺套餐', kind: '外卖', proteinRange: [16, 24], kcalRange: [350, 480], tip: '选杂粮粥，配鸡蛋和一份时蔬，咸菜少量', allergens: ['鸡蛋'], restrictions: [], spicy: false },
      { id: 'to_oden', name: '便利店关东煮', kind: '便利店', proteinRange: [18, 26], kcalRange: [320, 450], tip: '选萝卜、海带、豆腐和鸡蛋，少选丸子', allergens: ['鸡蛋', '大豆', '海鲜'], restrictions: [], spicy: false }
    ]
  };

  const reviewTemplates = {
    fullMeals: [
      { summary: '今天三餐都贴好了，手账满满当当。', discovery: '早餐和午餐都留下了记录，晚餐也有好好安排，全天的饮食节奏比较完整。', advice: '明天可以照着今天的节奏来，不用算得太紧，觉得舒服就很好。' },
      { summary: '今天的贴纸排得整整齐齐，壳壳都看见啦。', discovery: '三餐都有记录，食材里有主食也有蔬菜，整体搭配有自己的节奏。', advice: '明天可以试着在午餐加一份蛋白质，其他照旧就好。' }
    ],
    twoMeals: [
      { summary: '今天留下了两枚贴纸，壳壳已经看到你的午餐和晚餐。', discovery: '暂时还看不出早餐的习惯，晚餐的蔬菜量比午餐少一些，可以多留意。', advice: '明天如果方便，早餐加一杯牛奶或一个鸡蛋，不用改变其他餐。' },
      { summary: '今天也有认真照顾自己，两餐都留下了小贴纸。', discovery: '记录里午餐和晚餐都有出现，早餐的空位还在，暂时看不出更细的规律。', advice: '明天可以先准备一份不用开火的早餐，比如牛奶配全麦面包。' }
    ],
    over: [
      { summary: '今天吃得饱饱的，身体会记得这份满足。', discovery: '晚餐的记录比早午餐更丰盛，晚上还有一次加餐，今天的节奏比较集中在后半段。', advice: '明天照常吃三餐，下午加一份水果，看看能不能把加餐提前一点。' },
      { summary: '今天的食物贴纸很热闹，壳壳陪你慢慢消化。', discovery: '从记录看，今天的加餐和晚餐靠得比较近，白天前半段相对简单一些。', advice: '明天先把午餐吃踏实，晚餐按饿不饿来准备就好。' }
    ],
    noMeals: [
      { summary: '今天还没有食物贴纸，壳壳先记下你喝的水和动过的那些时刻。', discovery: '饮食方面暂时没有足够记录，看不出规律。', advice: '睡前如果方便，贴一张今天吃过的任意一餐，哪怕只是一杯牛奶。' },
      { summary: '今天的手账里还没有餐食贴纸，空白的角落也给你留着。', discovery: '目前只有饮水与活动记录，饮食信息不足，壳壳先不猜。', advice: '明天想起哪一餐，就随手贴一张，不需要把每一口都记全。' }
    ],
    oneMeal: [
      { summary: '今天留下了一枚贴纸，壳壳知道你有好好吃一餐。', discovery: '暂时只有一餐的记录，还看不出全天饮食节奏，其他餐次先留白。', advice: '明天如果方便，再多贴一餐就很好，一杯牛奶或一个水果也算。' },
      { summary: '今天有一枚贴纸安静地待在日历里，壳壳看到啦。', discovery: '目前记录还不够完整，无法判断餐次分布，先不急着下结论。', advice: '明天可以选一个最不容易忘记的餐次，继续贴上一枚。' }
    ],
    easyFull: [
      { summary: '今天三餐都贴好了，手账满满当当。', discovery: '早餐和午餐都有主食和蛋白质，晚餐的蔬菜种类比较多，节奏很稳。', advice: '明天可以照着今天的节奏来，不用算数字，觉得舒服就好。' },
      { summary: '今天的贴纸把日历装点得很充实。', discovery: '三餐都有记录，蔬菜和主食都有出现，整体是一份很安稳的日常。', advice: '明天继续留意饿和饱的感觉，按自己的节奏吃就好。' }
    ]
  };

  KD.DATA = { foods, mealMeta, recipes, clothes, rooms, takeoutOptions, reviewTemplates };
})();

;
/* ---- domain.js ---- */
﻿(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const foodMap = new Map(D.foods.map((f) => [f.id, f]));
  const recipeMap = new Map(D.recipes.map((r) => [r.id, r]));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const round = (n, digits = 0) => { const p = Math.pow(10, digits); return Math.round(n * p) / p; };
  const pad = (n) => String(n).padStart(2, '0');

  function dateFromKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }
  function dateKey(date = new Date()) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
  function addDays(key, amount) { const d = dateFromKey(key); d.setDate(d.getDate() + amount); return dateKey(d); }
  function diffDays(a, b) { return Math.round((dateFromKey(b) - dateFromKey(a)) / 86400000); }
  function monthKey(key) { return String(key).slice(0, 7); }
  function weekdayShort(key) { return ['日', '一', '二', '三', '四', '五', '六'][dateFromKey(key).getDay()]; }
  function formatDate(key, style = 'long') {
    const d = dateFromKey(key);
    if (style === 'short') return `${d.getMonth() + 1}月${d.getDate()}日`;
    if (style === 'md') return `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
    if (style === 'week') return `周${weekdayShort(key)}`;
    if (style === 'full') return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · 周${weekdayShort(key)}`;
    return `${d.getMonth() + 1}月${d.getDate()}日 周${weekdayShort(key)}`;
  }
  function uid(prefix = 'id') { return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`; }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function hashString(str) { let h = 2166136261; for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  }
  function splitCustom(value) { return String(value || '').split(/[，,、;；\n]/).map((s) => s.trim()).filter(Boolean); }

  function getFood(id) { return foodMap.get(id) || null; }
  function getRecipe(id) { return recipeMap.get(id) || null; }

  function foodNutrition(food, grams) {
    const g = Math.max(0, Number(grams) || 0);
    return { kcal: food.kcal * g / 100, p: food.p * g / 100, c: food.c * g / 100, f: food.f * g / 100 };
  }
  function itemNutrition(item) {
    const food = item.foodId ? getFood(item.foodId) : null;
    const g = Math.max(0, Number(item.grams) || 0);
    if (food) return foodNutrition(food, g);
    if (item.per100) return { kcal: item.per100.kcal * g / 100, p: item.per100.p * g / 100, c: item.per100.c * g / 100, f: item.per100.f * g / 100 };
    return { kcal: Number(item.kcal) || 0, p: Number(item.p) || 0, c: Number(item.c) || 0, f: Number(item.f) || 0 };
  }

  function calcRecord(record) {
    let kcal = 0, p = 0, c = 0, f = 0;
    let low = 0, high = 0, pLow = 0, pHigh = 0, cLow = 0, cHigh = 0, fLow = 0, fHigh = 0;
    let hasEstimate = false;
    (record.items || []).forEach((item) => {
      const n = itemNutrition(item);
      kcal += n.kcal; p += n.p; c += n.c; f += n.f;
      const spread = item.estimated ? (Number(item.spread) || 0.12) : 0;
      if (spread) hasEstimate = true;
      low += n.kcal * (1 - spread); high += n.kcal * (1 + spread);
      pLow += n.p * (1 - spread); pHigh += n.p * (1 + spread);
      cLow += n.c * (1 - spread); cHigh += n.c * (1 + spread);
      fLow += n.f * (1 - spread); fHigh += n.f * (1 + spread);
    });
    const oil = Math.max(0, Number(record.oil) || 0);
    kcal += oil * 9; f += oil;
    low += oil * 9; high += oil * 9; fLow += oil; fHigh += oil;
    return {
      kcal: round(kcal), p: round(p, 1), c: round(c, 1), f: round(f, 1),
      low: round(low), high: round(high), pLow: round(pLow, 1), pHigh: round(pHigh, 1),
      cLow: round(cLow, 1), cHigh: round(cHigh, 1), fLow: round(fLow, 1), fHigh: round(fHigh, 1),
      hasEstimate
    };
  }

  function needsOil(items) {
    return (items || []).some((item) => {
      const food = item.foodId ? getFood(item.foodId) : null;
      return food && (!food.noOil || food.baseOil > 0) && food.id !== 'olive_oil';
    });
  }
  function defaultOil(items) {
    return (items || []).reduce((sum, item) => {
      const food = item.foodId ? getFood(item.foodId) : null;
      return sum + (food && !food.noOil ? Number(food.baseOil) || 0 : 0);
    }, 0);
  }
  function dominantType(recordOrTotals) {
    const t = recordOrTotals && recordOrTotals.kcal != null ? recordOrTotals : calcRecord(recordOrTotals || {});
    const pe = t.p * 4, ce = t.c * 4, fe = t.f * 9;
    const total = pe + ce + fe;
    if (total <= 0) return { type: 'balanced', label: '均衡型', char: '衡', color: '#c6ae86', text: '均衡型' };
    const arr = [
      { type: 'protein', val: pe, label: '蛋白质倾向', char: '蛋', color: '#79b7aa', text: '蛋白质倾向' },
      { type: 'carb', val: ce, label: '碳水倾向', char: '碳', color: '#e5c35c', text: '碳水倾向' },
      { type: 'fat', val: fe, label: '脂肪倾向', char: '脂', color: '#e99a8c', text: '脂肪倾向' }
    ].sort((a, b) => b.val - a.val);
    return arr[0].val / total >= 0.5 ? arr[0] : { type: 'balanced', label: '均衡型', char: '衡', color: '#c6ae86', text: '均衡型' };
  }
  function stickerSize(kcal) {
    if (kcal <= 250) return 'S';
    if (kcal <= 500) return 'M';
    if (kcal <= 750) return 'L';
    return 'XL';
  }

  function calcTDEE(profile) {
    const weight = Number(profile.weight) || 58;
    const height = Number(profile.height) || 162;
    const age = Number(profile.age) || 28;
    const sex = profile.sex || 'unknown';
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (sex === 'male') bmr += 5;
    else if (sex === 'female') bmr -= 161;
    else bmr -= 78;
    const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
    return Math.round(bmr * (factors[profile.activity] || 1.375));
  }
  function energyFloor(sex) { return sex === 'female' ? 1200 : 1500; }
  function computeMacros(target) {
    const p = Math.round(target * 0.25 / 4);
    const f = Math.round(target * 0.30 / 9);
    let c = Math.round((target - p * 4 - f * 9) / 4);
    if (c < 0) c = 0;
    return { protein: p, carbs: c, fat: f };
  }
  function macroKcal(m) { return m.protein * 4 + m.carbs * 4 + m.fat * 9; }
  function computePlanMetrics(form, profile) {
    const merged = Object.assign({}, profile || {}, form || {});
    const tdee = calcTDEE(merged);
    const floor = energyFloor(merged.sex);
    const bmi = merged.height ? merged.weight / Math.pow(merged.height / 100, 2) : null;
    const flags = Array.isArray(merged.healthFlags) ? merged.healthFlags : [];
    const unsafe = Number(merged.age) < 18 || bmi < 18.5 || flags.some((f) => ['pregnant', 'breastfeeding', 'minor', 'underweight', 'eating_disorder', 'chronic'].includes(f));
    const deficitWanted = { gentle: 200, steady: 350, focused: 500 }[merged.intensity] || 350;
    let target, deficit, floorApplied = false, maintenanceOnly = false;
    if (unsafe) {
      maintenanceOnly = true;
      target = Math.max(floor, Math.round(tdee / 10) * 10);
      deficit = Math.max(0, tdee - target);
      floorApplied = target > tdee;
    } else {
      const rawTarget = tdee - deficitWanted;
      if (tdee <= floor) { target = floor; deficit = 0; floorApplied = true; }
      else { target = Math.max(floor, rawTarget); floorApplied = rawTarget < floor; deficit = tdee - target; }
    }
    const macros = computeMacros(target);
    return { tdee, floor, target, deficit, floorApplied, maintenanceOnly, unsafe, bmi: bmi ? round(bmi, 1) : null, macros, rawDeficit: deficitWanted };
  }

  function normalizeText(s) { return String(s || '').trim().toLowerCase(); }
  function nutritionText(food) { return normalizeText([food.name, ...(food.aliases || []), ...(food.tags || [])].join(' ')); }
﻿  const ALLERGEN_GROUPS = [
    { canonical: '花生', terms: ['花生', 'peanut', '花生过敏'] },
    { canonical: '坚果', terms: ['坚果', '杏仁', '巴旦木', '核桃', '腰果', '榛子', '开心果', '夏威夷果', '碧根果', '坚果过敏'] },
    { canonical: '牛奶', terms: ['牛奶', '乳制品', '奶制品', '乳糖', '奶', '乳', '牛奶过敏'] },
    { canonical: '鸡蛋', terms: ['鸡蛋', '蛋类', '蛋', '鸡蛋过敏'] },
    { canonical: '小麦', terms: ['小麦', '麸质', '面筋', '面包', '面条', '燕麦', '小麦过敏'] },
    { canonical: '大豆', terms: ['大豆', '豆制品', '豆腐', '豆浆', '毛豆', '酱油', '大豆过敏'] },
    { canonical: '海鲜', terms: ['海鲜', '鱼类', '鱼', '虾', '蟹', '贝', '水产', '海鲜过敏'] }
  ];
  function allergenMatches(food, token) {
    const raw = normalizeText(token);
    if (!raw || raw === '其他') return false;
    const group = ALLERGEN_GROUPS.find((g) => g.terms.some((term) => raw.includes(term) || term.includes(raw)));
    const synonyms = group ? Array.from(new Set([group.canonical, ...group.terms])) : [raw];
    if ((food.allergens || []).some((a) => normalizeText(a) === raw || synonyms.includes(normalizeText(a)) || (group && normalizeText(a) === group.canonical))) return true;
    const text = nutritionText(food);
    return synonyms.some((s) => s.length >= 2 || s === '蛋' || s === '奶' || s === '乳' ? text.includes(s) : (text.includes(s) || (food.allergens || []).includes(s)));
  }
  function restrictionMatches(food, token) {
    const raw = normalizeText(token);
    if (!raw) return false;
    if (['素食', '吃素', '纯素'].includes(raw)) return !(food.vegetarian || ['主食', '蔬菜', '水果'].includes(food.category));
    let t = raw.replace(/^(不吃|不要|忌口|忌|避免|不能吃|不吃|对)/, '').replace(/过敏$/, '').trim();
    if (t === '辣' || raw === '不吃辣') return !!food.spicy;
    if (t === '香菜') return !!food.cilantro;
    if (t === '动物内脏' || t === '内脏') return !!food.organ || /肝|肚|肠|心|肾/.test(food.name);
    return nutritionText(food).includes(t || raw);
  }
  function allergenAllowed(food, form) {
    const list = [...(form.allergens || []), ...(form.customAllergens || [])];
    return !list.some((a) => allergenMatches(food, a));
  }
  function restrictionAllowed(food, form) {
    return !(form.restrictions || []).some((r) => restrictionMatches(food, r));
  }
  function foodAllowed(food, form, opts = {}) {
    if (!food) return false;
    if (!allergenAllowed(food, form)) return false;
    if (!opts.ignoreRestrictions && !restrictionAllowed(food, form)) return false;
    return true;
  }
  function recipeAllowed(recipe, form) {
    const list = [...(form.allergens || []), ...(form.customAllergens || [])];
    if ((recipe.allergens || []).some((a) => list.some((x) => normalizeText(a) === normalizeText(x) || allergenMatches({ name: a, aliases: [], allergens: [a], tags: [] }, x)))) return false;
    if ((form.restrictions || []).includes('素食') && !recipe.vegetarian) return false;
    if ((form.restrictions || []).includes('不吃辣') && (recipe.spicy || (recipe.ingredients || []).some((it) => { const f = getFood(it.foodId); return f && f.spicy; }))) return false;
    if ((form.restrictions || []).some((r) => r && r !== '素食' && r !== '不吃辣' && r !== '不吃香菜' && r !== '不吃动物内脏')) {
      if ((recipe.ingredients || []).some((it) => restrictionMatches(getFood(it.foodId) || {}, r))) return false;
    }
    return recipe.ingredients.every((it) => { const f = getFood(it.foodId); return f && allergenAllowed(f, form); });
  }

  function recipeNutrition(recipe, portions = 1) {
    let kcal = 0, p = 0, c = 0, f = 0;
    recipe.ingredients.forEach((it) => {
      const food = getFood(it.foodId); if (!food) return;
      const n = foodNutrition(food, it.grams * portions);
      kcal += n.kcal; p += n.p; c += n.c; f += n.f;
    });
    const oil = (recipe.oil || 0) * portions;
    kcal += oil * 9; f += oil;
    return { kcal: round(kcal), p: round(p, 1), c: round(c, 1), f: round(f, 1), oil: round(oil, 1) };
  }

  // ------- Targets and day summaries -------
  function maintenanceSnapshot(state, date) {
    const profile = Object.assign({}, state.user, (state.plan && state.plan.form) || {});
    const tdee = calcTDEE(profile), floor = energyFloor(profile.sex);
    const target = Math.max(floor, tdee);
    const macros = computeMacros(target);
    return { date, target, kcal: target, protein: macros.protein, carbs: macros.carbs, fat: macros.fat, proteinTarget: macros.protein, carbsTarget: macros.carbs, fatTarget: macros.fat, tdee, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: target > tdee, note: '维持估算，尚未制定计划', effectiveAt: date };
  }
  function normalizeTarget(t) {
    if (!t) return null;
    const macros = t.macros || { protein: t.protein ?? t.proteinTarget ?? 0, carbs: t.carbs ?? t.carbsTarget ?? 0, fat: t.fat ?? t.fatTarget ?? 0 };
    return Object.assign({}, t, {
      target: Number(t.target ?? t.kcal), kcal: Number(t.target ?? t.kcal),
      protein: Number(macros.protein), carbs: Number(macros.carbs), fat: Number(macros.fat),
      proteinTarget: Number(macros.protein), carbsTarget: Number(macros.carbs), fatTarget: Number(macros.fat)
    });
  }
  function getTarget(state, date) {
    if (state.targets && state.targets[date]) return normalizeTarget(state.targets[date]);
    let prev = null;
    Object.keys(state.targets || {}).filter((k) => k <= date).sort().forEach((k) => { prev = state.targets[k]; });
    if (prev) return normalizeTarget(Object.assign({}, prev, { date, fallback: true }));
    if (state.plan && state.plan.active) {
      return normalizeTarget({ date, target: state.plan.target, macros: state.plan.macros, tdee: state.plan.tdee, deficit: state.plan.deficit, source: 'plan', planVersion: state.plan.version, floorApplied: state.plan.floorApplied, effectiveAt: date });
    }
    return normalizeTarget(maintenanceSnapshot(state, date));
  }
  function writeTargetRange(state, startDate, days, targetData) {
    state.targets = state.targets || {};
    for (let i = 0; i < days; i += 1) {
      const date = addDays(startDate, i);
      state.targets[date] = normalizeTarget(Object.assign({}, targetData, { date, effectiveAt: date }));
    }
  }
  function recordsForDate(state, date) { return (state.records || []).filter((r) => r.date === date); }
  function exercisesForDate(state, date) { return (state.exercises && state.exercises[date]) || []; }
  function waterForDate(state, date) { return Number((state.waters && state.waters[date]) || 0); }
  function daySummary(state, date) {
    const target = getTarget(state, date);
    const records = recordsForDate(state, date);
    const actual = records.filter((r) => r.status === 'actual');
    const planned = records.filter((r) => r.status === 'planned');
    const sumRecords = (list) => list.reduce((acc, r) => {
      const n = calcRecord(r); acc.kcal += n.kcal; acc.p += n.p; acc.c += n.c; acc.f += n.f; acc.low += n.low; acc.high += n.high; acc.hasEstimate = acc.hasEstimate || n.hasEstimate; return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0, low: 0, high: 0, hasEstimate: false });
    const a = sumRecords(actual), pl = sumRecords(planned);
    const ex = exercisesForDate(state, date);
    const exerciseKcal = ex.reduce((s, e) => s + (Number(e.kcal) || 0), 0);
    const exerciseMin = ex.reduce((s, e) => s + (Number(e.minutes) || 0), 0);
    const water = waterForDate(state, date);
    return {
      date, target, actualRecords: actual, plannedRecords: planned, records,
      actualKcal: round(a.kcal), actualP: round(a.p, 1), actualC: round(a.c, 1), actualF: round(a.f, 1),
      low: round(a.low), high: round(a.high), hasEstimate: a.hasEstimate,
      plannedKcal: round(pl.kcal), plannedP: round(pl.p, 1), plannedC: round(pl.c, 1), plannedF: round(pl.f, 1),
      remaining: round(target.target - a.kcal), preRemaining: round(target.target - a.kcal - pl.kcal),
      ratio: target.target ? a.kcal / target.target : 0,
      over110: actual.length > 0 && a.kcal > target.target * 1.1,
      actualCount: actual.length, plannedCount: planned.length, stickerCount: records.length,
      water, waterGoal: Number(state.settings.waterGoal) || 1800,
      exerciseKcal: round(exerciseKcal), exerciseMin: round(exerciseMin), exercises: ex
    };
  }
  function getGap(state, date) {
    const s = daySummary(state, date);
    const t = s.target;
    const nextMeal = suggestMealByHour(new Date().getHours());
    return {
      summary: s, nextMeal,
      kcalGap: Math.round(t.target - s.actualKcal - s.plannedKcal),
      pGap: round(Math.max(0, t.protein - s.actualP - s.plannedP), 1),
      cGap: round(Math.max(0, t.carbs - s.actualC - s.plannedC), 1),
      fGap: round(Math.max(0, t.fat - s.actualF - s.plannedF), 1)
    };
  }
  function suggestMealByHour(hour) {
    if (hour >= 5 && hour < 10.5) return 'breakfast';
    if (hour >= 10.5 && hour < 15) return 'lunch';
    if (hour >= 15 && hour < 17.5) return 'snack';
    if (hour >= 17.5 && hour < 22) return 'dinner';
    return 'snack';
  }

  // ------- Plan generation -------
  const defaultPreferences = {
    tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], takeoutFreq: '说不清',
    kitchen: '有完整厨房', budget: '不想设置', exercise: ['暂时不运动']
  };
  function normalizeForm(form) {
    const out = Object.assign({}, defaultPreferences, form || {});
    out.age = Number(out.age) || 28; out.height = Number(out.height) || 162; out.weight = Number(out.weight) || 58;
    out.sex = out.sex || 'female'; out.activity = out.activity || 'light'; out.intensity = out.intensity || 'steady';
    out.healthFlags = Array.isArray(out.healthFlags) ? out.healthFlags : [];
    out.tastes = Array.isArray(out.tastes) && out.tastes.length ? out.tastes.slice(0, 3) : ['都可以'];
    if (out.tastes.includes('都可以')) out.tastes = ['都可以'];
    out.allergens = Array.from(new Set(Array.isArray(out.allergens) ? out.allergens : []));
    out.customAllergens = Array.isArray(out.customAllergens) ? out.customAllergens : splitCustom(out.customAllergens);
    out.restrictions = Array.from(new Set(Array.isArray(out.restrictions) ? out.restrictions : []));
    return out;
  }
  function pickFiltered(pool, form, dayIndex, offset, used) {
    const allowed = pool.map(getFood).filter((f) => f && foodAllowed(f, form));
    if (!allowed.length) return getFood('rice') || D.foods[0];
    const available = allowed.filter((f) => !used || !used.has(f.id));
    const src = available.length ? available : allowed;
    const picked = src[(dayIndex * 3 + offset) % src.length];
    if (used) used.add(picked.id);
    return picked;
  }
  function makeItem(food, grams) {
    const g = Math.max(0, Math.round(grams));
    const p = round(food.p * g / 100, 1), c = round(food.c * g / 100, 1), f = round(food.f * g / 100, 1);
    return { foodId: food.id, name: food.name, grams: g, kcal: Math.round(p * 4 + c * 4 + f * 9), p, c, f, emoji: food.emoji };
  }
  function mealTotals(items) {
    return items.reduce((a, it) => { a.kcal += it.kcal; a.p += it.p; a.c += it.c; a.f += it.f; return a; }, { kcal: 0, p: 0, c: 0, f: 0 });
  }

  function generatePlanMealPlan(form, metrics) {
    const targetP = metrics.macros.protein, targetC = metrics.macros.carbs, targetF = metrics.macros.fat;
    const noCook = ['无厨房只能加热', '完全不做饭'].includes(form.kitchen);
    const vegOnly = (form.restrictions || []).includes('素食');
    const cheap = ['30 元以内', '31 至 60 元'].includes(form.budget);
    const pickFoods = (ids, needNoCook) => ids.filter((id) => {
      const f = getFood(id);
      return f && foodAllowed(f, form) && (!needNoCook || f.noCook || ['rice', 'mantou', 'sweet_potato'].includes(id)) && (!cheap || f.priceTier <= 3);
    });
    const proteinBreakfast = pickFoods(['egg', 'soy_milk', 'milk', 'yogurt', 'tea_egg', 'tofu', 'ready_chicken', 'edamame', 'chickpea'], noCook);
    const proteinMain = pickFoods(['chicken_breast', 'lean_beef', 'tofu', 'tofu_dried', 'shrimp', 'chicken_thigh', 'salmon', 'ready_chicken', 'egg', 'edamame', 'chickpea'], noCook);
    const proteinSnack = pickFoods(['yogurt', 'milk', 'soy_milk', 'tea_egg', 'edamame', 'ready_chicken', 'silken_tofu', 'chickpea'], noCook);
    const carbPool = pickFoods(['rice', 'brown_rice', 'whole_bread', 'sweet_potato', 'corn', 'potato', 'quinoa', 'oats', 'mantou'], noCook);
    const vegPool = pickFoods(['broccoli', 'spinach', 'tomato', 'cucumber', 'lettuce', 'bokchoy', 'bell_pepper', 'mushroom', 'cherry_tomato', 'seaweed'], noCook);
    const fruitPool = pickFoods(['apple', 'banana', 'blueberry', 'orange', 'cherry_tomato'], false);
    const nutPool = pickFoods(['almonds', 'peanut'], false);
    const mainPool = proteinMain.length ? proteinMain : ['tofu', 'egg', 'ready_chicken', 'chicken_breast'].filter((id) => foodAllowed(getFood(id), form));
    const snackPool = proteinSnack.length ? proteinSnack : mainPool;
    const safeCarb = carbPool.length ? carbPool : ['rice'];
    const safeVeg = vegPool.length ? vegPool : ['broccoli'];
    const safeFruit = fruitPool.length ? fruitPool : ['apple'];
    const days = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const usedMain = new Set();
      let pFoods = [
        pickFiltered(proteinBreakfast.length ? proteinBreakfast : mainPool, form, dayIndex, 0, null),
        pickFiltered(mainPool, form, dayIndex, 1, usedMain),
        pickFiltered(snackPool, form, dayIndex, 2, null),
        pickFiltered(mainPool, form, dayIndex, 3, usedMain)
      ];
      pFoods = pFoods.map((f) => f || getFood('tofu') || D.foods[0]);
      const cFoods = [
        pickFiltered(safeCarb, form, dayIndex, 0, null),
        pickFiltered(safeCarb, form, dayIndex, 1, new Set()),
        pickFiltered(safeCarb, form, dayIndex, 2, new Set())
      ];
      if (cFoods[0].id === cFoods[1].id) {
        const alt = safeCarb.map(getFood).find((f) => f && f.id !== cFoods[0].id && foodAllowed(f, form));
        if (alt) cFoods[1] = alt;
      }
      if (cFoods[1].id === cFoods[2].id) {
        const alt = safeCarb.map(getFood).find((f) => f && f.id !== cFoods[1].id && foodAllowed(f, form));
        if (alt) cFoods[2] = alt;
      }
      const fruitA = getFood(safeFruit[dayIndex % safeFruit.length]);
      const fruitB = getFood(safeFruit[(dayIndex + 1) % safeFruit.length]);
      const vegA = getFood(safeVeg[dayIndex % safeVeg.length]);
      const vegB = getFood(safeVeg[(dayIndex + 1) % safeVeg.length]);
      const fixedItems = [makeItem(fruitA, 100), makeItem(vegA, 150), makeItem(vegB, 160), makeItem(fruitB, 100)];
﻿      const fixedTotals = mealTotals(fixedItems);
      const nutFood = nutPool.length ? getFood(nutPool[dayIndex % nutPool.length]) : null;
      const nutItem = nutFood ? makeItem(nutFood, 8) : null;
      const proteinItems = pFoods.map((f, i) => makeItem(f, clamp(f.servingGrams || (i === 2 ? 80 : 100), 40, 180)));
      const carbItems = cFoods.map((f, i) => makeItem(f, [60, 100, 80][i]));
      const built = [
        { key: 'breakfast', items: [proteinItems[0], carbItems[0], fixedItems[0]] },
        { key: 'lunch', items: [carbItems[1], proteinItems[1], fixedItems[1]] },
        { key: 'snack', items: [proteinItems[2], fixedItems[3]].concat(nutItem ? [nutItem] : []) },
        { key: 'dinner', items: [carbItems[2], proteinItems[3], fixedItems[2]] }
      ];
      const oils = { breakfast: 0, lunch: 6, snack: 0, dinner: 6 };
      const totalMacros = () => built.reduce((acc, m) => {
        const t = mealTotals(m.items); const oil = oils[m.key] || 0;
        acc.p += t.p; acc.c += t.c; acc.f += t.f + oil; acc.kcal += t.kcal + oil * 9; return acc;
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      let totals = totalMacros();
      const adjustItem = (item, food, delta, minG, maxG) => {
        const oldG = item.grams; const newG = clamp(oldG + delta, minG, maxG); if (newG === oldG) return;
        Object.assign(item, makeItem(food, newG));
      };
      // Coordinate descent: flexibly fit protein foods, staple carbs, nuts and cooking oil to macro targets.
      for (let pass = 0; pass < 120; pass += 1) {
        const variables = [];
        proteinItems.forEach((it, idx) => variables.push({ item: it, food: pFoods[idx], min: 5, max: 360 }));
        carbItems.forEach((it, idx) => variables.push({ item: it, food: cFoods[idx], min: 0, max: 420 }));
        if (nutItem) variables.push({ item: nutItem, food: nutFood, min: 0, max: 20 });
        variables.forEach((v) => {
          const rp = targetP - totals.p, rc = targetC - totals.c, rf = targetF - totals.f;
          const vp = v.food.p / 100, vc = v.food.c / 100, vf = v.food.f / 100; const norm = vp * vp + vc * vc + vf * vf;
          if (norm <= 1e-8) return;
          const delta = 0.72 * (rp * vp + rc * vc + rf * vf) / norm;
          const old = mealTotals([v.item]); adjustItem(v.item, v.food, delta, v.min, v.max); const now = mealTotals([v.item]);
          totals.p += now.p - old.p; totals.c += now.c - old.c; totals.f += now.f - old.f; totals.kcal += now.kcal - old.kcal;
        });
        ['lunch', 'dinner'].forEach((key) => {
          const oldOil = oils[key]; const newOil = clamp(oldOil + 0.72 * (targetF - totals.f), 0, 30);
          oils[key] = newOil; totals.f += newOil - oldOil; totals.kcal += (newOil - oldOil) * 9;
        });
        totals = totalMacros();
        if (Math.abs(targetP - totals.p) < 0.35 && Math.abs(targetC - totals.c) < 0.35 && Math.abs(targetF - totals.f) < 0.35) break;
      }
      oils.lunch = Math.round(oils.lunch); oils.dinner = Math.round(oils.dinner);
      // A short final pass after integer oil rounding keeps item grams on whole units.
      for (let pass = 0; pass < 40; pass += 1) {
        const variables = proteinItems.map((it, idx) => ({ item: it, food: pFoods[idx], min: 5, max: 360 })).concat(carbItems.map((it, idx) => ({ item: it, food: cFoods[idx], min: 0, max: 420 })));
        if (nutItem) variables.push({ item: nutItem, food: nutFood, min: 0, max: 20 });
        variables.forEach((v) => {
          const rp = targetP - totals.p, rc = targetC - totals.c, rf = targetF - totals.f;
          const vp = v.food.p / 100, vc = v.food.c / 100, vf = v.food.f / 100; const norm = vp * vp + vc * vc + vf * vf; if (norm <= 1e-8) return;
          const delta = 0.72 * (rp * vp + rc * vc + rf * vf) / norm; const old = mealTotals([v.item]);
          adjustItem(v.item, v.food, delta, v.min, v.max); const now = mealTotals([v.item]);
          totals = totalMacros();
        });
        if (Math.abs(targetP - totals.p) < 0.8 && Math.abs(targetC - totals.c) < 0.8 && Math.abs(targetF - totals.f) < 0.8) break;
      }
      const usedFoods = pFoods.concat(cFoods);
      const cookware = noCook ? ['免开火'] : Array.from(new Set(usedFoods.flatMap((f) => f.cookware || []).concat(['小锅'])));
      const day = { dayIndex, dateOffset: dayIndex, meals: {} };
      built.forEach((m) => {
        const t = mealTotals(m.items); const oil = oils[m.key] || 0;
        t.kcal += oil * 9; t.f += oil;
        const meta = D.mealMeta[m.key];
        day.meals[m.key] = {
          key: m.key, label: meta.label, optional: m.key === 'snack', items: m.items, oil,
          totals: { kcal: Math.round(t.kcal), p: round(t.p, 1), c: round(t.c, 1), f: round(t.f, 1) },
          cookware: m.key === 'snack' ? ['免开火'] : cookware,
          minutes: noCook ? 5 : (m.key === 'snack' ? 3 : (m.key === 'breakfast' ? 12 : 20)),
          title: `${m.items[0].name}${m.items[1] ? '配' + m.items[1].name : ''}`
        };
      });
      const order = ['breakfast', 'lunch', 'snack', 'dinner'];
      day.totals = order.reduce((acc, k) => { const t = day.meals[k].totals; acc.kcal += t.kcal; acc.p += t.p; acc.c += t.c; acc.f += t.f; return acc; }, { kcal: 0, p: 0, c: 0, f: 0 });
      day.totals = { kcal: Math.round(day.totals.kcal), p: round(day.totals.p, 1), c: round(day.totals.c, 1), f: round(day.totals.f, 1) };
      days.push(day);
    }
    return days;
  }

  function buildAlternatives(form) {
    const highFreq = ['每周 3 至 5 次', '几乎每天'].includes(form.takeoutFreq);
    const count = highFreq ? 2 : 1;
    const result = { lunch: [], dinner: [] };
    ['lunch', 'dinner'].forEach((meal) => {
      const allowed = D.takeoutOptions[meal].filter((o) => {
        if ((o.allergens || []).some((a) => [...(form.allergens || []), ...(form.customAllergens || [])].some((x) => normalizeText(x) === normalizeText(a) || x.includes(a) || a.includes(x)))) return false;
        if ((form.restrictions || []).includes('不吃辣') && o.spicy) return false;
        return true;
      });
      const fallback = meal === 'lunch'
        ? { id: 'to_rice_generic', name: '盖饭', kind: '外卖', proteinRange: [20, 30], kcalRange: [460, 620], tip: '米饭减半，加一份青菜，酱汁另放', allergens: [], restrictions: [], spicy: false }
        : { id: 'to_store_generic', name: '便利店组合', kind: '便利店', proteinRange: [20, 30], kcalRange: [420, 560], tip: '选饭团或玉米，加一份即食鸡胸肉和无糖茶', allergens: [], restrictions: [], spicy: false };
      const pool = allowed.length ? allowed : [fallback];
      result[meal] = pool.slice(0, Math.min(count, pool.length)).map((o) => Object.assign({}, o, { estimateLabel: '外食估算，仅供参考' }));
    });
    return result;
  }

  function generatePlan(formInput, profileInput) {
    const form = normalizeForm(Object.assign({}, profileInput || {}, formInput || {}));
    const metrics = computePlanMetrics(form, profileInput || form);
    const mealPlan = generatePlanMealPlan(form, metrics);
    const alternatives = buildAlternatives(form);
    return {
      id: uid('plan'), version: 1, active: true, createdAt: new Date().toISOString(), cycleStart: dateKey(), currentCycleStart: dateKey(),
      form, tdee: metrics.tdee, deficit: metrics.deficit, target: metrics.target, floorApplied: metrics.floorApplied,
      maintenanceOnly: metrics.maintenanceOnly, floor: metrics.floor, macros: metrics.macros, rawDeficit: metrics.rawDeficit,
      mealPlan, alternatives, adjustments: [], evaluatedWindows: [], blockedWindows: [], currentCycleAdjustCount: 0,
      promotedAlternatives: [],
      safetyNote: '本计划是日常饮食参考，不替代医疗或营养门诊建议。孕期、哺乳期、未成年人、慢性病患者或有进食障碍史的用户，请先与专业人士沟通。'
    };
  }
  function validatePlanDay(day, plan) {
    const kcalDiff = Math.abs(day.totals.kcal - plan.target);
    const pDiff = day.totals.p / Math.max(plan.macros.protein, 1) - 1;
    const cDiff = day.totals.c / Math.max(plan.macros.carbs, 1) - 1;
    const fDiff = day.totals.f / Math.max(plan.macros.fat, 1) - 1;
    return { kcalDiff, pDiff, cDiff, fDiff, ok: kcalDiff <= 10 && [pDiff, cDiff, fDiff].every((x) => Math.abs(x) <= 0.05) };
  }

  // ------- Adaptive mechanism -------
  function checkAdaptive(state, today = dateKey()) {
    const plan = state.plan;
    if (!plan || !plan.active || !state.plan.mealPlan) return { applied: false };
    const d1 = addDays(today, -1), d2 = addDays(today, -2);
    const windowKey = `${d2}_${d1}`;
    plan.evaluatedWindows = plan.evaluatedWindows || [];
    plan.blockedWindows = plan.blockedWindows || [];
    plan.adjustments = plan.adjustments || [];
    if (plan.blockedWindows.includes(windowKey) || plan.adjustments.some((a) => a.windowKey === windowKey && !a.undone)) return { applied: false, reason: 'window_done' };
    if (plan.currentCycleStart && diffDays(plan.currentCycleStart, today) >= 7) { plan.currentCycleStart = today; plan.currentCycleAdjustCount = 0; }
    const s2 = daySummary(state, d2), s1 = daySummary(state, d1);
    const triggers = s2.actualCount > 0 && s1.actualCount > 0 && s2.actualKcal > s2.target.target * 1.1 && s1.actualKcal > s1.target.target * 1.1;
    if (!triggers) return { applied: false, reason: 'not_triggered' };
    if (plan.evaluatedWindows.includes(windowKey)) return { applied: false, reason: 'already_evaluated' };
    plan.evaluatedWindows.push(windowKey);
    if ((plan.currentCycleAdjustCount || 0) >= 2) return { applied: false, reason: 'cycle_cap' };
    const from = { target: plan.target, macros: clone(plan.macros) };
    const newTarget = plan.target < plan.tdee ? Math.min(plan.tdee, plan.target + 100) : plan.target;
    const newMacros = newTarget !== plan.target ? computeMacros(newTarget) : clone(plan.macros);
    const effectiveDate = addDays(today, 1);
    const adjustment = {
      id: uid('adj'), evaluatedOn: today, windowKey, effectiveDate, createdAt: new Date().toISOString(),
      from, to: { target: newTarget, macros: newMacros }, increase: newTarget - plan.target,
      undone: false, applied: true, message: newTarget > plan.target
        ? '这两天按原计划有点紧，壳壳把每天的目标调松了一点，也加了一份便利店备选。我们先把节奏走稳。'
        : '这两天按原计划有点紧，壳壳把餐单换得更方便了一点，我们先把节奏走稳。'
    };
    plan.target = newTarget; plan.macros = newMacros; plan.deficit = Math.max(0, plan.tdee - newTarget);
    plan.currentCycleStart = plan.currentCycleStart || today; plan.currentCycleAdjustCount = (plan.currentCycleAdjustCount || 0) + 1;
    plan.adjustments.push(adjustment);
    plan.promotedAlternatives = plan.promotedAlternatives || [];
    if (!plan.promotedAlternatives.includes(effectiveDate)) plan.promotedAlternatives.push(effectiveDate);
    writeTargetRange(state, effectiveDate, 7, {
      target: newTarget, macros: newMacros, tdee: plan.tdee, deficit: plan.deficit,
      source: 'plan-adjustment', planVersion: plan.version, floorApplied: plan.floorApplied, adjustmentId: adjustment.id
    });
    return { applied: true, adjustment };
  }
  function undoAdjustment(state, adjustmentId, today = dateKey()) {
    const plan = state.plan; if (!plan) return false;
    const adj = (plan.adjustments || []).find((a) => a.id === adjustmentId && !a.undone); if (!adj) return false;
    adj.undone = true; adj.undoneAt = new Date().toISOString();
    if (!plan.blockedWindows.includes(adj.windowKey)) plan.blockedWindows.push(adj.windowKey);
    plan.currentCycleAdjustCount = Math.max(0, (plan.currentCycleAdjustCount || 1) - 1);
    plan.target = adj.from.target; plan.macros = clone(adj.from.macros); plan.deficit = Math.max(0, plan.tdee - plan.target);
    const start = adj.effectiveDate <= today ? today : adj.effectiveDate;
    writeTargetRange(state, start, 7, { target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source: 'plan', planVersion: plan.version, floorApplied: plan.floorApplied, revertedAdjustmentId: adj.id });
    plan.promotedAlternatives = (plan.promotedAlternatives || []).filter((d) => d !== adj.effectiveDate);
    return true;
  }

  // ------- Review and reports -------
  function reviewHash(state, date) {
    const s = daySummary(state, date);
    return hashString(JSON.stringify({
      templateVersion: 2, mealIds: s.records.map((r) => [r.id, r.status, r.meal]), actualKcal: s.actualKcal, water: s.water,
      exercise: s.exerciseMin, easy: !!state.settings.easyMode, target: s.target.target
    }));
  }
﻿  function buildReview(state, date, rewriteIndex = 0) {
    const s = daySummary(state, date);
    const easy = !!state.settings.easyMode;
    const idx = ((Number(rewriteIndex) || 0) % 2 + 2) % 2;
    const order = ['breakfast', 'lunch', 'dinner', 'snack'];
    const mealTotals = {};
    s.actualRecords.forEach((r) => { mealTotals[r.meal] = (mealTotals[r.meal] || 0) + calcRecord(r).kcal; });
    const actualMeals = order.filter((k) => s.actualRecords.some((r) => r.meal === k));
    const labels = actualMeals.map((k) => D.mealMeta[k].label);
    const missing = order.filter((k) => k !== 'snack' && !actualMeals.includes(k)).map((k) => D.mealMeta[k].label);
    const labelText = labels.length > 1 ? `${labels.slice(0, -1).join('、')}和${labels[labels.length - 1]}` : (labels[0] || '');
    const biggestMeal = actualMeals.slice().sort((a, b) => (mealTotals[b] || 0) - (mealTotals[a] || 0))[0];
    const biggestLabel = biggestMeal ? D.mealMeta[biggestMeal].label : '';
    let bucket, summary, discovery, advice;
    if (s.actualCount === 0) {
      bucket = 'noMeals';
      const v = D.reviewTemplates.noMeals[idx];
      summary = v.summary; discovery = v.discovery; advice = v.advice;
    } else if (!easy && s.over110) {
      bucket = 'over';
      summary = idx === 0 ? '今天吃得饱饱的，身体会记得这份满足。' : '今天的食物贴纸很热闹，壳壳陪你慢慢消化。';
      discovery = idx === 0
        ? `今天${biggestLabel}的记录最丰盛，其余餐次也都留下了贴纸，整体节奏比较集中在${biggestMeal === 'breakfast' ? '上午' : (biggestMeal === 'lunch' ? '中午' : '后半段')}。`
        : `${labelText}都有记录，其中${biggestLabel}分量最足，壳壳已按区间中值理解，不会据此评判你。`;
      advice = idx === 0 ? '明天照常吃三餐，下午加一份水果，看看能不能把加餐提前一点。' : '明天先把午餐吃踏实，晚餐按饿不饿来准备就好。';
    } else if (s.actualCount >= 3) {
      bucket = easy ? 'easyFull' : 'fullMeals';
      summary = idx === 0 ? '今天已经贴好了三枚以上的贴纸，手账满满当当。' : '今天的贴纸排得热热闹闹，壳壳都好好收着啦。';
      discovery = `今天记录了${labelText}，餐食里有主食、蔬菜和蛋白质来源，${missing.length ? `暂时还看不出${missing.join('、')}的习惯` : '全天的饮食节奏比较完整'}。`;
      advice = idx === 0 ? '明天可以照着今天的节奏来，不用算得太紧，觉得舒服就很好。' : '明天可以试着在午餐加一份蛋白质，其他照旧就好。';
    } else if (s.actualCount === 2) {
      bucket = 'twoMeals';
      summary = idx === 0 ? `今天留下了两枚贴纸，壳壳已经看到你的${labelText}。` : `今天有${labelText}两餐陪着手账，已经很好啦。`;
      discovery = `暂时还看不出${missing.join('或') || '其他餐次'}的习惯，${labelText}的记录已经贴好，全天的饮食节奏还没完整展开。`;
      advice = missing.includes('早餐') ? '明天如果方便，早餐加一杯牛奶或一个鸡蛋，不用改变其他餐。' : (missing.includes('晚餐') ? '明天如果方便，晚餐加一份蔬菜或蛋白质，其他照旧。' : '明天如果方便，补上一杯牛奶或一个水果就很好。');
    } else {
      bucket = 'oneMeal';
      summary = idx === 0 ? `今天留下了一枚贴纸，壳壳知道你有好好吃${labelText}。` : `今天${labelText}的贴纸安静地待在日历里，壳壳看到啦。`;
      discovery = `暂时只有${labelText}的记录，还看不出全天饮食节奏，其他餐次先留白。`;
      advice = '明天如果方便，再多贴一餐就很好，一杯牛奶或一个水果也算。';
    }
    if (s.water >= s.waterGoal && !easy && discovery.length < 58) discovery = discovery.replace(/。$/, '，今天的饮水也达标了。');
    if (s.exerciseMin > 0 && discovery.length < 64) discovery += '今天也动过一会儿。';
    if (discovery.length > 80) discovery = discovery.slice(0, 78) + '…';
    return { date, summary, discovery, advice, bucket, rewriteIndex: idx, dataHash: reviewHash(state, date), generatedAt: new Date().toISOString(), version: idx + 1, containsEstimated: s.hasEstimate };
  }
  function getOrCreateReview(state, date = dateKey(), now = new Date()) {
    const isToday = date === dateKey(now);
    const allowed = !isToday || now.getHours() >= 21;
    if (!allowed) return null;
    const hash = reviewHash(state, date);
    const existing = state.reviews && state.reviews[date];
    if (existing && existing.dataHash === hash && !existing.needsRefresh) return existing;
    const idx = existing ? (existing.rewriteIndex || 0) : 0;
    const review = buildReview(state, date, idx);
    review.version = existing ? (existing.version || 1) + 1 : 1;
    state.reviews = state.reviews || {};
    state.reviews[date] = review;
    return review;
  }
  function getPreviousNaturalWeek(today = dateKey()) {
    const d = dateFromKey(today); const dow = d.getDay();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const thisMonday = addDays(today, mondayOffset);
    const start = addDays(thisMonday, -7); const end = addDays(thisMonday, -1);
    return { start, end, key: `${start}_${end}` };
  }
  function buildWeeklyReport(state, today = dateKey()) {
    const range = getPreviousNaturalWeek(today);
    const days = []; for (let i = 0; i < 7; i += 1) days.push(addDays(range.start, i));
    const summaries = days.map((d) => daySummary(state, d));
    const recordDays = summaries.filter((s) => s.actualCount > 0).length;
    const stickers = summaries.reduce((n, s) => n + s.actualCount, 0);
    const waterDays = summaries.filter((s) => s.water >= s.waterGoal && s.water > 0).length;
    const exerciseCount = summaries.reduce((n, s) => n + s.exercises.length, 0);
    const exerciseMin = summaries.reduce((n, s) => n + s.exerciseMin, 0);
    const weightEntries = (state.weights || []).filter((w) => w.date >= range.start && w.date <= range.end && Number.isFinite(Number(w.kg))).sort((a, b) => a.date.localeCompare(b.date));
    const weightTrend = weightEntries.length >= 2 ? round(weightEntries[weightEntries.length - 1].kg - weightEntries[0].kg, 1) : null;
    let observation = recordDays === 0 ? '上周还没有留下贴纸，这一周随时回来贴一张就好。' : recordDays < 3 ? '上周贴纸不多，但每一枚都算数，壳壳都好好收着。' : recordDays < 6 ? '上周有几天留下了贴纸，节奏正在慢慢成形。' : '上周的手账很连贯，壳壳翻到每一页都很开心。';
    return {
      type: 'weekly', key: range.key, start: range.start, end: range.end, generatedAt: new Date().toISOString(),
      canDisplay: recordDays > 0 || summaries.some((s) => s.water > 0 || s.exerciseMin > 0),
      recordDays, stickers, waterGoalDays: waterDays, exerciseCount, exerciseMinutes: exerciseMin, weightTrend, observation,
      days: summaries.map((s) => ({ date: s.date, actualCount: s.actualCount, water: s.water, exerciseMin: s.exerciseMin }))
    };
  }
  function buildMonthlyReport(state, year, month) {
    const prefix = `${year}-${pad(month)}`; const today = dateKey();
    const daysInMonth = new Date(year, month, 0).getDate();
    const summaries = [];
    for (let day = 1; day <= daysInMonth; day += 1) { const key = `${prefix}-${pad(day)}`; if (key <= today) summaries.push({ date: key, summary: daySummary(state, key) }); }
    const recordDays = summaries.filter((x) => x.summary.actualCount > 0).length;
    const stickers = summaries.reduce((n, x) => n + x.summary.actualCount, 0);
    const waterDays = summaries.filter((x) => x.summary.water >= x.summary.waterGoal && x.summary.water > 0).length;
    const exerciseMin = summaries.reduce((n, x) => n + x.summary.exerciseMin, 0);
    const records = summaries.flatMap((x) => x.summary.actualRecords.map((r) => ({ record: r, date: x.date })));
    const monthName = `${year} 年 ${month} 月`;
    const sentence = stickers === 0 ? '这个月还没有贴纸，下一个月也慢慢来。' : stickers < 6 ? `这个月贴了 ${stickers} 枚贴纸，每一枚都算数。` : `这个月贴了 ${stickers} 枚贴纸，日历被认真生活的小证据填满啦。`;
    return { type: 'monthly', year, month, monthName, prefix, recordDays, stickers, waterDays, exerciseMinutes: exerciseMin, sentence, summaries, records };
  }

  function bestOutfit(state, occasion = '通勤') {
    const clothes = state.clothes || [];
    const pick = (category) => clothes.filter((c) => c.category === category).sort((a, b) => {
      const ao = (a.occasion || []).includes(occasion) ? 1 : 0, bo = (b.occasion || []).includes(occasion) ? 1 : 0;
      return bo - ao || Number(b.favorite) - Number(a.favorite);
    })[0];
    return ['外套', '上衣', '下装', '鞋履', '配饰'].map(pick).filter(Boolean);
  }

  KD.domain = {
    clamp, round, pad, dateFromKey, dateKey, addDays, diffDays, monthKey, weekdayShort, formatDate, uid, clone, hashString, escapeHTML, splitCustom,
    getFood, getRecipe, foodNutrition, itemNutrition, calcRecord, needsOil, defaultOil, dominantType, stickerSize,
    calcTDEE, energyFloor, computeMacros, macroKcal, computePlanMetrics, normalizeForm,
    allergenMatches, restrictionMatches, allergenAllowed, restrictionAllowed, foodAllowed, recipeAllowed,
    recipeNutrition, maintenanceSnapshot, normalizeTarget, getTarget, writeTargetRange, recordsForDate, exercisesForDate, waterForDate,
    daySummary, getGap, suggestMealByHour, generatePlan, generatePlanMealPlan, buildAlternatives, validatePlanDay,
    checkAdaptive, undoAdjustment, reviewHash, buildReview, getOrCreateReview, getPreviousNaturalWeek, buildWeeklyReport, buildMonthlyReport, bestOutfit
  };
})();

;
/* ---- store.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const $ = () => KD.domain;
  const STORAGE_KEY = 'keke-diary-state-v1';

  function silhouettePhoto(view, palette) {
    const isSide = view === 'side';
    const body = isSide
      ? '<path d="M150 92c-19 0-31 17-31 39 0 16 8 29 19 34-5 28-20 63-21 109 0 34 11 55 22 72 3 42 0 72-8 102h37c8-26 15-57 19-87 7 30 14 61 22 87h38c-10-30-13-60-10-102 12-17 23-38 23-72 0-46-16-81-22-109 11-5 20-18 20-34 0-22-13-39-32-39-11 0-20 6-28 17-8-11-17-17-28-17Z" transform="translate(80 8) scale(.92)" fill="' + palette + '"/>'
      : '<path d="M200 82c-20 0-34 18-34 42 0 18 9 33 21 38-7 26-28 53-30 100-2 32 6 61 20 83-4 42-8 81-16 112h42c7-27 14-60 19-92 5 32 12 65 19 92h42c-8-31-12-70-16-112 14-22 22-51 20-83-2-47-23-74-30-100 12-5 21-20 21-38 0-24-14-42-34-42-14 0-25 8-32 21-7-13-18-21-32-21Z" transform="translate(0 6) scale(.95)" fill="' + palette + '"/>';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e9e1"/><stop offset="1" stop-color="#ead7c8"/></linearGradient><radialGradient id="floor"><stop offset="0" stop-color="#c8a991" stop-opacity=".38"/><stop offset="1" stop-color="#c8a991" stop-opacity="0"/></radialGradient></defs><rect width="400" height="520" fill="url(#bg)"/><path d="M0 420h400v100H0z" fill="#ead9cc"/><ellipse cx="200" cy="466" rx="120" ry="25" fill="url(#floor)"/><circle cx="318" cy="90" r="46" fill="#fff5e9" opacity=".75"/><g opacity=".86">${body}</g><path d="M44 44h62M44 44v62M356 476h-62M356 476v-62" stroke="#a9826c" stroke-width="4" opacity=".45" stroke-linecap="round"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function buildRecord(specs, opts) {
    const dom = $();
    const items = (specs || []).map((spec) => {
      const foodId = Array.isArray(spec) ? spec[0] : spec.foodId;
      const grams = Array.isArray(spec) ? spec[1] : spec.grams;
      const estimated = Array.isArray(spec) ? false : !!spec.estimated;
      const food = dom.getFood(foodId);
      if (!food) return null;
      return { foodId: food.id, name: food.name, grams: Math.max(0, Number(grams) || 0), estimated, spread: estimated ? 0.12 : 0, emoji: food.emoji };
    }).filter(Boolean);
    const hasOil = dom.needsOil(items);
    const autoOil = dom.defaultOil(items);
    const oil = opts && opts.oil != null ? Math.max(0, Number(opts.oil) || 0) : (hasOil ? autoOil : 0);
    const seedNum = dom.hashString(`${opts && opts.date || dom.dateKey()}_${opts && opts.meal || 'meal'}_${items[0] && items[0].foodId}`).split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    return {
      id: (opts && opts.id) || dom.uid('meal'),
      date: (opts && opts.date) || dom.dateKey(),
      meal: (opts && opts.meal) || 'lunch',
      status: (opts && opts.status) || 'actual',
      items, oil, baseOil: autoOil,
      photo: (opts && opts.photo) || null,
      coverEmoji: (opts && opts.coverEmoji) || (items[0] && items[0].emoji) || '🍽️',
      coverColor: (opts && opts.coverColor) || '#f1c2b2',
      source: (opts && opts.source) || 'search',
      note: (opts && opts.note) || '',
      reminder: !!(opts && opts.reminder),
      createdAt: (opts && opts.createdAt) || new Date().toISOString(),
      confirmedFromPlanned: !!(opts && opts.confirmedFromPlanned),
      sticker: {
        rotation: (opts && opts.rotation != null) ? opts.rotation : ((seedNum % 13) - 6),
        offsetX: 0, offsetY: 0
      }
    };
  }

  function createSeedState() {
    const dom = $();
    const today = dom.dateKey();
    const user = { nickname: '小满', sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [] };
    const form = {
      sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [],
      tastes: ['清淡', '咸鲜'], allergens: [], customAllergens: [], restrictions: [],
      takeoutFreq: '每周 1 至 2 次', kitchen: '有完整厨房', budget: '31 至 60 元', exercise: ['居家无器械', '户外场地']
    };
    const plan = dom.generatePlan(form, user);
    plan.createdAt = new Date(dom.addDays(today, -9) + 'T08:00:00').toISOString();
    plan.cycleStart = dom.addDays(today, -9);
    plan.currentCycleStart = today;
    const planMetrics = { target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source: 'plan', planVersion: plan.version, floorApplied: plan.floorApplied };

    const state = {
      version: 1, demo: true, createdAt: new Date().toISOString(), user, settings: {
        easyMode: false, hideWeight: false, reviewNotify: false, weeklyNotify: true, monthlyNotify: true,
        reduceMotion: false, bodyCardCollapsed: false, bodyCloudSync: false, waterGoal: 1800,
        exerciseGoalMin: 30, plannedReminders: false
      },
      plan, targets: {}, records: [], waters: {}, exercises: {}, weights: [], checkins: [], comparisons: [],
      clothes: dom.clone(D.clothes), outfitHistory: [], reviews: {}, reports: {},
      egg: { growth: 72, stage: 4, fish: 12, totalFish: 14, unlockedRooms: ['sunroom', 'bakery'], touches: 3, lastWaterGoalDate: null, lastRecordAt: null },
      health: { hydrationFirstToday: false },
      meta: { installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString(), demoSeededAt: new Date().toISOString() }
    };

    // 历史 36 天按“维持估算”旧快照；9 天前计划生效，形成真实的台阶
    const tdeeMaintenance = dom.calcTDEE(user);
    const maintenance = { target: tdeeMaintenance, macros: dom.computeMacros(tdeeMaintenance), tdee: tdeeMaintenance, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: false, note: '维持估算' };
    for (let ago = 36; ago >= 10; ago -= 1) state.targets[dom.addDays(today, -ago)] = dom.normalizeTarget(Object.assign({}, maintenance, { date: dom.addDays(today, -ago), effectiveAt: dom.addDays(today, -ago) }));
    dom.writeTargetRange(state, dom.addDays(today, -9), 16, planMetrics);

    const mealBase = {
      breakfast: { specs: [['whole_bread', 70], ['egg', 50], ['milk', 180]], oil: 0 },
      lunch: { specs: [['rice', 150], ['chicken_breast', 110], ['broccoli', 150]], oil: 7 },
      dinner: { specs: [['brown_rice', 130], ['tofu', 150], ['bokchoy', 150]], oil: 6 },
      snack: { specs: [['apple', 180], ['yogurt', 120]], oil: 0 }
    };
    const factorMap = { 1: 0.92, 2: 0.84, 3: 0.98, 4: 1.30, 5: 0.88, 6: 0.90, 7: 0.78, 8: 0.97, 9: 0.96, 10: 1.10, 12: 1.52, 13: 0.86, 14: 1.02, 15: 0.94, 16: 1.08, 18: 0.80, 19: 1.0, 20: 1.52, 21: 0.9, 23: 1.05, 24: 0.88, 25: 1.05, 27: 0.95, 28: 1.0, 29: 0.9 };
    Object.keys(factorMap).forEach((agoStr) => {
      const ago = Number(agoStr); const date = dom.addDays(today, -ago); const factor = factorMap[agoStr];
      ['breakfast', 'lunch', 'dinner', 'snack'].forEach((meal, idx) => {
        if (meal === 'snack' && ago % 3 === 0) return;
        const base = mealBase[meal];
        const specs = base.specs.map(([foodId, grams]) => [foodId, Math.max(10, Math.round(grams * factor / 5) * 5)]);
        const rec = buildRecord(specs, { id: `seed_${date}_${meal}`, date, meal, status: 'actual', source: 'quick', oil: base.oil * factor });
        rec.sticker.rotation = ((ago * 5 + idx * 3) % 11) - 5;
        state.records.push(rec);
      });
    });

    // 今天：两枚实际贴纸 + 一枚待确认晚餐
    const todayBreakfast = buildRecord([['whole_bread', 70], ['egg', 50], ['milk', 180]], { id: `seed_${today}_breakfast`, date: today, meal: 'breakfast', oil: 0, source: 'quick', rotation: -3 });
    const todayLunch = buildRecord([['rice', 150], ['chicken_breast', 120], ['broccoli', 150]], { id: `seed_${today}_lunch`, date: today, meal: 'lunch', oil: 6, source: 'quick', rotation: 2 });
    const todayDinnerPlan = buildRecord([['brown_rice', 130], ['tofu', 150], ['bokchoy', 150]], { id: `seed_${today}_dinner_plan`, date: today, meal: 'dinner', status: 'planned', oil: 5, source: 'recipe', rotation: 4 });
    state.records.push(todayBreakfast, todayLunch, todayDinnerPlan);

    // 饮水、运动与体重
    state.waters[today] = 1350;
    for (let ago = 1; ago <= 30; ago += 1) {
      const date = dom.addDays(today, -ago);
      if (ago % 7 !== 0) state.waters[date] = ago % 4 === 0 ? 1900 : (ago % 5 === 0 ? 1600 : 1750 - (ago % 3) * 120);
    }
    const exerciseTypes = [
      ['饭后散步', 30, 105], ['舒缓瑜伽', 25, 78], ['户外快走', 40, 148], ['慢跑', 28, 215], ['居家拉伸', 18, 52]
    ];
    [1, 3, 4, 6, 8, 9, 12, 14, 16, 19, 21, 23, 25, 28].forEach((ago, i) => {
      const date = dom.addDays(today, -ago); const [type, minutes, kcal] = exerciseTypes[i % exerciseTypes.length];
      state.exercises[date] = [{ id: `seed_ex_${date}`, type, minutes, kcal, estimate: true, time: '19:20' }];
    });
    [28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 0].forEach((ago, i) => {
      const date = dom.addDays(today, -ago);
      const kg = dom.round(59.3 - i * 0.065 + (i % 3 === 0 ? 0.08 : -0.03), 1);
      state.weights.push({ id: `seed_w_${date}`, date, kg });
    });
    state.user.weight = 58.4;

    // 体型打卡（本地插画示例，不含任何真实人物）
    const checkinData = [
      { ago: 28, view: 'front', kg: 59.3, waist: 74, hip: 96, note: '第一次记录，站好就可以。' },
      { ago: 18, view: 'front', kg: 59.0, waist: 73, hip: 96, note: '' },
      { ago: 8, view: 'front', kg: 58.6, waist: 72, hip: 95, note: '照着上次的位置拍。' },
      { ago: 2, view: 'side', kg: 58.4, waist: 72, hip: 95, note: '' }
    ];
    checkinData.forEach((c, i) => {
      const date = dom.addDays(today, -c.ago);
      state.checkins.push({
        id: `seed_body_${i + 1}`, date, view: c.view, photo: silhouettePhoto(c.view, i % 2 ? '#d8a28f' : '#d29a84'),
        aligned: true, misaligned: false, weight: c.kg, waist: c.waist, hip: c.hip, note: c.note,
        createdAt: new Date(date + 'T08:20:00').toISOString(), source: 'camera'
      });
    });
    state.outfitHistory.push({ id: 'seed_outfit_1', date: dom.addDays(today, -2), occasion: '通勤', ids: ['c6', 'c2', 'c4', 'c8', 'c7'] });

    // 昨天的复盘作为历史示例
    [dom.addDays(today, -1), dom.addDays(today, -2)].forEach((date) => {
      const review = dom.buildReview(state, date, 0);
      review.version = 1; state.reviews[date] = review;
    });
    return state;
  }

  function createFreshState() {
    const dom = $();
    const today = dom.dateKey();
    const user = { nickname: '新朋友', sex: 'female', age: 28, height: 162, weight: 58, activity: 'light', intensity: 'steady', healthFlags: [] };
    const state = {
      version: 1, demo: false, createdAt: new Date().toISOString(), user,
      settings: { easyMode: false, hideWeight: false, reviewNotify: false, weeklyNotify: true, monthlyNotify: true, reduceMotion: false, bodyCardCollapsed: false, bodyCloudSync: false, waterGoal: 1800, exerciseGoalMin: 30, plannedReminders: false },
      plan: null, targets: {}, records: [], waters: {}, exercises: {}, weights: [{ id: `w_${today}`, date: today, kg: 58 }],
      checkins: [], comparisons: [], clothes: dom.clone(D.clothes), outfitHistory: [], reviews: {}, reports: {},
      egg: { growth: 0, stage: 1, fish: 0, totalFish: 0, unlockedRooms: ['sunroom'], touches: 0, lastWaterGoalDate: null, lastRecordAt: null },
      health: { hydrationFirstToday: false }, meta: { installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString() }
    };
    const tdee = dom.calcTDEE(user); const macros = dom.computeMacros(tdee);
    dom.writeTargetRange(state, today, 7, { target: tdee, macros, tdee, deficit: 0, source: 'maintenance', planVersion: 0, floorApplied: false, note: '维持估算，尚未制定计划' });
    return state;
  }

  function normalizeState(state) {
    const defaults = createFreshState().settings;
    state.settings = Object.assign({}, defaults, state.settings || {});
    state.targets = state.targets || {}; state.records = state.records || []; state.waters = state.waters || {};
    state.exercises = state.exercises || {}; state.weights = state.weights || []; state.checkins = state.checkins || [];
    state.comparisons = state.comparisons || []; state.clothes = state.clothes || KD.domain.clone(D.clothes);
    state.outfitHistory = state.outfitHistory || []; state.reviews = state.reviews || {}; state.reports = state.reports || {};
    state.health = Object.assign({ hydrationFirstToday: false }, state.health || {});
    state.egg = Object.assign({ growth: 0, stage: 1, fish: 0, totalFish: 0, unlockedRooms: ['sunroom'], touches: 0, lastWaterGoalDate: null, lastRecordAt: null }, state.egg || {});
    state.meta = Object.assign({ installedAt: new Date().toISOString(), lastOpenedAt: new Date().toISOString() }, state.meta || {});
    if (state.plan) {
      state.plan.adjustments = state.plan.adjustments || []; state.plan.evaluatedWindows = state.plan.evaluatedWindows || [];
      state.plan.blockedWindows = state.plan.blockedWindows || []; state.plan.currentCycleAdjustCount = state.plan.currentCycleAdjustCount || 0;
      state.plan.alternatives = state.plan.alternatives || { lunch: [], dinner: [] };
    }
    return state;
  }

  const store = {
    STORAGE_KEY, state: null, lastSaveError: null, silhouettePhoto, buildRecord,
    init() {
      let loaded = null;
      try {
        const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
        if (raw) loaded = JSON.parse(raw);
      } catch (err) { console.warn('读取本地数据失败，将使用演示数据。', err); }
      if (!loaded || loaded.version !== 1) loaded = createSeedState();
      this.state = normalizeState(loaded);
      this.state.meta.lastOpenedAt = new Date().toISOString();
      this.save(true);
      return this.state;
    },
    save(silent = false) {
      this.lastSaveError = null;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        try { window.dispatchEvent(new CustomEvent('keke-store-saved', { detail: { silent: !!silent } })); } catch (_) {}
        return true;
      }
      catch (err) { this.lastSaveError = err; console.warn('本地保存失败', err); if (!silent) { try { window.dispatchEvent(new CustomEvent('keke-save-error', { detail: { name: err && err.name, message: err && err.message } })); } catch (_) {} } return false; }
    },
    getState() { return this.state; },
    /** 用云端合并结果替换当前状态；调用方负责避免触发同步回环。 */
    replaceState(nextState) {
      this.state = normalizeState(nextState);
      return this.save(true);
    },
    resetDemo() { this.state = normalizeState(createSeedState()); this.save(); return this.state; },
    resetFresh() { this.state = normalizeState(createFreshState()); this.save(); return this.state; },

    setSetting(key, value) { this.state.settings[key] = value; this.save(); return value; },
    setEasyMode(value) { this.state.settings.easyMode = !!value; if (!value) this.state.settings.hideWeight = false; this.save(); return this.state.settings.easyMode; },

    activatePlan(plan) {
      const oldVersion = (this.state.plan && this.state.plan.version) || 0;
      plan.version = oldVersion + 1; plan.id = KD.domain.uid('plan'); plan.active = true; plan.createdAt = new Date().toISOString();
      plan.cycleStart = KD.domain.dateKey(); plan.currentCycleStart = plan.cycleStart; plan.currentCycleAdjustCount = 0;
      plan.adjustments = []; plan.evaluatedWindows = []; plan.blockedWindows = []; plan.promotedAlternatives = [];
      this.state.plan = plan;
      this.state.user = Object.assign({}, this.state.user, { sex: plan.form.sex, age: plan.form.age, height: plan.form.height, weight: plan.form.weight, activity: plan.form.activity, intensity: plan.form.intensity, healthFlags: plan.form.healthFlags });
      const source = plan.maintenanceOnly ? 'maintenance-plan' : 'plan';
      KD.domain.writeTargetRange(this.state, KD.domain.dateKey(), 7, {
        target: plan.target, macros: plan.macros, tdee: plan.tdee, deficit: plan.deficit, source,
        planVersion: plan.version, floorApplied: plan.floorApplied,
        note: plan.maintenanceOnly ? '维持型计划，不设置热量缺口' : (plan.floorApplied ? '已启用底线保护' : '')
      });
      this.save();
      return plan;
    },
    pausePlan() {
      if (!this.state.plan) return false;
      this.state.plan.active = false; this.state.plan.pausedAt = new Date().toISOString();
      const start = KD.domain.addDays(KD.domain.dateKey(), 1);
      const temp = Object.assign({}, this.state, { plan: Object.assign({}, this.state.plan, { active: false }) });
      const m = KD.domain.maintenanceSnapshot(temp, start);
      KD.domain.writeTargetRange(this.state, start, 7, { target: m.target, macros: { protein: m.protein, carbs: m.carbs, fat: m.fat }, tdee: m.tdee, deficit: 0, source: 'maintenance', planVersion: this.state.plan.version, floorApplied: m.floorApplied, note: '维持估算，尚未制定计划' });
      this.save(); return true;
    },
    resumePlan() {
      if (!this.state.plan) return false;
      const p = this.state.plan; p.active = true; p.resumedAt = new Date().toISOString();
      KD.domain.writeTargetRange(this.state, KD.domain.dateKey(), 7, { target: p.target, macros: p.macros, tdee: p.tdee, deficit: p.deficit, source: p.maintenanceOnly ? 'maintenance-plan' : 'plan', planVersion: p.version, floorApplied: p.floorApplied, note: p.floorApplied ? '已启用底线保护' : '' });
      this.save(); return true;
    },

    buildRecord(specs, opts) { return buildRecord(specs, opts); },
    addRecord(record) {
      this.state.records.push(record);
      this.state.egg.lastRecordAt = new Date().toISOString();
      if (record.status === 'actual') { this.state.egg.growth = Math.min(100, (Number(this.state.egg.growth) || 0) + 1); this.state.egg.totalFish = (Number(this.state.egg.totalFish) || 0) + 1; this.state.egg.fish = (Number(this.state.egg.fish) || 0) + 1; }
      this.save(); return record;
    },
    updateRecord(id, patch) {
      const rec = this.state.records.find((r) => r.id === id); if (!rec) return null;
      Object.assign(rec, patch, { updatedAt: new Date().toISOString() }); this.save(); return rec;
    },
    deleteRecord(id) {
      const idx = this.state.records.findIndex((r) => r.id === id); if (idx < 0) return null;
      const record = this.state.records.splice(idx, 1)[0]; this.save(); return { record, index: idx };
    },
    restoreRecord(snapshot) {
      if (!snapshot || !snapshot.record) return;
      const idx = Math.max(0, Math.min(snapshot.index, this.state.records.length));
      if (!this.state.records.some((r) => r.id === snapshot.record.id)) this.state.records.splice(idx, 0, snapshot.record);
      this.save();
    },
    confirmRecord(id) {
      const rec = this.state.records.find((r) => r.id === id); if (!rec) return null;
      rec.status = 'actual'; rec.confirmedFromPlanned = true; rec.confirmedAt = new Date().toISOString(); rec.updatedAt = rec.confirmedAt;
      this.save(); return rec;
    },
    createRecipeRecord(recipe, opts) {
      const portions = Number(opts.portions) || 1;
      const specs = recipe.ingredients.map((it) => ({ foodId: it.foodId, grams: Math.round(it.grams * portions) }));
      const record = buildRecord(specs, {
        date: opts.date, meal: opts.meal, status: opts.date > KD.domain.dateKey() ? 'planned' : 'actual',
        source: 'recipe', oil: (recipe.oil || 0) * portions, coverEmoji: recipe.emoji, coverColor: recipe.color, note: recipe.name
      });
      record.recipeId = recipe.id; record.recipeName = recipe.name; record.portions = portions;
      return record;
    },

    addWater(date, delta) {
      const next = Math.max(0, (Number(this.state.waters[date]) || 0) + Number(delta));
      this.state.waters[date] = next; this.save(); return next;
    },
    setWater(date, ml) { this.state.waters[date] = Math.max(0, Number(ml) || 0); this.save(); return this.state.waters[date]; },
    addExercise(date, entry) {
      this.state.exercises[date] = this.state.exercises[date] || [];
      const item = Object.assign({ id: KD.domain.uid('ex'), time: new Date().toTimeString().slice(0, 5), estimate: true }, entry);
      this.state.exercises[date].push(item); this.save(); return item;
    },
    deleteExercise(date, id) {
      this.state.exercises[date] = (this.state.exercises[date] || []).filter((e) => e.id !== id); this.save();
    },
    addWeight(date, kg) {
      const n = Number(kg); if (!Number.isFinite(n) || n <= 0) return null;
      const existing = this.state.weights.find((w) => w.date === date);
      if (existing) existing.kg = n; else this.state.weights.push({ id: KD.domain.uid('w'), date, kg: n });
      this.state.weights.sort((a, b) => a.date.localeCompare(b.date));
      this.state.user.weight = n; this.save(); return n;
    },

    addCheckin(checkin) { this.state.checkins.unshift(checkin); this.state.checkins.sort((a, b) => b.date.localeCompare(a.date)); this.save(); return checkin; },
    updateCheckin(id, patch) { const c = this.state.checkins.find((x) => x.id === id); if (c) { Object.assign(c, patch); this.save(); } return c; },
    deleteCheckin(id, deleteComparisons = false) {
      this.state.checkins = this.state.checkins.filter((c) => c.id !== id);
      if (deleteComparisons) this.state.comparisons = this.state.comparisons.filter((c) => c.fromId !== id && c.toId !== id);
      this.save();
    },
    addComparison(comp) { this.state.comparisons.unshift(comp); this.save(); return comp; },
    deleteComparison(id) { this.state.comparisons = this.state.comparisons.filter((c) => c.id !== id); this.save(); },

    addClothing(item) { this.state.clothes.push(item); this.save(); return item; },
    removeClothing(id) { this.state.clothes = this.state.clothes.filter((c) => c.id !== id); this.save(); },
    recordOutfit(occasion, ids) { this.state.outfitHistory.unshift({ id: KD.domain.uid('outfit'), date: KD.domain.dateKey(), occasion, ids: ids.slice() }); this.save(); }
  };

  KD.store = store;
})();

;
/* ---- ui.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const ICONS = {
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="3.5"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/><path class="icon-fill" d="M8 13.5h2M14 13.5h2M8 17h2M14 17h2"/></svg>',
    trends: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path class="icon-fill" d="M7 15l3.5-4 3 2 3.5-5"/><circle cx="17" cy="8" r="1.6"/></svg>',
    wardrobe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.2c0-1.2.8-2 1.8-2 1.1 0 2 .8 2 1.9 0 1.4-1.7 1.9-1.8 3.2"/><path d="M12 8.3L3.8 14c-.9.7-.5 2.1.6 2.1h15.2c1.1 0 1.5-1.4.6-2.1L12 8.3Z"/></svg>',
    recipes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 20h8M8.5 8.5c0-2 1.8-2 1.8-4M13 8.5c0-2 1.8-2 1.8-4"/></svg>',
    plan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5h6v3H9zM8.5 11h7M8.5 15h3.5M15 15l1.3 1.3 2.2-2.4"/></svg>',
    egg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.3C7.4 3.3 4.2 10.6 4.2 15.1c0 3.6 3 5.7 7.8 5.7s7.8-2.1 7.8-5.7C19.8 10.6 16.6 3.3 12 3.3Z"/><path class="icon-fill" d="M9.6 13.4h.1M14.3 13.4h.1M10.3 16.2c1.1.9 2.3.9 3.4 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3l1.4-2h7.2L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5S6.5 10 6.5 14.4a5.5 5.5 0 0 0 11 0C17.5 10 12 3.5 12 3.5Z"/></svg>',
    shoe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15.5c1-4.8 2.2-7 4.7-7 1.4 0 2.1.9 3.6 1.7 1.9 1 4.2.8 6.2 2.2 1 .7 1.6 2 1.5 3.6H4Z"/><path d="M7.2 12.8l2 1.4M9.7 10.9l2 1.4M4.2 18.5h15"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V4.5h6V7M7 7l.8 12h8.4L17 7M10 10.5v5M14 10.5v5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/><path d="M13.8 6.8l3.4 3.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.4 4.3L19 6.8"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3ZM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="5.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/><path d="M8 11l8-4.5M8 13l8 4.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 20h15"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M14 7l5 5-5 5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 4.5C12 4.5 6 8 6 14.2c0 2 .9 3.7 2.3 4.8C14 19.5 19.5 13.2 19.5 4.5Z"/><path d="M4.5 20c2.5-4.8 6-8 11-10.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2S4 15.4 4 9.7A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8 2.4c0 5.7-8 10.5-8 10.5Z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18"/><circle cx="12" cy="12" r="7"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.2 20c.7-4 3.2-6.2 6.8-6.2s6.1 2.2 6.8 6.2"/></svg>'
  };
  const ICON_FILL_NAMES = new Set(['calendar', 'trends', 'egg']);
  const esc = (s) => KD.domain.escapeHTML(s);
  function icon(name, cls = '') { return `<span class="ui-icon ${cls}" aria-hidden="true">${ICONS[name] || ''}</span>`; }
  function iconButton(name, label, attrs = '', cls = '') { return `<button class="icon-btn ${cls}" type="button" aria-label="${esc(label)}" ${attrs}>${icon(name)}</button>`; }
  function pill(text, cls = '') { return `<span class="pill ${cls}">${esc(text)}</span>`; }
  function clampText(text, max) { const s = String(text || ''); return s.length > max ? s.slice(0, max - 1) + '…' : s; }
  function kcalText(value, easy, approx = false) { return easy ? '轻松记录中' : `${approx ? '约 ' : ''}${Math.round(Number(value) || 0)} kcal`; }
  function numText(value, unit = '', easy = false, fallback = '') { return easy ? fallback : `${Number(value) || 0}${unit}`; }

  let lastFocus = null;
  let modalCloseHandler = null;
  let modalDismissible = true;

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    const app = document.getElementById('app');
    lastFocus = document.activeElement;
    const className = opts.className || 'modal-sheet';
    const dismissible = opts.dismissible !== false;
    modalDismissible = dismissible; modalCloseHandler = opts.onClose || null;
    root.innerHTML = `<div class="modal-backdrop ${opts.immersive ? 'is-immersive' : ''}" data-modal-backdrop>
      <section class="modal-panel ${className}" role="dialog" aria-modal="true" aria-label="${esc(opts.title || '对话框')}" tabindex="-1">
        ${opts.hideHeader ? '' : `<header class="modal-header"><div><p class="modal-eyebrow">${esc(opts.eyebrow || '壳壳日记')}</p><h2>${esc(opts.title || '')}</h2></div>${dismissible ? `<button type="button" class="icon-btn modal-close" data-modal-close aria-label="关闭">${icon('close')}</button>` : ''}</header>`}
        <div class="modal-body">${opts.content || ''}</div>
        ${opts.footer ? `<footer class="modal-footer">${opts.footer}</footer>` : ''}
      </section>
    </div>`;
    app.classList.add('modal-open');
    const backdrop = root.querySelector('[data-modal-backdrop]');
    if (dismissible) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    root.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', closeModal));
    const panel = root.querySelector('.modal-panel');
    if (typeof opts.onMount === 'function') opts.onMount(panel);
    requestAnimationFrame(() => { if (panel.classList.contains('modal-full')) panel.focus(); });
    return panel;
  }
  function closeModal(force = false) {
    if (!force && !modalDismissible) return;
    const root = document.getElementById('modal-root'); if (!root) return;
    root.innerHTML = ''; const app = document.getElementById('app'); if (app) app.classList.remove('modal-open');
    const handler = modalCloseHandler; modalCloseHandler = null; modalDismissible = true;
    if (handler) { try { handler(); } catch (err) { console.warn(err); } }
    if (lastFocus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (_) {} }
    try { window.dispatchEvent(new CustomEvent('keke-modal-closed')); } catch (_) {}
  }
  function isModalOpen() { return !!(document.getElementById('modal-root') && document.getElementById('modal-root').children.length); }
  function confirm(opts) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; resolve(val); } };
      const content = `<div class="confirm-copy"><p>${esc(opts.message || '')}</p>${opts.detail ? `<p class="confirm-detail">${esc(opts.detail)}</p>` : ''}</div>
        <div class="modal-actions"><button class="btn btn-ghost" type="button" data-confirm-cancel>${esc(opts.cancelText || '先不')}</button><button class="btn ${opts.danger ? 'btn-danger-soft' : 'btn-primary'}" type="button" data-confirm-ok>${esc(opts.confirmText || '好的')}</button></div>`;
      openModal({ title: opts.title || '想和你确认一下', className: 'modal-dialog', content, onClose: () => done(false) });
      const root = document.getElementById('modal-root');
      root.querySelector('[data-confirm-cancel]').onclick = () => { done(false); closeModal(true); };
      root.querySelector('[data-confirm-ok]').onclick = () => { done(true); closeModal(true); };
    });
  }
  function toast(message, opts = {}) {
    const root = document.getElementById('toast-root'); if (!root) return null;
    const el = document.createElement('div'); el.className = `toast-item ${opts.tone || ''}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast-message">${esc(message)}</span>${opts.actionText ? `<button type="button" class="toast-action">${esc(opts.actionText)}</button>` : ''}`;
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    const remove = () => { el.classList.remove('is-visible'); setTimeout(() => el.remove(), 260); };
    let timer = null;
    if (opts.duration !== 0) timer = setTimeout(remove, opts.duration || 3200);
    if (opts.actionText) el.querySelector('.toast-action').onclick = () => { if (timer) clearTimeout(timer); if (opts.onAction) opts.onAction(); remove(); };
    return { remove, el };
  }
  function announce(text) { const el = document.getElementById('sr-announcer'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 20); } }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isModalOpen()) closeModal(); });

  // -------- Charts --------
  function chartFrame(wrapper, caption = '') { return `<div class="chart-wrap">${caption ? `<div class="chart-caption">${esc(caption)}</div>` : ''}${wrapper}</div>`; }
  function lineChart(opts) {
    const dates = opts.dates || [];
    const series = (opts.series || []).filter((s) => s && s.values && s.values.some((v) => v != null));
    const W = Math.max(opts.minWidth || 290, dates.length * (opts.pointStep || 34) + 44);
    const H = opts.height || 182; const pad = { l: 34, r: 12, t: 18, b: 30 };
    const all = series.flatMap((s) => s.values.filter((v) => v != null).map(Number));
    if (!all.length) return chartFrame(`<div class="chart-empty state-empty">${icon('trends')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    let min = opts.min != null ? opts.min : Math.min(...all), max = opts.max != null ? opts.max : Math.max(...all);
    if (max === min) { max += 1; min = Math.max(0, min - 1); }
    const spread = max - min; min = opts.min != null ? min : Math.max(0, min - spread * 0.12); max += spread * 0.12;
    const x = (i) => pad.l + (dates.length <= 1 ? (W - pad.l - pad.r) / 2 : i * (W - pad.l - pad.r) / (dates.length - 1));
    const y = (v) => pad.t + (max - v) / (max - min) * (H - pad.t - pad.b);
    let grid = '';
    for (let i = 0; i < 4; i += 1) {
      const val = max - (max - min) * i / 3; const yy = y(val);
      grid += `<line x1="${pad.l}" y1="${yy}" x2="${W - pad.r}" y2="${yy}" class="chart-grid"/><text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" class="chart-axis">${(max - min) < 5 ? (Math.round(val * 10) / 10).toFixed(1) : Math.round(val)}</text>`;
    }
    let labelStep = dates.length > 16 ? 5 : (dates.length > 8 ? 2 : 1); let xLabels = '';
    dates.forEach((d, i) => { if (i % labelStep === 0 || i === dates.length - 1) xLabels += `<text x="${x(i)}" y="${H - 7}" text-anchor="middle" class="chart-axis">${esc(KD.domain.formatDate(d, 'md'))}</text>`; });
    let paths = '', dots = '';
    series.forEach((s, si) => {
      let seg = [];
      const flush = () => { if (seg.length > 1) paths += `<path d="${seg.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>`; seg = []; };
      s.values.forEach((v, i) => {
        if (v == null) { flush(); return; }
        const pt = [x(i), y(Number(v))]; seg.push(pt);
        const showDot = s.dot !== false && dates.length <= 14;
        dots += `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${showDot ? 3.6 : 2.6}" fill="${s.color}" class="chart-dot" data-series="${si}" data-index="${i}" tabindex="0" role="button" aria-label="${esc(s.name || '')} ${esc(KD.domain.formatDate(dates[i], 'short'))} ${Math.round(Number(v))}"><title>${esc(KD.domain.formatDate(dates[i], 'short'))} · ${Math.round(Number(v))}${esc(s.unit || '')}</title></circle>`;
      });
      flush();
    });
    let legend = '';
    if (series.length > 1 || opts.legend) legend = `<div class="chart-legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name || '')}</span>`).join('')}</div>`;
    const svg = `<div class="chart-scroll"><svg class="chart-svg" viewBox="0 0 ${W} ${H}" style="min-width:${W}px;height:${H}px" role="img" aria-label="${esc(opts.ariaLabel || '趋势图')}">${grid}${xLabels}${paths}${dots}</svg></div>`;
    return chartFrame(svg + legend);
  }
  function barChart(opts) {
    const dates = opts.dates || []; const values = opts.values || []; const hasAny = values.some((v) => v != null && Number(v) > 0);
    if (!hasAny) return chartFrame(`<div class="chart-empty state-empty">${icon(opts.icon || 'trends')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    const W = Math.max(opts.minWidth || 290, dates.length * (opts.barStep || 28) + 42); const H = opts.height || 176; const pad = { l: 34, r: 12, t: 18, b: 30 };
    const nums = values.filter((v) => v != null).map(Number); let max = Math.max(...nums, ...(opts.targetValues || []).filter((v) => v != null).map(Number)); if (!max) max = 1; max *= 1.15;
    const slot = dates.length <= 1 ? (W - pad.l - pad.r) : (W - pad.l - pad.r) / dates.length; const bw = Math.min(18, slot * (opts.barRatio || 0.52));
    const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
    let grid = ''; for (let i = 0; i < 4; i += 1) { const val = max * (1 - i / 3); const yy = y(val); grid += `<line x1="${pad.l}" y1="${yy}" x2="${W - pad.r}" y2="${yy}" class="chart-grid"/><text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" class="chart-axis">${opts.axisFormat ? opts.axisFormat(val) : Math.round(val)}</text>`; }
    let bars = '', xl = ''; let labelStep = dates.length > 16 ? 5 : (dates.length > 8 ? 2 : 1);
    dates.forEach((d, i) => {
      const cx = pad.l + slot * (i + 0.5); const v = values[i];
      if (i % labelStep === 0 || i === dates.length - 1) xl += `<text x="${cx}" y="${H - 7}" text-anchor="middle" class="chart-axis">${esc(KD.domain.formatDate(d, 'md'))}</text>`;
      if (v == null || v === 0) bars += `<circle cx="${cx}" cy="${y(0) - 3}" r="2.5" fill="none" stroke="#d7c3b7" class="chart-missing" data-bar-index="${i}"/>`;
      else { const top = y(Number(v)); const h = Math.max(2, y(0) - top); bars += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${h}" rx="${Math.min(5, bw / 2)}" fill="${opts.color || '#d6a08e'}" class="chart-bar" data-bar-index="${i}" tabindex="0" role="button" aria-label="${esc(KD.domain.formatDate(d, 'short'))} ${Math.round(Number(v))}${esc(opts.unit || '')}"><title>${esc(KD.domain.formatDate(d, 'short'))} · ${opts.formatValue ? esc(opts.formatValue(v)) : Math.round(v)}</title></rect>`; }
    });
    let line = '';
    if (opts.targetValues && opts.targetValues.length) {
      let seg = []; const drawSeg = () => { if (seg.length > 1) line += `<path d="${seg.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${opts.targetColor || '#7cae9f'}" stroke-width="1.8" stroke-dasharray="5 5"/>`; seg = []; };
      opts.targetValues.forEach((v, i) => { if (v == null) { drawSeg(); return; } const cx = pad.l + slot * (i + 0.5); seg.push([cx, y(Number(v))]); }); drawSeg();
    }
    const svg = `<div class="chart-scroll"><svg class="chart-svg" viewBox="0 0 ${W} ${H}" style="min-width:${W}px;height:${H}px" role="img" aria-label="${esc(opts.ariaLabel || '柱状图')}">${grid}${xl}${bars}${line}</svg></div>`;
    const legend = opts.legend ? `<div class="chart-legend">${opts.legend}</div>` : '';
    return chartFrame(svg + legend);
  }
  function donutChart(data, centerTop, centerBottom, opts = {}) {
    const total = data.reduce((s, d) => s + Number(d.value || 0), 0);
    if (!total) return chartFrame(`<div class="chart-empty state-empty">${icon('recipes')}<p>${esc(opts.emptyText || '这段时间还没有记录，贴一张今天的贴纸也可以')}</p></div>`);
    const r = 48, c = 2 * Math.PI * r; let offset = 0;
    const circles = data.map((d) => { const len = c * Number(d.value || 0) / total; const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${d.color}" stroke-width="18" stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}" stroke-dashoffset="${-offset.toFixed(1)}" transform="rotate(-90 70 70)" stroke-linecap="butt"/>`; offset += len; return el; }).join('');
    const svg = `<svg class="donut-svg" viewBox="0 0 140 140" role="img" aria-label="${esc(opts.ariaLabel || '三大营养素供能占比')}"><circle cx="70" cy="70" r="${r}" fill="none" stroke="#f3e6dc" stroke-width="18"/>${circles}<text x="70" y="66" text-anchor="middle" class="donut-top">${esc(centerTop || '')}</text><text x="70" y="84" text-anchor="middle" class="donut-bottom">${esc(centerBottom || '')}</text></svg>`;
    const legend = `<div class="donut-legend">${data.map((d) => `<div class="donut-legend-row"><span class="donut-swatch" style="background:${d.color}"></span><span class="donut-name">${esc(d.label)}</span><strong>${Math.round(Number(d.value || 0) / total * 100)}%</strong><span class="donut-sub">${d.sub || ''}</span></div>`).join('')}</div>`;
    return `<div class="donut-layout">${svg}${legend}</div>${opts.note ? `<p class="chart-note">${esc(opts.note)}</p>` : ''}`;
  }

  function stickerMarkup(record, opts = {}) {
    const n = KD.domain.calcRecord(record); const dom = KD.domain.dominantType(n); const size = KD.domain.stickerSize(n.kcal);
    const rotation = Number(record.sticker && record.sticker.rotation) || 0; const planned = record.status === 'planned';
    const style = `--edge:${dom.color};--rot:${rotation}deg;--sticker-bg:${record.coverColor || '#f2c8ba'};`;
    const visual = record.photo ? `<img src="${esc(record.photo)}" alt="" class="sticker-photo">` : `<span class="sticker-emoji" aria-hidden="true">${esc(record.coverEmoji || (record.items[0] && record.items[0].emoji) || '🍽️')}</span>`;
    return `<div class="food-sticker ${planned ? 'is-planned' : ''} ${opts.className || ''} size-${size.toLowerCase()}" style="${style}" ${opts.attrs || ''} title="${esc(dom.label)}">
      <span class="sticker-inner">${visual}<span class="sticker-glyph">${esc(dom.char)}</span>${planned ? `<span class="sticker-clock" aria-label="待确认预记">${icon('clock')}</span>` : ''}</span>
    </div>`;
  }
  function stickerArt(record, opts = {}) {
    return stickerMarkup(record, Object.assign({ className: 'sticker-art' }, opts));
  }
  function settingSwitch(checked, attrs = '', label = '') { return `<button type="button" class="switch ${checked ? 'is-on' : ''}" role="switch" aria-checked="${checked ? 'true' : 'false'}" aria-label="${esc(label || '开关')}" ${attrs}><span></span></button>`; }
  function emptyState(iconName, title, text = '') { return `<div class="state-empty">${icon(iconName)}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}</div>`; }
  function fileToDataUrl(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); }
  function compressImage(file, maxSize = 900, quality = 0.78) {
    return fileToDataUrl(file).then((dataUrl) => new Promise((resolve) => {
      const img = new Image(); img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height)); const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
        try { resolve({ dataUrl: canvas.toDataURL('image/jpeg', quality), width: w, height: h }); } catch (_) { resolve({ dataUrl, width: img.width, height: img.height }); }
      }; img.onerror = () => resolve({ dataUrl, width: 0, height: 0 }); img.src = dataUrl;
    }));
  }
  function downloadDataUrl(dataUrl, filename) { const a = document.createElement('a'); a.href = dataUrl; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); }

  KD.ui = { ICONS, icon, iconButton, pill, esc, clampText, kcalText, numText, openModal, closeModal, isModalOpen, confirm, toast, announce, lineChart, barChart, donutChart, stickerMarkup, stickerArt, settingSwitch, emptyState, fileToDataUrl, compressImage, downloadDataUrl };
})();

;
/* ---- auth.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  const SESSION_KEY = 'keke-auth-session-v1';
  const ACCESS_KEY = 'keke-auth-access-v1';
  const DEVICE_KEY = 'keke-device-id';
  const listeners = new Set();

  const state = { status: 'anonymous', user: null, accessToken: null, expiresAt: 0 };
  let refreshPromise = null;
  let initPromise = null;
  let cachedDeviceId = null;

  class ApiError extends Error {
    constructor(code, message, httpStatus, traceId, retryAfter, data) {
      super(message || '请求失败');
      this.name = 'ApiError';
      this.code = code;
      this.httpStatus = httpStatus || 0;
      this.traceId = traceId || '';
      this.retryAfter = retryAfter || 0;
      this.data = data === undefined ? null : data;
    }
  }

  function storage(kind) {
    try {
      return kind === 'session' ? window.sessionStorage : window.localStorage;
    } catch (_) {
      return null;
    }
  }

  function readRaw(kind, key) {
    try {
      const s = storage(kind);
      return s ? s.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function writeRaw(kind, key, value) {
    try {
      const s = storage(kind);
      if (s) s.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function removeRaw(kind, key) {
    try {
      const s = storage(kind);
      if (s) s.removeItem(key);
    } catch (_) {
      // ignore storage errors
    }
  }

  function parseJson(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function readSession() {
    const value = parseJson(readRaw('local', SESSION_KEY));
    return value && typeof value === 'object' ? value : null;
  }

  function writeSession(session) {
    if (!session) {
      removeRaw('local', SESSION_KEY);
      return;
    }
    writeRaw('local', SESSION_KEY, JSON.stringify(session));
  }

  function readAccess() {
    const value = parseJson(readRaw('session', ACCESS_KEY));
    return value && value.token && typeof value.expiresAt === 'number' ? value : null;
  }

  function writeAccess(token, expiresIn) {
    if (!token) {
      removeRaw('session', ACCESS_KEY);
      state.accessToken = null;
      state.expiresAt = 0;
      return;
    }
    const expiresAt = Date.now() + Math.max(1, Number(expiresIn) || 0) * 1000;
    writeRaw('session', ACCESS_KEY, JSON.stringify({ token, expiresAt }));
    state.accessToken = token;
    state.expiresAt = expiresAt;
  }

  function apiBase() {
    const config = window.KD_AUTH_CONFIG || {};
    if (config.apiBase) return String(config.apiBase).replace(/\/+$/, '');
    const loc = window.location || {};
    const hostname = loc.hostname || '';
    const local = loc.protocol === 'file:' || hostname === 'localhost' || hostname === '127.0.0.1';
    if (local) {
      const host = hostname || 'localhost';
      const proto = loc.protocol === 'https:' ? 'https:' : 'http:';
      return `${proto}//${host}:3000/api/v1`;
    }
    return `${loc.origin || ''}/api/v1`;
  }

  function deviceId() {
    if (cachedDeviceId) return cachedDeviceId;
    let id = readRaw('local', DEVICE_KEY);
    if (!id) {
      try {
        id = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      } catch (_) {
        id = `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      }
      writeRaw('local', DEVICE_KEY, id);
    }
    cachedDeviceId = id;
    return id;
  }

  function snapshot() {
    return {
      status: state.status,
      user: state.user ? Object.assign({}, state.user) : null,
      expiresAt: state.expiresAt
    };
  }

  function emit() {
    const detail = snapshot();
    listeners.forEach((listener) => {
      try {
        listener(detail);
      } catch (_) {
        // 单个订阅者出错不影响其他 UI
      }
    });
    try {
      window.dispatchEvent(new CustomEvent('keke-auth-change', { detail }));
    } catch (_) {
      // ignore
    }
  }

  function clearLocal() {
    removeRaw('local', SESSION_KEY);
    removeRaw('session', ACCESS_KEY);
    state.status = 'anonymous';
    state.user = null;
    state.accessToken = null;
    state.expiresAt = 0;
    emit();
  }

  function rememberUser(user) {
    state.user = user;
    const session = readSession();
    if (session) writeSession(Object.assign({}, session, { user }));
  }

  function makeError(payload, response) {
    const code = payload && payload.code !== undefined ? payload.code : `HTTP_${response ? response.status : 0}`;
    const message = (payload && payload.message) || `请求失败（HTTP ${response ? response.status : 0}）`;
    const retryAfter = Number(response && response.headers && response.headers.get ? response.headers.get('Retry-After') : 0) || 0;
    return new ApiError(
      code,
      message,
      response ? response.status : 0,
      payload && payload.traceId,
      retryAfter,
      payload && payload.data
    );
  }

  async function rawRequest(path, options = {}) {
    const method = options.method || 'GET';
    const body = options.body;
    const useAuth = options.auth !== false;
    const retry = options.retry !== false;
    const headers = {
      'Content-Type': 'application/json',
      'X-Device-Id': deviceId()
    };
    if (useAuth && state.accessToken) headers.Authorization = `Bearer ${state.accessToken}`;

    let response;
    try {
      response = await fetch(apiBase() + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'omit',
        cache: 'no-store'
      });
    } catch (_) {
      throw new ApiError('NETWORK', '网络连接不上，请确认后端服务已启动', 0, '');
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    if (!payload || typeof payload.code !== 'number') {
      throw new ApiError(`HTTP_${response.status}`, `服务返回了无法解析的响应（HTTP ${response.status}）`, response.status, '');
    }

    if (payload.code === 0 && response.ok) return payload.data;

    if (payload.code === 40102 && useAuth && retry) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return rawRequest(path, Object.assign({}, options, { retry: false }));
    }

    if (useAuth && path !== '/auth/logout' && (payload.code === 40101 || payload.code === 40103 || payload.code === 40008)) {
      clearLocal();
    }

    throw makeError(payload, response);
  }

  function refreshAccessToken() {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const session = readSession();
        if (!session || !session.refreshToken) {
          clearLocal();
          return null;
        }
        try {
          const data = await rawRequest('/auth/refresh', {
            method: 'POST',
            body: { refreshToken: session.refreshToken },
            auth: false,
            retry: false
          });
          writeAccess(data.accessToken, data.expiresIn);
          writeSession({
            refreshToken: data.refreshToken,
            user: state.user || session.user || null
          });
          state.status = 'authenticated';
          emit();
          return data;
        } catch (error) {
          if (attempt === 0) {
            const latest = readSession();
            if (latest && latest.refreshToken !== session.refreshToken) {
              // 另一个标签页刚完成轮换，用最新令牌重试一次
              continue;
            }
          }
          if (error && (error.code === 40103 || error.code === 40101)) {
            clearLocal();
          } else if (error && error.code === 'NETWORK') {
            state.status = 'offline';
            state.user = state.user || session.user || null;
            state.accessToken = null;
            state.expiresAt = 0;
            removeRaw('session', ACCESS_KEY);
            emit();
          }
          return null;
        }
      }
      return null;
    })().finally(() => {
      refreshPromise = null;
    });
    return refreshPromise;
  }

  async function init() {
    if (state.status === 'authenticated') return snapshot();
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const session = readSession();
      const access = readAccess();
      if (access && access.expiresAt > Date.now() + 15000) {
        state.accessToken = access.token;
        state.expiresAt = access.expiresAt;
        state.status = 'authenticated';
        state.user = (session && session.user) || null;
        emit();
        if (!state.user) {
          try {
            await me();
          } catch (_) {
            // rawRequest 已按错误码处理登录态
          }
        }
        return snapshot();
      }
      if (session && session.refreshToken) {
        state.status = 'loading';
        state.user = session.user || null;
        emit();
        const data = await refreshAccessToken();
        if (data && session && !state.user) {
          try {
            await me();
          } catch (_) {
            // ignore
          }
        }
        if (!data && state.status === 'loading') {
          state.status = 'anonymous';
          emit();
        }
        return snapshot();
      }
      state.status = 'anonymous';
      state.user = null;
      emit();
      return snapshot();
    })().finally(() => {
      initPromise = null;
    });
    return initPromise;
  }

  async function retry() {
    if (state.status === 'authenticated' || state.status === 'loading') return snapshot();
    const session = readSession();
    if (!session || !session.refreshToken) {
      state.status = 'anonymous';
      state.user = null;
      emit();
      return snapshot();
    }
    state.status = 'loading';
    state.user = session.user || state.user || null;
    emit();
    const data = await refreshAccessToken();
    if (data && !state.user) {
      try {
        await me();
      } catch (_) {
        // ignore
      }
    }
    if (state.status === 'loading') {
      state.status = 'anonymous';
      emit();
    }
    return snapshot();
  }

  async function sendCode(phone) {
    return rawRequest('/auth/sms/code', {
      method: 'POST',
      body: { phone },
      auth: false,
      retry: false
    });
  }

  async function login(phone, code) {
    const data = await rawRequest('/auth/login', {
      method: 'POST',
      body: { phone, code },
      auth: false,
      retry: false
    });
    writeAccess(data.accessToken, data.expiresIn);
    writeSession({ refreshToken: data.refreshToken, user: data.user });
    state.user = data.user;
    state.status = 'authenticated';
    emit();
    return data;
  }

  async function me() {
    const user = await rawRequest('/users/me', { auth: true });
    rememberUser(user);
    state.status = 'authenticated';
    emit();
    return user;
  }

  async function updateProfile(patch) {
    const user = await rawRequest('/users/me', { method: 'PATCH', body: patch, auth: true });
    rememberUser(user);
    state.status = 'authenticated';
    emit();
    return user;
  }

  async function logout(allDevices = false) {
    let remote = false;
    try {
      if (state.accessToken) {
        await rawRequest('/auth/logout', {
          method: 'POST',
          body: { allDevices: !!allDevices },
          auth: true,
          retry: true
        });
        remote = true;
      }
    } catch (_) {
      // 网络异常或令牌失效时也要清理本机登录态
    } finally {
      clearLocal();
    }
    return { remote };
  }

  function onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  window.addEventListener('online', () => {
    if (state.status === 'offline') retry();
  });

  KD.auth = {
    state,
    ApiError,
    apiBase,
    deviceId,
    request: rawRequest,
    init,
    retry,
    sendCode,
    login,
    me,
    updateProfile,
    logout,
    refresh: refreshAccessToken,
    onChange,
    getState: snapshot
  };
})();

;
/* ---- sync-core.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});

  const META_VERSION = 1;
  const COLLECTIONS = [
    'records', 'waters', 'exercises', 'weights', 'checkins', 'comparisons',
    'clothes', 'outfitHistory', 'plan', 'targets', 'reviews', 'reports',
    'egg', 'user', 'preferences'
  ];

  function clone(value) {
    if (value === undefined) return undefined;
    if (value === null || typeof value !== 'object') return value;
    return JSON.parse(JSON.stringify(value));
  }

  function emptyPartial() {
    return {
      user: {},
      plan: null,
      targets: {},
      records: [],
      waters: {},
      exercises: {},
      weights: [],
      checkins: [],
      comparisons: [],
      clothes: [],
      outfitHistory: [],
      reviews: {},
      reports: {},
      egg: {},
      preferences: { bodyCloudSync: false }
    };
  }

  function emptyMeta() {
    return { version: META_VERSION, timestamps: {}, tombstones: {} };
  }

  function normalizeMeta(meta) {
    const source = meta && typeof meta === 'object' ? meta : {};
    const timestamps = {};
    const tombstones = {};
    COLLECTIONS.forEach((collection) => {
      const sourceTimestamps = source.timestamps && source.timestamps[collection];
      if (sourceTimestamps && typeof sourceTimestamps === 'object') {
        timestamps[collection] = clone(sourceTimestamps);
      }
      const sourceTombstones = source.tombstones && source.tombstones[collection];
      if (sourceTombstones && typeof sourceTombstones === 'object') {
        tombstones[collection] = clone(sourceTombstones);
      }
    });
    return { version: META_VERSION, timestamps, tombstones };
  }

  function metaForTransport(meta) {
    return normalizeMeta(meta);
  }

  function pickSyncState(fullState) {
    const state = fullState || {};
    const bodyCloudSync = !!(state.settings && state.settings.bodyCloudSync);
    const partial = {
      user: clone(state.user || {}),
      plan: state.plan ? clone(state.plan) : null,
      targets: clone(state.targets || {}),
      records: clone(state.records || []),
      waters: clone(state.waters || {}),
      exercises: clone(state.exercises || {}),
      weights: clone(state.weights || []),
      checkins: clone(state.checkins || []),
      comparisons: clone(state.comparisons || []),
      clothes: clone(state.clothes || []),
      outfitHistory: clone(state.outfitHistory || []),
      reviews: clone(state.reviews || {}),
      reports: clone(state.reports || {}),
      egg: clone(state.egg || {}),
      preferences: { bodyCloudSync }
    };
    if (!bodyCloudSync) {
      // 关闭“体型照片云同步”时，照片只留在本机；同步的只是打卡/对比的结构化元数据。
      partial.checkins = partial.checkins.map((item) => {
        const next = Object.assign({}, item);
        delete next.photo;
        return next;
      });
      partial.comparisons = partial.comparisons.map((item) => {
        const next = Object.assign({}, item);
        delete next.dataUrl;
        return next;
      });
    }
    return partial;
  }

  function collectUnits(partialState) {
    const state = partialState || emptyPartial();
    const units = {};
    COLLECTIONS.forEach((collection) => {
      units[collection] = {};
    });

    const addArray = (collection, list) => {
      (list || []).forEach((item) => {
        if (item && item.id) units[collection][String(item.id)] = clone(item);
      });
    };
    addArray('records', state.records);
    addArray('weights', state.weights);
    addArray('checkins', state.checkins);
    addArray('comparisons', state.comparisons);
    addArray('clothes', state.clothes);
    addArray('outfitHistory', state.outfitHistory);

    const exercises = state.exercises || {};
    Object.keys(exercises).forEach((date) => {
      (exercises[date] || []).forEach((item) => {
        if (item && item.id) units.exercises[`${date}::${item.id}`] = clone(item);
      });
    });

    ['waters', 'targets', 'reviews', 'reports'].forEach((collection) => {
      const map = state[collection] || {};
      Object.keys(map).forEach((key) => {
        units[collection][key] = clone(map[key]);
      });
    });

    if (state.plan) units.plan.plan = clone(state.plan);
    if (state.egg) units.egg.egg = clone(state.egg);
    if (state.user) units.user.user = clone(state.user);
    const preferences = state.preferences || {};
    if (Object.prototype.hasOwnProperty.call(preferences, 'bodyCloudSync')) {
      units.preferences.bodyCloudSync = !!preferences.bodyCloudSync;
    }
    return units;
  }

  function sortBy(comparator) {
    return (a, b) => comparator(a, b);
  }

  function rebuildSyncState(units, fallback) {
    const base = fallback || emptyPartial();
    const result = emptyPartial();
    const values = (collection) => Object.keys(units[collection] || {}).map((key) => clone(units[collection][key]));

    result.records = values('records').sort(sortBy((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.weights = values('weights').sort(sortBy((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id).localeCompare(String(b.id))));
    result.checkins = values('checkins').sort(sortBy((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.comparisons = values('comparisons').sort(sortBy((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || String(a.id).localeCompare(String(b.id))));
    result.clothes = values('clothes').sort(sortBy((a, b) => String(a.id).localeCompare(String(b.id))));
    result.outfitHistory = values('outfitHistory').sort(sortBy((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(a.id).localeCompare(String(b.id))));

    const exercises = {};
    Object.keys(units.exercises || {}).forEach((key) => {
      const split = key.indexOf('::');
      const date = split >= 0 ? key.slice(0, split) : key;
      const item = clone(units.exercises[key]);
      if (!exercises[date]) exercises[date] = [];
      exercises[date].push(item);
    });
    Object.keys(exercises).forEach((date) => {
      exercises[date].sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')) || String(a.id).localeCompare(String(b.id)));
    });
    result.exercises = exercises;

    ['waters', 'targets', 'reviews', 'reports'].forEach((collection) => {
      result[collection] = {};
      Object.keys(units[collection] || {}).forEach((key) => {
        result[collection][key] = clone(units[collection][key]);
      });
    });

    result.plan = Object.prototype.hasOwnProperty.call(units.plan || {}, 'plan') ? clone(units.plan.plan) : null;
    result.egg = Object.prototype.hasOwnProperty.call(units.egg || {}, 'egg') ? clone(units.egg.egg) : clone(base.egg || {});
    result.user = Object.prototype.hasOwnProperty.call(units.user || {}, 'user') ? clone(units.user.user) : clone(base.user || {});
    const prefs = Object.prototype.hasOwnProperty.call(units.preferences || {}, 'bodyCloudSync')
      ? !!units.preferences.bodyCloudSync
      : !!(base.preferences && base.preferences.bodyCloudSync);
    result.preferences = { bodyCloudSync: prefs };
    return result;
  }

  function stableStringify(value) {
    if (value === undefined) return 'undefined';
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    const keys = Object.keys(value)
      .filter((key) => value[key] !== undefined && typeof value[key] !== 'function')
      .sort();
    return '{' + keys.map((key) => JSON.stringify(key) + ':' + stableStringify(value[key])).join(',') + '}';
  }

  function cyrb53(text, seed = 0) {
    let h1 = 0xdeadbeef ^ seed;
    let h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  }

  function hashValue(value) {
    return cyrb53(stableStringify(value));
  }

  function tsOf(entry) {
    if (entry && typeof entry === 'object') return Number(entry.t) || 0;
    return Number(entry) || 0;
  }

  function dateMs(value, fallback) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value !== 'string' || !value) return fallback;
    let parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      parsed = Date.parse(`${value}T12:00:00`);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallback;
  }

  function deriveInitialTimestamp(collection, key, value, fullState) {
    const state = fullState || {};
    const stateCreated = dateMs(state.createdAt, 0);
    const item = value || {};
    switch (collection) {
      case 'records':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.date, stateCreated)));
      case 'waters':
        return dateMs(key, stateCreated);
      case 'exercises': {
        const date = String(key).split('::')[0];
        return dateMs(`${date}T${item.time || '12:00:00'}`, dateMs(date, stateCreated));
      }
      case 'weights':
        return dateMs(item.date, stateCreated);
      case 'checkins':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.date, stateCreated)));
      case 'comparisons':
        return dateMs(item.updatedAt, dateMs(item.createdAt, stateCreated));
      case 'clothes':
        return dateMs(item.updatedAt, dateMs(item.addedAt, stateCreated));
      case 'outfitHistory':
        return dateMs(item.date, stateCreated);
      case 'plan':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(item.currentCycleStart, stateCreated)));
      case 'targets':
        return dateMs(item.effectiveAt, dateMs(key, dateMs(item.date, stateCreated)));
      case 'reviews':
        return dateMs(item.updatedAt, dateMs(item.generatedAt, dateMs(key, stateCreated)));
      case 'reports':
        return dateMs(item.updatedAt, dateMs(item.createdAt, dateMs(key, stateCreated)));
      case 'egg':
        return dateMs(item.lastRecordAt, stateCreated);
      case 'user':
      case 'preferences':
        return stateCreated;
      default:
        return stateCreated;
    }
  }

  function observeState(fullState, meta, options = {}) {
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const initial = !!options.initial;
    const partial = pickSyncState(fullState);
    const units = collectUnits(partial);
    const previous = normalizeMeta(meta);
    const nextTimestamps = {};
    const nextTombstones = {};
    let changed = false;

    COLLECTIONS.forEach((collection) => {
      const current = units[collection] || {};
      const oldTimestamps = previous.timestamps[collection] || {};
      const oldTombstones = previous.tombstones[collection] || {};
      const timestamps = {};
      const tombstones = Object.assign({}, oldTombstones);

      Object.keys(current).forEach((key) => {
        const hash = hashValue(current[key]);
        const old = oldTimestamps[key];
        let timestamp;
        if (old && old.h === hash) {
          timestamp = tsOf(old);
        } else if (initial && !old) {
          timestamp = deriveInitialTimestamp(collection, key, current[key], fullState);
        } else {
          timestamp = now;
        }
        timestamps[key] = { t: timestamp, h: hash };
        if (!old || old.h !== hash) changed = true;
        if (tombstones[key] !== undefined && timestamp > Number(tombstones[key] || 0)) {
          delete tombstones[key];
        }
      });

      Object.keys(oldTimestamps).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(current, key)) return;
        tombstones[key] = Math.max(Number(tombstones[key] || 0), now);
        changed = true;
      });

      nextTimestamps[collection] = timestamps;
      nextTombstones[collection] = tombstones;
    });

    return {
      changed,
      partial,
      units,
      meta: { version: META_VERSION, timestamps: nextTimestamps, tombstones: nextTombstones }
    };
  }

  function mergePartial(localPartial, localMeta, serverPartial, serverMeta) {
    const leftPartial = localPartial || emptyPartial();
    const rightPartial = serverPartial || emptyPartial();
    const leftMeta = normalizeMeta(localMeta);
    const rightMeta = normalizeMeta(serverMeta);
    const leftUnits = collectUnits(leftPartial);
    const rightUnits = collectUnits(rightPartial);
    const mergedUnits = {};
    const mergedTimestamps = {};
    const mergedTombstones = {};

    COLLECTIONS.forEach((collection) => {
      mergedUnits[collection] = {};
      mergedTimestamps[collection] = {};
      mergedTombstones[collection] = {};
      const keys = new Set([
        ...Object.keys(leftUnits[collection] || {}),
        ...Object.keys(rightUnits[collection] || {}),
        ...Object.keys(leftMeta.tombstones[collection] || {}),
        ...Object.keys(rightMeta.tombstones[collection] || {})
      ]);

      keys.forEach((key) => {
        const leftValue = leftUnits[collection][key];
        const rightValue = rightUnits[collection][key];
        const leftTs = leftValue !== undefined ? tsOf(leftMeta.timestamps[collection] && leftMeta.timestamps[collection][key]) : 0;
        const rightTs = rightValue !== undefined ? tsOf(rightMeta.timestamps[collection] && rightMeta.timestamps[collection][key]) : 0;
        const tombstone = Math.max(
          Number((leftMeta.tombstones[collection] || {})[key] || 0),
          Number((rightMeta.tombstones[collection] || {})[key] || 0)
        );
        const bestUnitTs = Math.max(leftValue !== undefined ? leftTs : -Infinity, rightValue !== undefined ? rightTs : -Infinity);

        if (tombstone > 0 && (bestUnitTs === -Infinity || tombstone >= bestUnitTs)) {
          mergedTombstones[collection][key] = tombstone;
          return;
        }

        if (leftValue !== undefined && rightValue !== undefined) {
          let chooseLeft;
          if (leftTs > rightTs) chooseLeft = true;
          else if (rightTs > leftTs) chooseLeft = false;
          else chooseLeft = hashValue(leftValue) >= hashValue(rightValue);
          const chosen = chooseLeft ? leftValue : rightValue;
          const chosenTs = chooseLeft ? leftTs : rightTs;
          mergedUnits[collection][key] = clone(chosen);
          mergedTimestamps[collection][key] = { t: chosenTs, h: hashValue(chosen) };
        } else if (leftValue !== undefined) {
          mergedUnits[collection][key] = clone(leftValue);
          mergedTimestamps[collection][key] = { t: leftTs, h: hashValue(leftValue) };
        } else if (rightValue !== undefined) {
          mergedUnits[collection][key] = clone(rightValue);
          mergedTimestamps[collection][key] = { t: rightTs, h: hashValue(rightValue) };
        }
      });
    });

    return {
      partial: rebuildSyncState(mergedUnits, leftPartial),
      meta: { version: META_VERSION, timestamps: mergedTimestamps, tombstones: mergedTombstones }
    };
  }

  function samePartial(a, b) {
    return stableStringify(a || null) === stableStringify(b || null);
  }

  function sameMeta(a, b) {
    return stableStringify(normalizeMeta(a)) === stableStringify(normalizeMeta(b));
  }

  function isDemo(fullState) {
    return !!(fullState && fullState.demo);
  }

  function isPristine(fullState) {
    const state = fullState || {};
    if (state.demo) return false;
    if ((state.records || []).length) return false;
    if ((state.checkins || []).length) return false;
    if ((state.comparisons || []).length) return false;
    if ((state.outfitHistory || []).length) return false;
    if (state.plan) return false;
    if (Object.keys(state.waters || {}).length) return false;
    if (Object.keys(state.exercises || {}).length) return false;
    if (Object.keys(state.reviews || {}).length) return false;
    if (Object.keys(state.reports || {}).length) return false;
    if ((state.weights || []).length > 1) return false;
    if ((state.weights || []).length === 1 && Number(state.weights[0].kg) !== 58) return false;
    const profile = state.user || {};
    if (
      profile.nickname !== '新朋友' ||
      profile.sex !== 'female' ||
      Number(profile.age) !== 28 ||
      Number(profile.height) !== 162 ||
      Number(profile.weight) !== 58 ||
      profile.activity !== 'light' ||
      profile.intensity !== 'steady'
    ) return false;
    const egg = state.egg || {};
    if (Number(egg.growth) > 0 || Number(egg.fish) > 0 || Number(egg.totalFish) > 0) return false;
    const defaults = (KD.DATA && KD.DATA.clothes) || [];
    const clothes = state.clothes || [];
    if (clothes.length !== defaults.length) return false;
    const defaultIds = new Set(defaults.map((item) => item.id));
    return clothes.every((item) => defaultIds.has(item.id));
  }

  function applyPartial(fullState, partial) {
    const current = clone(fullState || {});
    const incoming = partial || emptyPartial();
    const bodyOn = !!(incoming.preferences && incoming.preferences.bodyCloudSync);

    ['user', 'plan', 'targets', 'records', 'waters', 'exercises', 'weights',
      'clothes', 'outfitHistory', 'reviews', 'reports', 'egg'].forEach((field) => {
      current[field] = clone(incoming[field]);
    });

    current.settings = Object.assign({}, current.settings || {}, { bodyCloudSync: bodyOn });

    const localCheckins = new Map((fullState && fullState.checkins || []).map((item) => [item.id, item]));
    current.checkins = (incoming.checkins || []).map((item) => {
      const next = clone(item);
      const local = localCheckins.get(next.id);
      if (local && local.photo) {
        if (!next.photo || !bodyOn) {
          next.photo = local.photo;
          if (local.photoWidth != null) next.photoWidth = local.photoWidth;
          if (local.photoHeight != null) next.photoHeight = local.photoHeight;
        }
      } else if (!bodyOn) {
        delete next.photo;
      }
      return next;
    });

    const localComparisons = new Map((fullState && fullState.comparisons || []).map((item) => [item.id, item]));
    current.comparisons = (incoming.comparisons || []).map((item) => {
      const next = clone(item);
      const local = localComparisons.get(next.id);
      if (local && local.dataUrl) {
        if (!next.dataUrl || !bodyOn) next.dataUrl = local.dataUrl;
      } else if (!bodyOn) {
        delete next.dataUrl;
      }
      return next;
    });
    return current;
  }

  KD.syncCore = {
    META_VERSION,
    COLLECTIONS,
    clone,
    emptyPartial,
    emptyMeta,
    normalizeMeta,
    metaForTransport,
    pickSyncState,
    collectUnits,
    rebuildSyncState,
    stableStringify,
    hashValue,
    deriveInitialTimestamp,
    observeState,
    mergePartial,
    samePartial,
    sameMeta,
    isDemo,
    isPristine,
    applyPartial
  };
})();

;
/* ---- sync.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const META_KEY = 'keke-sync-meta-v1';
  const BACKUP_STATE_PREFIX = 'keke-diary-state-backup-v1:';
  const BACKUP_META_PREFIX = 'keke-sync-meta-backup-v1:';
  const OBSERVE_DELAY = 220;
  const SYNC_DELAY = 900;
  const MAX_ATTEMPTS = 4;

  const core = () => KD.syncCore;
  let meta = null;
  let syncing = false;
  let pending = false;
  let applying = false;
  let initialized = false;
  let observeTimer = null;
  let syncTimer = null;
  let pendingEditAt = 0;
  let needsRefresh = false;
  const listeners = new Set();

  function storageGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseJson(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (_) { return null; }
  }

  function isAuthenticated() {
    return !!(KD.auth && KD.auth.state && KD.auth.state.status === 'authenticated' && KD.auth.state.user);
  }

  function currentUserId() {
    return isAuthenticated() ? String(KD.auth.state.user.id) : null;
  }

  function createLocalMeta(ownerUserId) {
    return {
      version: 1,
      ownerUserId: ownerUserId || null,
      revision: 0,
      initialSyncDone: false,
      lastSyncedAt: null,
      dirty: false,
      lastError: null,
      clientId: (KD.auth && typeof KD.auth.deviceId === 'function' && KD.auth.deviceId()) || '',
      timestamps: {},
      tombstones: {}
    };
  }

  function normalizeLocalMeta(raw) {
    const base = createLocalMeta(raw && raw.ownerUserId ? String(raw.ownerUserId) : null);
    if (!raw || typeof raw !== 'object') return base;
    const normalized = core().normalizeMeta(raw);
    base.revision = Number(raw.revision) || 0;
    base.initialSyncDone = !!raw.initialSyncDone;
    base.lastSyncedAt = typeof raw.lastSyncedAt === 'string' ? raw.lastSyncedAt : null;
    base.dirty = !!raw.dirty;
    base.lastError = typeof raw.lastError === 'string' ? raw.lastError : null;
    base.clientId = typeof raw.clientId === 'string' && raw.clientId ? raw.clientId : base.clientId;
    base.timestamps = normalized.timestamps;
    base.tombstones = normalized.tombstones;
    return base;
  }

  function readMeta() {
    const raw = parseJson(storageGet(META_KEY));
    return raw ? normalizeLocalMeta(raw) : null;
  }

  function writeMeta() {
    if (!meta) return;
    storageSet(META_KEY, JSON.stringify(meta));
  }

  function ensureMeta() {
    if (meta) return meta;
    const stored = readMeta();
    if (stored) {
      meta = stored;
      return meta;
    }
    meta = createLocalMeta(null);
    const observed = core().observeState(KD.store.state, core().emptyMeta(), {
      now: Date.now(),
      initial: true
    });
    meta.timestamps = observed.meta.timestamps;
    meta.tombstones = observed.meta.tombstones;
    meta.dirty = observed.changed;
    writeMeta();
    return meta;
  }

  function statusSnapshot() {
    return {
      available: isAuthenticated(),
      syncing,
      pending,
      ownerUserId: meta ? meta.ownerUserId : null,
      revision: meta ? meta.revision : 0,
      lastSyncedAt: meta ? meta.lastSyncedAt : null,
      dirty: !!(meta && meta.dirty),
      lastError: meta ? meta.lastError : null,
      initialSyncDone: !!(meta && meta.initialSyncDone)
    };
  }

  function emit() {
    const snapshot = statusSnapshot();
    listeners.forEach((listener) => {
      try { listener(snapshot); } catch (_) {}
    });
    try { window.dispatchEvent(new CustomEvent('keke-sync-change', { detail: snapshot })); } catch (_) {}
  }

  function onChange(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function flushObserve() {
    if (!meta) ensureMeta();
    if (applying) return;
    const observed = core().observeState(
      KD.store.state,
      { timestamps: meta.timestamps, tombstones: meta.tombstones },
      { now: pendingEditAt || Date.now(), initial: false }
    );
    pendingEditAt = 0;
    if (!observed.changed) return;
    meta.timestamps = observed.meta.timestamps;
    meta.tombstones = observed.meta.tombstones;
    meta.dirty = true;
    writeMeta();
    emit();
  }

  function onStoreSaved() {
    if (applying) return;
    pendingEditAt = Date.now();
    if (!meta) ensureMeta();
    if (observeTimer) clearTimeout(observeTimer);
    observeTimer = setTimeout(() => {
      observeTimer = null;
      flushObserve();
      if (isAuthenticated()) schedule(SYNC_DELAY);
    }, OBSERVE_DELAY);
  }

  function schedule(delay) {
    if (!isAuthenticated()) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      syncTimer = null;
      syncNow();
    }, Math.max(0, Number(delay) || 0));
  }

  function backupLocalState(ownerId, reason) {
    try {
      const stateKey = `${BACKUP_STATE_PREFIX}${ownerId}`;
      const metaKey = `${BACKUP_META_PREFIX}${ownerId}`;
      storageSet(stateKey, JSON.stringify({
        savedAt: new Date().toISOString(),
        reason,
        state: KD.store.state
      }));
      storageSet(metaKey, JSON.stringify(meta || {}));
    } catch (_) {}
  }

  function describeError(error) {
    if (!error) return '同步失败，请稍后重试';
    if (error.code === 41301) return '同步数据过大，请先清理照片后再试';
    if (error.code === 'NETWORK') return '网络连接不上，数据仍保存在本机';
    return error.message || '同步失败，请稍后重试';
  }

  function refreshApp() {
    if (!KD.app || typeof KD.app.refresh !== 'function' || !KD.app.ui || !KD.app.ui.activeTab) {
      needsRefresh = true;
      return;
    }
    if (KD.ui && typeof KD.ui.isModalOpen === 'function' && KD.ui.isModalOpen()) {
      needsRefresh = true;
      return;
    }
    needsRefresh = false;
    try { KD.app.refresh({ keepScroll: true }); } catch (_) {}
  }

  function applyServerView(view, options = {}) {
    const userId = currentUserId();
    if (!userId) return;
    if (!meta) ensureMeta();
    if (meta.ownerUserId !== userId) return;

    // 网络请求期间用户可能又改了本机数据，先落定这些改动的时间戳再合并。
    flushObserve();
    const current = KD.store.state;
    const currentMeta = { timestamps: meta.timestamps, tombstones: meta.tombstones };
    let merged;
    if (options.direct && (core().isDemo(current) || core().isPristine(current))) {
      merged = {
        partial: view.state || core().emptyPartial(),
        meta: core().metaForTransport(view.meta)
      };
    } else {
      merged = core().mergePartial(core().pickSyncState(current), currentMeta, view.state, view.meta);
    }

    const nextFull = core().applyPartial(current, merged.partial);
    applying = true;
    let saved = true;
    try {
      saved = KD.store.replaceState(nextFull);
    } finally {
      applying = false;
    }

    meta.ownerUserId = userId;
    meta.revision = Number(view.revision) || 0;
    meta.timestamps = merged.meta.timestamps;
    meta.tombstones = merged.meta.tombstones;
    meta.initialSyncDone = true;
    meta.lastSyncedAt = new Date().toISOString();
    meta.lastError = saved ? null : '本机存储空间不足，云端数据未能完整保存';
    const appliedPartial = core().pickSyncState(KD.store.state);
    const differs =
      !view.state ||
      !core().samePartial(appliedPartial, view.state) ||
      !core().sameMeta(merged.meta, view.meta);
    meta.dirty = !!differs;
    writeMeta();
    emit();
    if (differs) schedule(400);
    refreshApp();
  }

  function requestGet() {
    return KD.auth.request('/sync', { method: 'GET', auth: true });
  }

  function requestPut(payload) {
    return KD.auth.request('/sync', { method: 'PUT', body: payload, auth: true });
  }

  async function syncNow() {
    if (!isAuthenticated()) return { ok: false, error: '请先登录' };
    if (syncing) {
      pending = true;
      return { ok: true, alreadySyncing: true };
    }
    ensureMeta();
    const userId = currentUserId();
    if (!userId) return { ok: false, error: '请先登录' };
    if (meta.ownerUserId !== userId) {
      await activate(userId);
      return { ok: true, alreadySyncing: false };
    }

    flushObserve();
    syncing = true;
    emit();
    try {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        if (!isAuthenticated()) throw new Error('登录状态已变化');
        const server = await requestGet();
        if (!isAuthenticated()) throw new Error('登录状态已变化');

        const local = KD.store.state;
        const localMeta = { timestamps: meta.timestamps, tombstones: meta.tombstones };
        const firstClaimReplace =
          !meta.initialSyncDone &&
          !!server.state &&
          (core().isDemo(local) || core().isPristine(local));

        if (firstClaimReplace) {
          backupLocalState(userId, 'first-sync');
          applyServerView(server, { direct: true });
          return { ok: true };
        }

        const merged = core().mergePartial(core().pickSyncState(local), localMeta, server.state, server.meta);
        const needPush =
          !server.state ||
          !core().samePartial(merged.partial, server.state) ||
          !core().sameMeta(merged.meta, server.meta);

        if (!needPush) {
          applyServerView(server);
          return { ok: true };
        }

        try {
          const result = await requestPut({
            baseRevision: Number(server.revision) || 0,
            state: merged.partial,
            meta: merged.meta
          });
          applyServerView(result);
          return { ok: true };
        } catch (error) {
          if (error && error.code === 40901) continue; // 其他设备先写入，重新拉取后合并重试
          throw error;
        }
      }
      throw new Error('同步冲突次数过多，请稍后重试');
    } catch (error) {
      if (!isAuthenticated()) return { ok: false, error: '登录状态已变化' };
      const message = describeError(error);
      meta.lastError = message;
      meta.dirty = true;
      writeMeta();
      emit();
      return { ok: false, error: message };
    } finally {
      syncing = false;
      emit();
      if (pending) {
        pending = false;
        schedule(300);
      }
    }
  }

  async function switchOwner(userId) {
    backupLocalState(meta && meta.ownerUserId ? meta.ownerUserId : 'anonymous', 'owner-switch');
    applying = true;
    try {
      KD.store.resetFresh();
    } finally {
      applying = false;
    }
    const nextMeta = createLocalMeta(userId);
    const observed = core().observeState(KD.store.state, core().emptyMeta(), {
      now: Date.now(),
      initial: true
    });
    nextMeta.timestamps = observed.meta.timestamps;
    nextMeta.tombstones = observed.meta.tombstones;
    nextMeta.dirty = observed.changed;
    meta = nextMeta;
    writeMeta();
    emit();
    refreshApp();
    await syncNow();
  }

  async function activate(userId) {
    if (!userId) return;
    ensureMeta();
    if (meta.ownerUserId && meta.ownerUserId !== userId) {
      await switchOwner(userId);
      return;
    }
    if (!meta.ownerUserId) {
      meta.ownerUserId = String(userId);
      meta.initialSyncDone = false;
      meta.revision = 0;
      meta.lastSyncedAt = null;
      meta.lastError = null;
      writeMeta();
    }
    flushObserve();
    await syncNow();
  }

  function deactivate() {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    emit();
  }

  function onAuthChange(detail) {
    const state = detail || {};
    if (state.status === 'authenticated' && state.user && state.user.id) {
      activate(String(state.user.id)).catch(() => {});
    } else {
      deactivate();
    }
  }

  function onModalClosed() {
    if (!needsRefresh) return;
    needsRefresh = false;
    refreshApp();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    ensureMeta();
    window.addEventListener('keke-store-saved', onStoreSaved);
    window.addEventListener('keke-auth-change', (event) => onAuthChange(event.detail));
    window.addEventListener('keke-modal-closed', onModalClosed);
    window.addEventListener('keke-app-ready', onModalClosed);
    window.addEventListener('online', () => {
      if (isAuthenticated()) schedule(400);
    });
    flushObserve();
    emit();
    if (isAuthenticated()) activate(currentUserId()).catch(() => {});
  }

  KD.sync = {
    init,
    activate,
    deactivate,
    syncNow,
    status: statusSnapshot,
    onChange
  };
})();

;
/* ---- account.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const ui = () => KD.ui;
  const esc = (v) => KD.domain.escapeHTML(v);
  const PHONE_RE = /^1[3-9]\d{9}$/;

  function auth() {
    return KD.auth;
  }

  function state() {
    return (auth() && auth().state) || { status: 'anonymous', user: null };
  }

  function userOf() {
    return state().user;
  }

  function initials(user) {
    const name = String((user && user.nickname) || '壳').trim();
    return name ? name.slice(0, 1) : '壳';
  }

  function avatarMarkup(user, className) {
    if (user && user.avatarUrl) {
      return `<span class="${className}"><img src="${esc(user.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`;
    }
    return `<span class="${className}">${esc(initials(user))}</span>`;
  }

  function shortDate(value) {
    const text = String(value || '');
    return text ? text.slice(0, 10) : '—';
  }

  function formatSyncTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '刚刚';
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function syncInfo() {
    const authState = KD.auth && KD.auth.state ? KD.auth.state : { status: 'anonymous' };
    if (!KD.sync) return { text: '同步模块未加载', canSync: false, busy: false };
    const s = KD.sync.status();
    if (authState.status === 'offline') return { text: '当前离线，联网后会自动重试同步', canSync: false, busy: false };
    if (!s.available) return { text: '登录后可按账号同步日记与计划', canSync: false, busy: false };
    if (s.syncing) return { text: '正在与云端合并数据…', canSync: true, busy: true };
    if (s.lastError) return { text: `同步失败：${s.lastError}`, canSync: true, busy: false, error: true };
    if (s.dirty) return { text: '有本机改动等待同步', canSync: true, busy: false };
    if (s.lastSyncedAt) return { text: `已同步 · ${formatSyncTime(s.lastSyncedAt)}`, canSync: true, busy: false };
    return { text: '尚未完成首次同步', canSync: true, busy: false };
  }

  function syncRowHtml() {
    const info = syncInfo();
    return `<div class="setting-row"><div><strong>数据同步</strong><p>${esc(info.text)}</p></div>${info.canSync ? `<button type="button" class="btn btn-soft btn-small" data-auth-action="sync-now" ${info.busy ? 'disabled' : ''}>${info.busy ? '同步中…' : '立即同步'}</button>` : ''}</div>`;
  }

  function chipInner() {
    const s = state();
    if (s.status === 'authenticated' && s.user) {
      return `${avatarMarkup(s.user, 'account-chip__avatar')}<span class="account-chip__name">${esc(ui().clampText(s.user.nickname || '已登录', 7))}</span>`;
    }
    if (s.status === 'loading') {
      return `${ui().icon('user')}<span class="account-chip__name">…</span>`;
    }
    if (s.status === 'offline') {
      return `${ui().icon('user')}<span class="account-chip__name">离线</span>`;
    }
    return `${ui().icon('user')}<span class="account-chip__name">登录</span>`;
  }

  function refreshChips() {
    const s = state();
    document.querySelectorAll('[data-account-chip]').forEach((el) => {
      el.innerHTML = chipInner();
      el.classList.toggle('is-authed', s.status === 'authenticated');
      el.classList.toggle('is-offline', s.status === 'offline');
      el.setAttribute('aria-label', s.status === 'authenticated' && s.user ? `账号：${s.user.nickname || '壳壳用户'}` : '账号与登录');
    });
  }

  function profileBlock(user) {
    return `<div class="account-profile">
      ${avatarMarkup(user, 'account-avatar')}
      <div><strong>${esc(user.nickname || '壳壳用户')}</strong><p>${esc(user.phoneMasked || '')}</p></div>
      <span class="pill pill-teal">已登录</span>
    </div>
    <div class="account-meta">
      <span>账号 ID</span><code>${esc(user.id || '')}</code>
      <span>注册时间</span><span>${esc(shortDate(user.createdAt))}</span>
    </div>`;
  }

  function accountContent() {
    const s = state();
    const user = userOf();
    if (s.status === 'loading' || (s.status === 'authenticated' && !user)) {
      return `<div class="account-sheet">
        <div class="account-empty"><div class="account-empty__icon">${ui().icon('user')}</div><h3>正在恢复登录状态</h3><p>壳壳正在确认你的登录状态，请稍等片刻。</p></div>
      </div>`;
    }
    if (s.status === 'anonymous' || !user) {
      return `<div class="account-sheet">
        <div class="account-empty">
          <div class="account-empty__icon">${ui().icon('user')}</div>
          <h3>登录后，壳壳能认出你</h3>
          <p>使用手机号和短信验证码登录或注册。登录后可按账号合并同步日记与计划；未登录时数据只保存在本机。</p>
        </div>
        <div class="account-actions">
          <button type="button" class="btn btn-primary" data-auth-action="login">手机号登录 / 注册</button>
          <button type="button" class="btn btn-ghost" data-auth-action="close">暂不登录</button>
        </div>
        ${syncRowHtml()}
        <p class="auth-note">验证码 5 分钟内有效；登录状态保存在本机浏览器中。</p>
      </div>`;
    }
    const offline = s.status === 'offline';
    return `<div class="account-sheet">
      ${profileBlock(user)}
      ${syncRowHtml()}
      ${offline ? `<div class="helper-banner warm">${ui().icon('lock')}<span>当前离线，无法连接账号服务。登录状态已保留，联网后会自动重试。</span></div>` : ''}
      <div class="helper-banner warm">${ui().icon('heart')}<span>日记与计划会按账号在本机与云端之间合并同步；体型照片受「体型照片云同步」开关控制，关闭时照片只留在本机。</span></div>
      <div class="account-actions">
        <button type="button" class="btn btn-soft btn-small" data-auth-action="edit-profile">编辑资料</button>
        ${offline ? `<button type="button" class="btn btn-soft btn-small" data-auth-action="retry">重试连接</button>` : ''}
        <button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button>
        <button type="button" class="btn btn-danger-soft btn-small" data-auth-action="logout-all">退出所有设备</button>
      </div>
    </div>`;
  }

  function settingsSectionContent() {
    const s = state();
    const user = userOf();
    if (s.status === 'loading' || (s.status === 'authenticated' && !user)) {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row"><div><strong>正在恢复登录状态</strong><p>稍等片刻，壳壳正在确认你的账号。</p></div><span class="pill pill-outline">连接中</span></div>`;
    }
    if (s.status === 'authenticated' && user) {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row static"><div><strong>${esc(user.nickname || '壳壳用户')}</strong><p>${esc(user.phoneMasked || '')} · 注册于 ${esc(shortDate(user.createdAt))}</p></div><span class="pill pill-teal">已登录</span></div>
        ${syncRowHtml()}
        <div class="setting-row"><div><strong>账号资料</strong><p>昵称与头像可随时修改；手机号只以脱敏形式展示。</p></div><button type="button" class="btn btn-soft btn-small" data-auth-action="edit-profile">编辑</button></div>
        <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button><button type="button" class="btn btn-danger-soft btn-small" data-auth-action="logout-all">退出所有设备</button></div>
        <p class="auth-note">已登录时日记与计划会在多端合并同步；未登录时只保存在本机。</p>`;
    }
    if (s.status === 'offline') {
      return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
        <div class="setting-row static"><div><strong>${esc((user && user.nickname) || '离线')}</strong><p>当前离线，登录状态已保留；联网后会自动重试。</p></div><span class="pill pill-yellow">离线</span></div>
        ${syncRowHtml()}
        <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-auth-action="retry">重试连接</button><button type="button" class="btn btn-soft btn-small" data-auth-action="logout">退出登录</button></div>`;
    }
    return `<div class="settings-section-title">${ui().icon('user')}账号与登录</div>
      <div class="setting-row"><div><strong>尚未登录</strong><p>登录后可用同一账号在手机、PC 与 PWA 间同步日记与计划；未登录时数据只保存在本机。</p></div><span class="pill pill-outline">游客</span></div>
      ${syncRowHtml()}
      <div class="settings-data-actions"><button type="button" class="btn btn-primary btn-small" data-auth-action="login" data-return-to="settings">手机号登录 / 注册</button></div>`;
  }

  function paintAccountSections() {
    document.querySelectorAll('[data-account-section]').forEach((el) => {
      el.innerHTML = settingsSectionContent();
    });
  }

  function paintAccountModal() {
    document.querySelectorAll('[data-account-modal]').forEach((el) => {
      el.innerHTML = accountContent();
    });
  }

  function refreshUi() {
    refreshChips();
    paintAccountSections();
    paintAccountModal();
  }

  function openAccount() {
    ui().openModal({
      title: '账号',
      eyebrow: '登录 · 多端识别',
      className: 'modal-sheet modal-account',
      content: '<div data-account-modal></div>',
      onMount: () => paintAccountModal()
    });
  }

  function showFormError(form, message) {
    const el = form.querySelector('[data-auth-error]');
    if (el) el.textContent = message || '';
  }

  function errorMessage(error) {
    if (!error) return '操作没有成功，请稍后再试';
    if (error.code === 40007) return '需要完成安全验证，但当前还没有接入验证码组件，请稍后再试';
    if (error.code === 'NETWORK') return '网络连接不上，请确认后端服务已启动';
    return error.message || '操作没有成功，请稍后再试';
  }

  function openLogin(opts = {}) {
    const returnTo = opts.returnTo === 'settings' ? 'settings' : 'account';
    let timer = null;
    let remaining = 0;
    let sending = false;
    let submitting = false;

    const content = `<form class="auth-form" data-login-form novalidate>
      <div class="auth-field">
        <label for="login-phone">手机号</label>
        <input id="login-phone" class="input" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="11" placeholder="请输入 11 位手机号">
      </div>
      <div class="auth-field">
        <label for="login-code">验证码</label>
        <div class="auth-code-row">
          <input id="login-code" class="input" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位验证码">
          <button type="button" class="btn btn-soft btn-small auth-send-btn" data-send-code>获取验证码</button>
        </div>
        <p class="auth-hint" data-code-hint>验证码 5 分钟内有效，请勿转发给他人。</p>
      </div>
      <p class="auth-error" data-auth-error role="alert"></p>
      <button type="submit" class="btn btn-primary auth-submit" data-login-submit>登录 / 注册</button>
      <button type="button" class="btn btn-ghost btn-small" data-auth-action="close">暂不登录，继续使用本机记录</button>
      <p class="auth-note">未注册的手机号会自动注册；登录后日记与计划会按账号同步，体型照片受同步开关控制。</p>
    </form>`;

    ui().openModal({
      title: '手机号登录 / 注册',
      eyebrow: '验证码登录 · 自动注册',
      className: 'modal-sheet modal-login',
      content,
      onClose: () => {
        if (timer) clearInterval(timer);
        timer = null;
      },
      onMount: (panel) => {
        const form = panel.querySelector('[data-login-form]');
        const phoneInput = form.querySelector('[name="phone"]');
        const codeInput = form.querySelector('[name="code"]');
        const sendBtn = form.querySelector('[data-send-code]');
        const submitBtn = form.querySelector('[data-login-submit]');
        const hint = form.querySelector('[data-code-hint]');

        const updateButtons = () => {
          sendBtn.disabled = sending || remaining > 0;
          sendBtn.textContent = remaining > 0 ? `${remaining}s 后重发` : '获取验证码';
          submitBtn.disabled = submitting;
        };

        const startCountdown = (seconds) => {
          remaining = Math.max(1, Number(seconds) || 60);
          updateButtons();
          if (timer) clearInterval(timer);
          timer = setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
              remaining = 0;
              clearInterval(timer);
              timer = null;
            }
            updateButtons();
          }, 1000);
        };

        form.addEventListener('input', () => {
          showFormError(form, '');
        });

        sendBtn.addEventListener('click', async () => {
          const phone = phoneInput.value.trim();
          showFormError(form, '');
          if (!PHONE_RE.test(phone)) {
            showFormError(form, '请输入正确的 11 位手机号');
            phoneInput.focus();
            return;
          }
          if (sending || remaining > 0) return;
          sending = true;
          updateButtons();
          try {
            const data = await auth().sendCode(phone);
            startCountdown(60);
            if (data && data.devCode) {
              codeInput.value = data.devCode;
              hint.textContent = `本地演示模式：验证码 ${data.devCode} 已填入，5 分钟内有效。`;
            } else {
              hint.textContent = `验证码已发送至 ${data.maskedPhone || phone}，5 分钟内有效。`;
            }
          } catch (error) {
            if (error && error.code === 40004) startCountdown(60);
            showFormError(form, errorMessage(error));
          } finally {
            sending = false;
            updateButtons();
          }
        });

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          const phone = phoneInput.value.trim();
          const code = codeInput.value.trim();
          showFormError(form, '');
          if (!PHONE_RE.test(phone)) {
            showFormError(form, '请输入正确的 11 位手机号');
            phoneInput.focus();
            return;
          }
          if (!/^\d{6}$/.test(code)) {
            showFormError(form, '请输入 6 位验证码');
            codeInput.focus();
            return;
          }
          if (submitting) return;
          submitting = true;
          updateButtons();
          try {
            const data = await auth().login(phone, code);
            ui().closeModal(true);
            ui().toast(data && data.isNewUser ? '注册成功，欢迎加入壳壳日记' : '登录成功，欢迎回来', { duration: 3600 });
            if (returnTo === 'settings') KD.app.openSettings();
            else openAccount();
          } catch (error) {
            showFormError(form, errorMessage(error));
          } finally {
            submitting = false;
            updateButtons();
          }
        });

        updateButtons();
        requestAnimationFrame(() => phoneInput.focus());
      }
    });
  }

  function openEditProfile() {
    const user = state().user;
    if (state().status !== 'authenticated' || !user) {
      ui().toast('请先登录后再编辑资料');
      return;
    }
    const wasSettings = !!document.querySelector('.modal-settings');
    const returnTo = wasSettings ? 'settings' : 'account';

    const content = `<form class="auth-form" data-profile-form novalidate>
      <div class="auth-field">
        <label for="profile-nickname">昵称</label>
        <input id="profile-nickname" class="input" name="nickname" type="text" maxlength="32" value="${esc(user.nickname || '')}" placeholder="1 到 32 个字符">
      </div>
      <div class="auth-field">
        <label for="profile-avatar">头像地址（可选）</label>
        <input id="profile-avatar" class="input" name="avatarUrl" type="url" maxlength="512" value="${esc(user.avatarUrl || '')}" placeholder="https://...">
        <p class="auth-hint">填写 http(s) 图片链接；留空则使用默认头像。</p>
      </div>
      <p class="auth-error" data-auth-error role="alert"></p>
      <div class="account-actions">
        <button type="button" class="btn btn-ghost btn-small" data-auth-action="close">取消</button>
        <button type="submit" class="btn btn-primary btn-small" data-profile-submit>保存</button>
      </div>
    </form>`;

    ui().openModal({
      title: '编辑资料',
      eyebrow: '账号资料',
      className: 'modal-sheet modal-account',
      content,
      onMount: (panel) => {
        const form = panel.querySelector('[data-profile-form]');
        const nicknameInput = form.querySelector('[name="nickname"]');
        const avatarInput = form.querySelector('[name="avatarUrl"]');
        const submitBtn = form.querySelector('[data-profile-submit]');
        let saving = false;

        form.addEventListener('input', () => showFormError(form, ''));
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (saving) return;
          const nickname = nicknameInput.value.trim();
          const avatarUrl = avatarInput.value.trim();
          showFormError(form, '');
          if (!nickname || nickname.length > 32) {
            showFormError(form, '昵称长度需在 1 到 32 个字符之间');
            nicknameInput.focus();
            return;
          }
          if (avatarUrl && !/^https?:\/\/\S+$/i.test(avatarUrl)) {
            showFormError(form, '头像地址需以 http:// 或 https:// 开头');
            avatarInput.focus();
            return;
          }
          saving = true;
          submitBtn.disabled = true;
          try {
            await auth().updateProfile({ nickname, avatarUrl: avatarUrl || null });
            ui().closeModal(true);
            ui().toast('资料已保存');
            if (returnTo === 'settings') KD.app.openSettings();
            else openAccount();
          } catch (error) {
            showFormError(form, errorMessage(error));
          } finally {
            saving = false;
            submitBtn.disabled = false;
          }
        });
        requestAnimationFrame(() => nicknameInput.focus());
      }
    });
  }

  async function confirmLogout(allDevices) {
    const wasSettings = !!document.querySelector('.modal-settings');
    const wasAccount = !!document.querySelector('[data-account-modal]');
    const returnTo = wasSettings ? 'settings' : (wasAccount ? 'account' : null);
    const ok = await ui().confirm({
      title: allDevices ? '退出所有设备' : '退出登录',
      message: allDevices ? '所有设备上的账号登录都会失效，需要重新获取验证码登录。' : '退出后需要重新登录才能使用账号相关能力。',
      detail: '日记、照片、计划与体重记录不会被删除，仍保存在本机。',
      confirmText: allDevices ? '退出所有设备' : '退出登录',
      cancelText: '先不退',
      danger: true
    });
    if (!ok) {
      if (returnTo === 'settings') KD.app.openSettings();
      else if (returnTo === 'account') openAccount();
      return;
    }
    const result = await auth().logout(allDevices);
    ui().toast(
      result.remote
        ? (allDevices ? '已退出所有设备' : '已退出登录')
        : '已清除本机登录态；网络异常时服务端会话可能仍有效',
      { duration: 4200 }
    );
    if (returnTo === 'settings') KD.app.openSettings();
    else if (returnTo === 'account') openAccount();
  }

  function onClick(event) {
    const target = event.target && event.target.closest ? event.target.closest('[data-auth-action]') : null;
    if (!target) return;
    const action = target.dataset.authAction;
    if (action === 'open-account') {
      event.preventDefault();
      openAccount();
    } else if (action === 'login') {
      event.preventDefault();
      openLogin({ returnTo: target.dataset.returnTo || 'account' });
    } else if (action === 'edit-profile') {
      event.preventDefault();
      openEditProfile();
    } else if (action === 'logout') {
      event.preventDefault();
      confirmLogout(false);
    } else if (action === 'logout-all') {
      event.preventDefault();
      confirmLogout(true);
    } else if (action === 'retry') {
      event.preventDefault();
      ui().toast('正在重新连接账号服务…');
      auth().retry();
    } else if (action === 'sync-now') {
      event.preventDefault();
      if (!KD.sync) return;
      target.disabled = true;
      ui().toast('正在同步日记数据…');
      KD.sync.syncNow().then((result) => {
        if (!result) return;
        if (result.ok) {
          if (!result.alreadySyncing) ui().toast('同步完成');
        } else if (result.error) {
          ui().toast(result.error, { duration: 4200, tone: 'warm' });
        }
      });
    } else if (action === 'close') {
      event.preventDefault();
      ui().closeModal(true);
    }
  }

  function init() {
    document.addEventListener('click', onClick);
    window.addEventListener('keke-auth-change', refreshUi);
    window.addEventListener('keke-sync-change', refreshUi);
    refreshUi();
  }

  KD.account = {
    init,
    chipInner,
    settingsSectionContent,
    openAccount,
    openLogin,
    openEditProfile,
    refreshUi
  };
})();

;
/* ---- meal.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const esc = (v) => KD.domain.escapeHTML(v);
  const mealOrder = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 };

  const AI_TEMPLATES = [
    { key: 'rice_bowl', match: /(饭|盖饭|便当|盒饭|炒饭|bowl|rice)/i, items: [['rice', 160, 0.92], ['chicken_breast', 100, 0.84], ['broccoli', 100, 0.82]], oil: 8, emoji: '🍱' },
    { key: 'home_meal', match: /(家常|中餐|番茄|炒蛋|晚饭|午餐|dinner|lunch)/i, items: [['rice', 150, 0.91], ['tomato_egg', 170, 0.56], ['stir_fry_greens', 100, 0.83]], oil: 10, emoji: '🍳' },
    { key: 'light_bowl', match: /(沙拉|轻食|蔬菜|salad|healthy)/i, items: [['lettuce', 90, 0.9], ['cucumber', 100, 0.88], ['corn', 100, 0.83], ['chicken_breast', 110, 0.8]], oil: 3, emoji: '🥗' },
    { key: 'breakfast', match: /(早餐|面包|鸡蛋|牛奶|breakfast|toast)/i, items: [['whole_bread', 70, 0.9], ['egg', 50, 0.88], ['milk', 200, 0.86]], oil: 0, emoji: '🍳' },
    { key: 'milk_tea', match: /(奶茶|饮品|饮料|茶|milk.?tea|drink)/i, items: [['milk_tea', 450, 0.76]], oil: 0, emoji: '🧋' },
    { key: 'wrap', match: /(面|卷|三明治|面点|noodle|wrap|sandwich)/i, items: [['mantou', 100, 0.76], ['lean_beef', 100, 0.82], ['bokchoy', 150, 0.79]], oil: 8, emoji: '🥙' },
    { key: 'fruit_yogurt', match: /(水果|酸奶|燕麦|fruit|yogurt)/i, items: [['yogurt', 150, 0.88], ['apple', 150, 0.85], ['almonds', 10, 0.8]], oil: 0, emoji: '🥣' }
  ];

  function normalizeDraft(draft) {
    draft.items = draft.items || []; draft.oil = Number(draft.oil) || 0; draft.photo = draft.photo || null;
    draft.coverEmoji = draft.coverEmoji || '🍽️'; draft.coverColor = draft.coverColor || '#f2c8b5';
    draft.planned = !!draft.planned; draft.reminder = !!draft.reminder; draft.rotation = draft.rotation == null ? -2 : draft.rotation;
    return draft;
  }
  function recordFromDraft(draft) {
    return { date: draft.date, meal: draft.meal, status: draft.planned ? 'planned' : 'actual', items: draft.items, oil: Number(draft.oil) || 0, photo: draft.photo, coverEmoji: draft.coverEmoji, coverColor: draft.coverColor, sticker: { rotation: draft.rotation || -2 } };
  }
  function draftNutrition(draft) { return dom().calcRecord(recordFromDraft(draft)); }
  function isFutureDate(date) { return date > dom().dateKey(); }
  function derivePlanned(date, requested) { return date > dom().dateKey() || (date === dom().dateKey() && !!requested); }

  function recognizeByTemplate(draft, fileName = '', attempt = 0) {
    const lower = String(fileName || '');
    let tmpl = AI_TEMPLATES.find((t) => t.match.test(lower));
    if (!tmpl) tmpl = AI_TEMPLATES[(attempt + lower.length + (draft.photo ? draft.photo.length : 0)) % AI_TEMPLATES.length];
    if (attempt > 0 && tmpl.key !== 'milk_tea') {
      const idx = AI_TEMPLATES.findIndex((t) => t.key === tmpl.key);
      tmpl = AI_TEMPLATES[(idx + attempt) % (AI_TEMPLATES.length - 1)];
    }
    const items = tmpl.items.map(([foodId, grams, confidence]) => {
      const f = dom().getFood(foodId);
      return { foodId, name: f.name, grams, estimated: true, spread: 0.12, confidence, emoji: f.emoji };
    });
    draft.items = items; draft.oil = Number(tmpl.oil) || 0; draft.coverEmoji = tmpl.emoji; draft.coverColor = (dom().getFood(items[0].foodId).color || '#f2c8b5');
    draft.aiDone = true; draft.aiFailed = false; draft.aiTemplate = tmpl.key; draft.lowConfidence = items.some((it) => it.confidence < 0.6);
    return draft;
  }

  function rangeOrExact(n, low, high, unit = '', easy = false, prefix = '') {
    if (easy) return '';
    const lo = Math.round(Number(low) || 0), hi = Math.round(Number(high) || 0);
    if (hi > lo) return `${prefix}约 ${lo}${unit} 至 ${hi}${unit}`;
    return `${prefix}${lo}${unit}`;
  }

  function renderDraftSummary(draft, n, domType) {
    const easy = !!store().state.settings.easyMode;
    if (easy) return `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>数值先收起来，贴纸和记录都还在。这一餐仍会按后台规则记录与计算。</p></div>`;
    const range = n.hasEstimate;
    return `<div class="draft-summary-grid">
      <div class="draft-summary-main"><span>本餐合计</span><strong>${range ? `约 ${n.low} 至 ${n.high}` : Math.round(n.kcal)} <small>kcal</small></strong>${range ? '<em>含 AI 估算</em>' : ''}</div>
      <div class="draft-summary-macros">
        <span>蛋白质 ${range ? `${Math.round(n.pLow)}–${Math.round(n.pHigh)}` : n.p}g</span>
        <span>碳水 ${range ? `${Math.round(n.cLow)}–${Math.round(n.cHigh)}` : n.c}g</span>
        <span>脂肪 ${range ? `${Math.round(n.fLow)}–${Math.round(n.fHigh)}` : n.f}g</span>
      </div>
      <div class="draft-dominant"><i style="background:${domType.color}"></i>${esc(domType.label)} · 贴纸会随营养构成换边缘颜色</div>
    </div>`;
  }

  function candidatesFor(item) {
    const ids = ['tomato_egg', 'stir_fry_greens', 'mapo_tofu', 'chicken_breast', 'tofu'];
    return ids.filter((id) => id !== item.foodId).slice(0, 3).map((id) => dom().getFood(id)).filter(Boolean);
  }

  function renderDraftItem(item, idx, easy) {
    const n = dom().itemNutrition(item); const spread = item.estimated ? (Number(item.spread) || 0.12) : 0; const food = item.foodId ? dom().getFood(item.foodId) : null;
    const low = item.estimated ? `${Math.round(n.kcal * (1 - spread))}–${Math.round(n.kcal * (1 + spread))}` : `${Math.round(n.kcal)}`;
    const macro = (v) => item.estimated ? `${Math.max(0, Math.round(v * (1 - spread) * 10) / 10)}–${Math.round(v * (1 + spread) * 10) / 10}g` : `${Math.round(v * 10) / 10}g`;
    const lowConf = item.estimated && Number(item.confidence) < 0.6;
    return `<div class="draft-item ${lowConf ? 'is-low-confidence' : ''}" data-draft-item="${idx}">
      <div class="draft-item-top">
        <span class="draft-item-emoji">${esc(item.emoji || (food && food.emoji) || '🍽️')}</span>
        <div class="draft-item-name"><strong>${esc(item.name)}</strong><span>${item.estimated ? '<em class="ai-tag">AI 估算</em>只作参考' : '<em class="db-tag">食物库</em>按数据库值计算'}</span></div>
        <button class="icon-btn small plain" type="button" data-remove-item="${idx}" aria-label="移除${esc(item.name)}">${ui().icon('close')}</button>
      </div>
      ${lowConf ? `<div class="confidence-note"><span>置信度 ${Math.round(Number(item.confidence) * 100)}%，帮我确认一下</span><div class="chip-row">${candidatesFor(item).map((f) => `<button type="button" class="chip tiny-chip" data-candidate="${esc(f.id)}" data-item-index="${idx}">${esc(f.emoji)} ${esc(f.name)}</button>`).join('')}</div></div>` : ''}
      <div class="draft-item-controls">
        <label class="grams-field"><span>克数</span><input class="input" type="number" inputmode="numeric" min="1" max="2000" step="5" value="${Math.round(Number(item.grams) || 0)}" data-item-grams="${idx}" aria-label="${esc(item.name)}克数"><em>g</em></label>
        <div class="draft-item-nutrition">${easy ? '<span class="muted">数值已收起</span>' : `<strong>${low} kcal</strong><span>蛋 ${macro(n.p)} · 碳 ${macro(n.c)} · 脂 ${macro(n.f)}</span>`}</div>
      </div>
    </div>`;
  }

  function renderPicker(draft, panelData) {
    const easy = !!store().state.settings.easyMode;
    const picker = draft.picker; const query = String(picker.q || '').trim().toLowerCase();
    const categories = ['全部', '主食', '肉蛋奶', '豆制品', '蔬菜', '水果', '家常菜', '便利店', '饮品', '奶茶', '零食'];
    const form = (store().state.plan && store().state.plan.form) || {};
    const foods = D.foods.filter((f) => {
      if (picker.category && picker.category !== '全部' && f.category !== picker.category) return false;
      if (!query) return true;
      return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(query);
    }).slice(0, 32);
    return `<div class="food-picker">
      <div class="picker-head"><button type="button" class="link-btn" data-picker-back>${ui().icon('chevronLeft')}返回</button><span>${picker.index != null ? '替换这一项' : '手动选食物'}</span></div>
      ${picker.failed ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>这次没认出来，先手动选一选。照片和贴纸都会保留，不影响保存。</span></div>` : ''}
      <div class="search-box">${ui().icon('search')}<input type="search" id="picker-search" placeholder="搜番茄、米饭、鸡胸肉…" value="${esc(picker.q || '')}" autocomplete="off" aria-label="搜索食物"></div>
      <div class="picker-cats chip-row" id="picker-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${c === picker.category ? 'is-selected' : ''}" data-picker-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="picker-results" id="picker-results">${renderPickerResults(foods, easy, form)}</div>
    </div>`;
  }

  function renderPickerResults(foods, easy, form) {
    if (!foods.length) return `<div class="state-empty small-empty">${ui().icon('search')}<p>没有找到，换个常见叫法试试。</p></div>`;
    return foods.map((f) => {
      const allergenWarn = !dom().allergenAllowed(f, form || {});
      return `<button type="button" class="food-result" data-pick-food="${esc(f.id)}">
        <span class="food-result-emoji">${esc(f.emoji)}</span>
        <span class="food-result-main"><strong>${esc(f.name)}</strong><small>${esc(f.category)} · ${esc(f.servings && f.servings[0] || '100g')}${allergenWarn ? ' · 含过敏原' : ''}</small></span>
        <span class="food-result-kcal">${easy ? '<small>已收起</small>' : `<strong>${Math.round(f.kcal)}</strong><small>kcal/100g</small>`}</span>
      </button>`;
    }).join('');
  }

  function renderAddMealBody(draft) {
    normalizeDraft(draft);
    const easy = !!store().state.settings.easyMode;
    const today = dom().dateKey(); const maxDate = dom().addDays(today, 7); const n = draftNutrition(draft); const domType = dom().dominantType(n);
    if (draft.picker) return renderPicker(draft);

    const photoBox = draft.photo
      ? `<div class="photo-selected"><img src="${esc(draft.photo)}" alt="本餐照片预览"><div><strong>照片已经裁成方形贴纸</strong><p>图片保存在本机；登录账号后会随日记同步，不会公开发布或自动分享。</p></div><button type="button" class="btn btn-soft btn-small" data-replace-photo>换一张</button></div>`
      : `<div class="photo-empty">
          <div class="photo-empty-art">${ui().icon('camera')}<span>把这一餐拍下来</span><small>不选照片也可以，会使用手绘食物图标作为贴纸</small></div>
          <div class="photo-actions"><label class="btn btn-primary btn-small photo-label">${ui().icon('camera')}拍照<input type="file" accept="image/*" capture="environment" data-photo-input hidden></label><label class="btn btn-soft btn-small photo-label">从相册选<input type="file" accept="image/*" data-photo-input hidden></label></div>
        </div>`;

    const aiBox = draft.recognizing
      ? `<div class="ai-loading"><span class="skeleton-line"></span><span class="skeleton-line short"></span><p>壳壳正在看看这份餐，照片贴纸已经准备好啦…</p></div>`
      : draft.aiFailed ? `<div class="helper-banner warm">${ui().icon('search')}<div><strong>这次没认出来，先手动选一选</strong><p>没有网络或识别超时都不会影响记录，点下面直接打开食物搜索。</p></div></div><button type="button" class="btn btn-outline btn-small btn-block" data-open-picker>手动选一选</button>`
      : draft.aiDone ? `<div class="ai-status"><span class="pill pill-teal">AI 估算 · 只作参考</span><p>识别结果不会自动保存，确认后才会贴到日历。</p><div><button type="button" class="link-btn" data-re-recognize>重新识别</button><button type="button" class="link-btn" data-open-picker>手动添加</button></div></div>` : '';

    const itemsHtml = draft.items.length
      ? `<div class="draft-items">${draft.items.map((it, idx) => renderDraftItem(it, idx, easy)).join('')}</div>`
      : (!draft.recognizing ? `<button type="button" class="manual-empty-btn" data-open-picker>${ui().icon('search')}<span><strong>手动搜索食物</strong><small>选数据库里的食物和克数，按明确数值计算</small></span>${ui().icon('chevronRight')}</button>` : '');

    const oilNeeded = dom().needsOil(draft.items);
    const oilBox = oilNeeded ? `<section class="draft-section oil-section">
      <div class="draft-section-head"><div><h3>本餐用油</h3><p>1 瓷勺约 10g，调整会替换菜品基准用油</p></div><strong><span id="oil-value">${Math.round(draft.oil)}</span><small>g</small></strong></div>
      <input id="oil-slider" type="range" min="0" max="30" step="1" value="${Math.round(draft.oil)}" aria-label="本餐用油量">
      <div class="oil-ticks">${[['不加油', 0], ['少油', 5], ['常规', 10], ['外食', 20]].map(([label, val]) => `<button type="button" class="oil-tick ${Number(draft.oil) === val ? 'is-active' : ''}" data-oil-quick="${val}"><strong>${label}</strong><small>${val}g</small></button>`).join('')}</div>
      <p class="oil-extra" id="oil-extra">${easy ? '只显示克数与油量刻度，营养数值已收起。' : `每增加 1g 油，脂肪 +1g、热量 +9 kcal；本餐用油约贡献 ${Math.round(Number(draft.oil) * 9)} kcal。`}</p>
    </section>` : '';

    const dateMax = maxDate; const mealButtons = Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-draft-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('');
    const plannedForced = isFutureDate(draft.date);
    const statusHtml = draft.editing ? '' : (plannedForced ? `<div class="helper-banner warm">${ui().icon('clock')}<span>未来日期会保存为预记：虚线贴纸 + 小时钟，不计入已摄入，到日期后可以确认已吃。</span></div>` : `<div class="segmented wide draft-status-seg"><button type="button" class="${!draft.planned ? 'is-active' : ''}" data-draft-status="actual">已经吃了</button><button type="button" class="${draft.planned ? 'is-active' : ''}" data-draft-status="planned">先预记</button></div>`);
    const reminderHtml = derivePlanned(draft.date, draft.planned) ? `<label class="check-row"><input type="checkbox" data-draft-reminder ${draft.reminder ? 'checked' : ''}><span><strong>到点提醒我</strong><small>默认关闭，只在该餐次时间提醒一次，不会重复催促</small></span></label>` : '';

    return `<div class="add-meal-body">
      <section class="draft-hero card-warm">
        <div class="draft-sticker-slot">${draft.items.length || draft.photo ? ui().stickerArt(recordFromDraft(draft), { attrs: 'data-draft-sticker' }) : `<div class="sticker-placeholder">${ui().icon('camera')}<span>贴纸预览</span></div>`}</div>
        <div class="draft-hero-copy"><span class="eyebrow">${draft.editing ? '修改贴纸' : '手账新贴纸'}</span><h3>${esc(dom().formatDate(draft.date, 'short'))} · ${esc(D.mealMeta[draft.meal].label)}</h3><p>${derivePlanned(draft.date, draft.planned) ? '待确认预记 · 不计入已摄入' : '实际已吃 · 保存后计入当日'}</p><div class="draft-hero-badges"><span class="pill ${easy ? 'pill-teal' : 'pill-coral'}">${easy ? '轻松记录中' : `${n.hasEstimate ? '约 ' : ''}${n.hasEstimate ? Math.round(n.kcal) : Math.round(n.kcal)} kcal`}</span><span class="pill">${esc(domType.label)}</span></div></div>
      </section>
      ${photoBox}
      ${aiBox}
      <section class="draft-section"><div class="draft-section-head"><div><h3>这一餐吃了什么</h3><p>克数、条目和用油都可以改，确认后才会保存</p></div><button type="button" class="link-btn" data-open-picker>${ui().icon('plus')}添加</button></div>${itemsHtml}</section>
      <section class="draft-section"><div class="draft-section-head"><div><h3>餐次与日期</h3><p>补记选过去，预记选今天稍后或未来 7 天</p></div></div><div class="chip-row">${mealButtons}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" type="date" value="${esc(draft.date)}" max="${dateMax}" data-draft-date></label></div>${statusHtml}</section>
      ${oilBox}
      ${reminderHtml}
      <section class="draft-final-summary" id="draft-final-summary">${renderDraftSummary(draft, n, domType)}</section>
      <div class="draft-actions"><button type="button" class="btn btn-ghost" data-draft-cancel>先不保存</button><button type="button" class="btn btn-primary" data-save-draft ${(!draft.items.length || draft.recognizing) ? 'disabled' : ''}>${ui().icon('check')}${draft.editing ? '保存修改' : (derivePlanned(draft.date, draft.planned) ? '保存预记贴纸' : '保存贴纸')}</button></div>
    </div>`;
  }

  function refreshDraftVisuals(panel, draft) {
    const easy = !!store().state.settings.easyMode; const n = draftNutrition(draft); const domType = dom().dominantType(n);
    const slot = panel.querySelector('.draft-sticker-slot');
    if (slot) slot.innerHTML = (draft.items.length || draft.photo) ? ui().stickerArt(recordFromDraft(draft), { attrs: 'data-draft-sticker' }) : `<div class="sticker-placeholder">${ui().icon('camera')}<span>贴纸预览</span></div>`;
    const badges = panel.querySelector('.draft-hero-badges');
    if (badges) badges.innerHTML = `<span class="pill ${easy ? 'pill-teal' : 'pill-coral'}">${easy ? '轻松记录中' : `${n.hasEstimate ? '约 ' : ''}${Math.round(n.kcal)} kcal`}</span><span class="pill">${esc(domType.label)}</span>`;
    const summary = panel.querySelector('#draft-final-summary');
    if (summary) summary.innerHTML = renderDraftSummary(draft, n, domType);
    const oilExtra = panel.querySelector('#oil-extra');
    if (oilExtra) oilExtra.textContent = easy ? '只显示克数与油量刻度，营养数值已收起。' : `每增加 1g 油，脂肪 +1g、热量 +9 kcal；本餐用油约贡献 ${Math.round(Number(draft.oil) * 9)} kcal。`;
  }

  function paintAddModal(panel, draft) {
    normalizeDraft(draft);
    const title = panel.querySelector('.modal-header h2'); if (title) title.textContent = draft.editing ? '修改这一餐贴纸' : (draft.picker ? '选一种食物' : (derivePlanned(draft.date, draft.planned) ? '预记一餐' : '记一餐 · 贴一枚手账贴纸'));
    const body = panel.querySelector('.modal-body'); body.innerHTML = renderAddMealBody(draft);
    bindAddModal(panel, draft);
    body.scrollTop = 0;
  }

  function updatePickerResults(panel, draft) {
    const box = panel.querySelector('#picker-results'); if (!box || !draft.picker) return;
    const query = String(draft.picker.q || '').trim().toLowerCase(); const easy = !!store().state.settings.easyMode;
    const form = (store().state.plan && store().state.plan.form) || {};
    const foods = D.foods.filter((f) => {
      if (draft.picker.category && draft.picker.category !== '全部' && f.category !== draft.picker.category) return false;
      if (!query) return true;
      return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(query);
    }).slice(0, 32);
    box.innerHTML = renderPickerResults(foods, easy, form);
  }

  function pickFoodForDraft(panel, draft, foodId) {
    const food = dom().getFood(foodId); if (!food) return;
    const picker = draft.picker || {};
    if (picker.index != null && draft.items[picker.index]) {
      const old = draft.items[picker.index];
      draft.items[picker.index] = { foodId: food.id, name: food.name, grams: Math.round(Number(old.grams) || food.servingGrams), estimated: false, spread: 0, emoji: food.emoji };
    } else {
      draft.items.push({ foodId: food.id, name: food.name, grams: food.servingGrams || 100, estimated: false, spread: 0, emoji: food.emoji });
      if (!draft.photo) { draft.coverEmoji = food.emoji; draft.coverColor = food.color || '#f2c8b5'; }
    }
    if (dom().needsOil(draft.items)) draft.oil = Math.min(30, Math.max(Number(draft.oil) || 0, dom().defaultOil(draft.items)));
    else draft.oil = 0;
    draft.picker = null; draft.aiFailed = false;
    paintAddModal(panel, draft);
  }

  function bindPicker(panel, draft) {
    const back = panel.querySelector('[data-picker-back]');
    if (back) back.onclick = () => { const failed = draft.picker && draft.picker.failed; draft.picker = null; if (failed) draft.aiFailed = true; paintAddModal(panel, draft); };
    const input = panel.querySelector('#picker-search');
    if (input) input.oninput = () => { draft.picker.q = input.value; updatePickerResults(panel, draft); };
    panel.querySelectorAll('[data-picker-cat]').forEach((btn) => {
      btn.onclick = () => { draft.picker.category = btn.dataset.pickerCat; paintAddModal(panel, draft); };
    });
    const results = panel.querySelector('#picker-results');
    if (results) results.onclick = (e) => { const btn = e.target.closest('[data-pick-food]'); if (btn) pickFoodForDraft(panel, draft, btn.dataset.pickFood); };
  }

  function runRecognition(panel, draft, fileName, attempt = 0) {
    draft.recognizing = true; draft.aiDone = false; draft.aiFailed = false; draft.picker = null; paintAddModal(panel, draft);
    const delay = 620 + Math.min(700, String(fileName).length * 20);
    setTimeout(() => {
      if (!panel.isConnected || !panel.querySelector('.modal-panel, [role="dialog"]') && !panel.matches('[role="dialog"]')) return;
      const failed = !navigator.onLine || /(fail|offline|识别失败|断网)/i.test(String(fileName));
      draft.recognizing = false;
      if (failed) {
        draft.aiFailed = true; draft.picker = { q: '', category: '全部', failed: true };
        paintAddModal(panel, draft);
        return;
      }
      recognizeByTemplate(draft, fileName, attempt);
      paintAddModal(panel, draft);
    }, delay);
  }

  function handlePhoto(file, panel, draft) {
    if (!file) return;
    ui().compressImage(file, 820, 0.75).then((img) => {
      draft.photo = img.dataUrl; draft.photoName = file.name || 'photo.jpg'; draft.source = 'photo'; draft.coverColor = '#e6bba7'; draft.aiFailed = false; draft.aiDone = false;
      runRecognition(panel, draft, file.name || 'photo.jpg', 0);
    }).catch(() => {
      draft.aiFailed = true; draft.picker = { q: '', category: '全部', failed: true }; paintAddModal(panel, draft);
    });
  }

  function saveDraft(panel, draft) {
    if (!draft.items.length) { ui().toast('先选一张照片或手动添加食物'); return; }
    const planned = derivePlanned(draft.date, draft.planned);
    const specs = draft.items.map((it) => ({ foodId: it.foodId, grams: Math.max(1, Math.round(Number(it.grams) || 1)), estimated: !!it.estimated }));
    const opts = { date: draft.date, meal: draft.meal, status: planned ? 'planned' : 'actual', source: draft.photo ? 'photo' : 'search', photo: draft.photo || null, coverEmoji: draft.coverEmoji, coverColor: draft.coverColor, oil: Number(draft.oil) || 0, reminder: planned && !!draft.reminder };
    const built = store().buildRecord(specs, opts);
    built.items.forEach((it, idx) => { const src = draft.items[idx]; if (src && src.estimated) { it.confidence = src.confidence; it.spread = src.spread || 0.12; } });
    let saved;
    if (draft.editing && draft.id) {
      const existing = store().state.records.find((r) => r.id === draft.id);
      const patch = { date: built.date, meal: built.meal, status: built.status, items: built.items, oil: built.oil, baseOil: built.baseOil, photo: built.photo, coverEmoji: built.coverEmoji, coverColor: built.coverColor, reminder: built.reminder, source: built.photo ? 'photo' : (existing.source === 'recipe' ? 'recipe' : 'search') };
      if (planned === false && existing && existing.status === 'planned') patch.confirmedFromPlanned = true;
      saved = store().updateRecord(draft.id, patch);
    } else {
      saved = store().addRecord(built);
    }
    ui().closeModal(true);
    if (KD.app && KD.app.setSelectedDate) KD.app.setSelectedDate(saved.date);
    if (KD.app && KD.app.afterMealSaved) KD.app.afterMealSaved(saved, draft.editing ? '修改已经保存' : (planned ? '预记贴纸贴好了，到时间记得确认' : '这一餐贴好了'));
  }

  function bindAddModal(panel, draft) {
    if (draft.picker) { bindPicker(panel, draft); return; }
    panel.querySelectorAll('[data-photo-input]').forEach((input) => { input.onchange = () => handlePhoto(input.files && input.files[0], panel, draft); });
    const replace = panel.querySelector('[data-replace-photo]');
    if (replace) replace.onclick = () => { draft.photo = null; draft.coverEmoji = draft.items[0] ? (dom().getFood(draft.items[0].foodId) || {}).emoji || '🍽️' : '🍽️'; paintAddModal(panel, draft); };
    panel.querySelectorAll('[data-open-picker]').forEach((btn) => { btn.onclick = () => { draft.picker = { q: '', category: '全部' }; paintAddModal(panel, draft); }; });
    const redo = panel.querySelector('[data-re-recognize]');
    if (redo) redo.onclick = () => runRecognition(panel, draft, draft.photoName || 'photo.jpg', 1);
    panel.querySelectorAll('[data-remove-item]').forEach((btn) => { btn.onclick = () => { draft.items.splice(Number(btn.dataset.removeItem), 1); if (!dom().needsOil(draft.items)) draft.oil = 0; else draft.oil = Math.min(30, dom().defaultOil(draft.items)); if (!draft.items.length && !draft.photo) draft.aiDone = false; paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-item-grams]').forEach((input) => { input.onchange = () => { const idx = Number(input.dataset.itemGrams); const val = dom().clamp(Math.round(Number(input.value) || 1), 1, 2000); draft.items[idx].grams = val; paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-candidate]').forEach((btn) => { btn.onclick = () => { const idx = Number(btn.dataset.itemIndex); const food = dom().getFood(btn.dataset.candidate); if (!food) return; const old = draft.items[idx]; draft.items[idx] = { foodId: food.id, name: food.name, grams: old.grams, estimated: false, spread: 0, emoji: food.emoji }; if (dom().needsOil(draft.items)) draft.oil = Math.min(30, Math.max(draft.oil, dom().defaultOil(draft.items))); paintAddModal(panel, draft); }; });
    panel.querySelectorAll('[data-draft-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.draftMeal; paintAddModal(panel, draft); }; });
    const dateInput = panel.querySelector('[data-draft-date]'); if (dateInput) dateInput.onchange = () => { if (!dateInput.value) return; const max = dom().addDays(dom().dateKey(), 7); if (dateInput.value > max) { ui().toast('预记最多可以选到未来 7 天'); dateInput.value = draft.date; return; } const wasFuture = isFutureDate(draft.date); draft.date = dateInput.value; if (isFutureDate(draft.date)) draft.planned = true; else if (wasFuture) draft.planned = false; paintAddModal(panel, draft); };
    panel.querySelectorAll('[data-draft-status]').forEach((btn) => { btn.onclick = () => { draft.planned = btn.dataset.draftStatus === 'planned'; paintAddModal(panel, draft); }; });
    const slider = panel.querySelector('#oil-slider');
    if (slider) {
      slider.oninput = () => { draft.oil = Number(slider.value); const ov = panel.querySelector('#oil-value'); if (ov) ov.textContent = Math.round(draft.oil); panel.querySelectorAll('[data-oil-quick]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.oilQuick) === Number(draft.oil))); refreshDraftVisuals(panel, draft); };
      slider.onchange = () => paintAddModal(panel, draft);
    }
    panel.querySelectorAll('[data-oil-quick]').forEach((btn) => { btn.onclick = () => { draft.oil = Number(btn.dataset.oilQuick); paintAddModal(panel, draft); }; });
    const reminder = panel.querySelector('[data-draft-reminder]'); if (reminder) reminder.onchange = () => { draft.reminder = reminder.checked; };
    const cancel = panel.querySelector('[data-draft-cancel]'); if (cancel) cancel.onclick = () => ui().closeModal();
    const save = panel.querySelector('[data-save-draft]'); if (save) save.onclick = () => saveDraft(panel, draft);
  }

  function openAddMealModal(opts = {}) {
    const today = dom().dateKey();
    let draft;
    if (opts.record) {
      const r = opts.record;
      draft = normalizeDraft({
        id: r.id, editing: true, date: r.date, meal: r.meal, planned: r.status === 'planned', reminder: !!r.reminder,
        items: (r.items || []).map((it) => { const f = it.foodId ? dom().getFood(it.foodId) : null; return { foodId: it.foodId, name: it.name, grams: it.grams, estimated: !!it.estimated, spread: it.spread || 0.12, confidence: it.confidence, emoji: it.emoji || (f && f.emoji) || '🍽️' }; }),
        oil: Number(r.oil) || 0, photo: r.photo || null, coverEmoji: r.coverEmoji || '🍽️', coverColor: r.coverColor || '#f2c8b5',
        rotation: r.sticker ? r.sticker.rotation : -2, source: r.source, aiDone: !!(r.items || []).some((it) => it.estimated), aiFailed: false, recognizing: false, picker: null
      });
    } else {
      const date = opts.date || today; const meal = opts.meal || dom().suggestMealByHour(new Date().getHours());
      draft = normalizeDraft({ date, meal, planned: opts.planned != null ? opts.planned : date > today, items: [], oil: 0, photo: null, coverEmoji: '🍽️', coverColor: '#f2c8b5', aiDone: false, aiFailed: false, recognizing: false, picker: null, source: null });
    }
    ui().openModal({
      title: draft.editing ? '修改这一餐贴纸' : '记一餐', eyebrow: '拍照 · 识别 · 贴纸', className: 'modal-tall modal-meal',
      content: '<div class="add-meal-body"></div>', onMount: (panel) => paintAddModal(panel, draft)
    });
  }

  function scheduleDeleteRecord(record) {
    const snapshot = store().deleteRecord(record.id);
    if (!snapshot) return;
    if (KD.app && KD.app.refresh) KD.app.refresh();
    ui().toast('已删除这枚贴纸', { actionText: '撤销', duration: 6500, onAction: () => { store().restoreRecord(snapshot); if (KD.app && KD.app.setSelectedDate) KD.app.setSelectedDate(record.date); KD.app.refresh(); KD.app.evaluateAdaptive(); ui().announce('已恢复餐食记录和贴纸'); } });
    if (KD.app && KD.app.evaluateAdaptive) KD.app.evaluateAdaptive();
  }

  function renderDayRecord(record, date, easy) {
    const n = dom().calcRecord(record); const domType = dom().dominantType(n); const planned = record.status === 'planned';
    const items = record.items.map((it) => `${esc(it.name)} ${Math.round(Number(it.grams) || 0)}g`).join(' · ');
    const range = n.hasEstimate;
    const nutrition = easy ? `<div class="day-record-easy"><span class="easy-badge">轻松记录中</span><span>营养数值已收起</span></div>` : `<div class="day-record-nutrition"><strong>${planned ? '预记 ' : ''}${range ? `约 ${n.low} 至 ${n.high}` : Math.round(n.kcal)} <small>kcal</small></strong>${range ? '<span class="pill pill-yellow">含估算</span>' : ''}<p>蛋 ${n.p}g · 碳 ${n.c}g · 脂 ${n.f}g</p></div>`;
    const canConfirm = planned && date <= dom().dateKey();
    const actions = `<div class="day-record-actions">
      ${canConfirm ? `<button type="button" class="btn btn-teal btn-tiny" data-confirm-record="${esc(record.id)}">${ui().icon('check')}确认已吃</button>` : ''}
      ${planned && date > dom().dateKey() ? `<span class="pill pill-yellow">到日期后可确认</span>` : ''}
      <button type="button" class="btn btn-soft btn-tiny" data-edit-record="${esc(record.id)}">${ui().icon('edit')}修改</button>
      <button type="button" class="btn btn-soft btn-tiny" data-adjust-sticker="${esc(record.id)}">调整贴纸</button>
      <button type="button" class="btn btn-danger-soft btn-tiny" data-delete-record="${esc(record.id)}">${ui().icon('trash')}删除</button>
    </div>`;
    return `<article class="day-record ${planned ? 'is-planned' : ''}">
      <div class="day-record-sticker">${ui().stickerArt(record)}</div>
      <div class="day-record-main">
        <div class="day-record-head"><span class="pill ${planned ? 'pill-yellow' : 'pill-coral'}">${esc(D.mealMeta[record.meal].label)}</span><span class="pill pill-outline">${planned ? '待确认预记' : '已吃'}</span>${record.source === 'recipe' ? '<span class="pill pill-green">来自食谱</span>' : ''}${record.hasOwnProperty('recipeId') ? '' : ''}</div>
        <p class="day-record-items">${items}</p>
        <p class="day-record-meta">${Number(record.oil) > 0 ? `本餐用油 ${Math.round(Number(record.oil))}g · ` : ''}${esc(domType.label)}</p>
        ${nutrition}${actions}
      </div>
    </article>`;
  }

  function openDayDetail(date) {
    const state = store().state; const easy = !!state.settings.easyMode; const s = dom().daySummary(state, date); const today = dom().dateKey();
    const order = ['breakfast', 'lunch', 'snack', 'dinner'];
    const groups = order.filter((m) => s.records.some((r) => r.meal === m)).map((m) => {
      const recs = s.records.filter((r) => r.meal === m).sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
      return `<section class="day-meal-group"><div class="day-meal-head"><h3>${D.mealMeta[m].icon} ${D.mealMeta[m].label}</h3><span>${recs.length} 枚贴纸</span></div>${recs.map((r) => renderDayRecord(r, date, easy)).join('')}</section>`;
    }).join('');
    const targetSource = s.target.source === 'maintenance' ? '维持估算 · 尚未制定计划' : (s.target.source === 'plan-adjustment' ? '计划调整后的目标快照' : '当日目标快照');
    const hero = easy
      ? `<div class="day-detail-hero easy"><div><span class="eyebrow">轻松模式中</span><h3>今天已贴 ${s.actualCount} 枚贴纸</h3><p>实际餐食与待确认预记都好好收着，数值已收起。</p></div><div class="day-detail-stats"><span><strong>${s.plannedCount}</strong>待确认预记</span><span><strong>${s.water}</strong>ml 饮水</span><span><strong>${s.exerciseMin}</strong>分钟运动</span></div></div>`
      : `<div class="day-detail-hero"><div><span class="eyebrow">${esc(targetSource)}</span><h3>已摄入 ${s.actualKcal} <small>/ ${s.target.target} kcal</small></h3><p>${s.remaining >= 0 ? `今天还剩约 ${s.remaining} kcal` : `今天已经很充实，超出约 ${Math.abs(s.remaining)} kcal，下一餐按饿不饿来就好`}${s.plannedKcal ? ` · 预记 ${s.plannedKcal} kcal 待确认` : ''}</p></div><div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div><div class="macro-row day-detail-macros"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${s.actualP} / ${s.target.protein}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${s.actualC} / ${s.target.carbs}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${s.actualF} / ${s.target.fat}g</strong></div></div></div>`;
    const content = `<div class="day-detail">
      ${hero}
      <div class="day-detail-utility"><span>${ui().icon('drop')}饮水 ${s.water} / ${s.waterGoal} ml</span><span>${ui().icon('shoe')}运动 ${s.exerciseMin} 分钟${easy ? '' : ` · 估算 ${s.exerciseKcal} kcal`}</span></div>
      ${groups || `<div class="state-empty">${ui().icon('calendar')}<h3>这一天还没有贴纸</h3><p>${date > today ? '可以提前预记一餐，到日期后再确认。' : '把吃过的食物拍下来或搜一搜，贴一枚就好。'}</p></div>`}
      <div class="day-detail-bottom-actions">
        ${date <= today ? `<button type="button" class="btn btn-soft" data-day-add="actual">${ui().icon('plus')}补记一餐</button>` : ''}
        ${date >= today && date <= dom().addDays(today, 7) ? `<button type="button" class="btn btn-primary" data-day-add="planned">${ui().icon('clock')}预记一餐</button>` : ''}
      </div>
    </div>`;
    ui().openModal({ title: `${dom().formatDate(date, 'short')} · 当日手账`, eyebrow: '贴纸详情与修改', className: 'modal-tall modal-day-detail', content, onMount: (panel) => {
      const records = store().state.records;
      panel.querySelectorAll('[data-confirm-record]').forEach((btn) => { btn.onclick = () => { const rec = store().confirmRecord(btn.dataset.confirmRecord); if (!rec) return; if (KD.app && KD.app.pulseEgg) KD.app.pulseEgg('recorded'); if (KD.app && KD.app.refresh) KD.app.refresh(); ui().toast('已确认，这枚贴纸计入当天啦'); openDayDetail(date); }; });
      panel.querySelectorAll('[data-edit-record]').forEach((btn) => { btn.onclick = () => { const rec = records.find((r) => r.id === btn.dataset.editRecord); if (rec) openAddMealModal({ record: rec }); }; });
      panel.querySelectorAll('[data-adjust-sticker]').forEach((btn) => { btn.onclick = () => { const rec = records.find((r) => r.id === btn.dataset.adjustSticker); ui().closeModal(true); if (KD.app && KD.app.enterStickerEdit) KD.app.enterStickerEdit(date, rec ? rec.id : null); }; });
      panel.querySelectorAll('[data-delete-record]').forEach((btn) => { btn.onclick = async () => { const rec = records.find((r) => r.id === btn.dataset.deleteRecord); if (!rec) return; const ok = await ui().confirm({ title: '删除这枚贴纸', message: '删除后，这一餐的营养数据和贴纸都会移除', detail: '删除后的几秒内可以撤销。', confirmText: '删除贴纸', cancelText: '先留着', danger: true }); if (ok) { scheduleDeleteRecord(rec); } else { openDayDetail(date); } }; });
      panel.querySelectorAll('[data-day-add]').forEach((btn) => { btn.onclick = () => openAddMealModal({ date, planned: btn.dataset.dayAdd === 'planned', meal: dom().suggestMealByHour(new Date().getHours()) }); });
    }});
  }

  function openFoodSearch(date) {
    const targetDate = date || dom().dateKey(); const uiState = { q: '', category: '全部' };
    const categories = ['全部', '主食', '肉蛋奶', '豆制品', '蔬菜', '水果', '家常菜', '便利店', '饮品', '奶茶', '零食'];
    const content = `<div class="food-search-modal">
      <div class="search-box">${ui().icon('search')}<input type="search" id="food-search-input" placeholder="搜番茄、米饭、鸡胸肉…" autocomplete="off" aria-label="搜索食物"></div>
      <div class="chip-row food-search-cats" id="food-search-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${c === '全部' ? 'is-selected' : ''}" data-search-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <p class="search-context">记录到 <strong>${esc(dom().formatDate(targetDate, 'short'))}</strong> · 按数据库数值计算，明确不标估算</p>
      <div id="food-search-results"></div>
    </div>`;
    ui().openModal({ title: '食物搜索', eyebrow: '份数快捷选择', className: 'modal-tall modal-search', content, onMount: (panel) => {
      const renderResults = () => {
        const easy = !!store().state.settings.easyMode;
        const foods = D.foods.filter((f) => { if (uiState.category !== '全部' && f.category !== uiState.category) return false; if (!uiState.q) return true; return [f.name, ...(f.aliases || []), f.category].join(' ').toLowerCase().includes(uiState.q); }).slice(0, 60);
        const box = panel.querySelector('#food-search-results');
        box.innerHTML = foods.length ? foods.map((f) => `<button type="button" class="food-result" data-search-food="${esc(f.id)}"><span class="food-result-emoji">${esc(f.emoji)}</span><span class="food-result-main"><strong>${esc(f.name)}</strong><small>${esc(f.category)} · ${esc((f.servings && f.servings[0]) || '100g')}</small></span><span class="food-result-kcal">${easy ? '<small>数值已收起</small>' : `<strong>${Math.round(f.kcal)}</strong><small>kcal/100g</small>`}</span></button>`).join('') : `<div class="state-empty small-empty">${ui().icon('search')}<p>没有找到，换个常见叫法试试。</p></div>`;
      };
      renderResults();
      const input = panel.querySelector('#food-search-input'); input.oninput = () => { uiState.q = input.value.trim().toLowerCase(); renderResults(); };
      panel.querySelector('#food-search-cats').onclick = (e) => { const btn = e.target.closest('[data-search-cat]'); if (!btn) return; uiState.category = btn.dataset.searchCat; panel.querySelectorAll('[data-search-cat]').forEach((b) => b.classList.toggle('is-selected', b === btn)); renderResults(); };
      panel.querySelector('#food-search-results').onclick = (e) => { const btn = e.target.closest('[data-search-food]'); if (btn) openQuickAddModal(btn.dataset.searchFood, targetDate); };
    }});
  }

  function openQuickAddModal(foodId, date) {
    const food = dom().getFood(foodId); if (!food) return;
    const today = dom().dateKey();
    const draft = { food, date: date || today, meal: dom().suggestMealByHour(new Date().getHours()), grams: food.servingGrams || 100, portions: 1, oil: food.noOil ? 0 : Number(food.baseOil) || 0, planned: (date || today) > today, reminder: false };
    const paint = (panel) => {
      const easy = !!store().state.settings.easyMode; const item = { foodId: food.id, name: food.name, grams: Number(draft.grams) || 0, estimated: false }; const n = dom().itemNutrition(item); const oil = food.noOil ? 0 : Number(draft.oil) || 0; const kcal = n.kcal + oil * 9; const f = n.f + oil;
      const maxDate = dom().addDays(today, 7); const plannedForced = draft.date > today;
      const body = `<div class="quick-add">
        <div class="quick-food-head"><span class="quick-food-emoji">${esc(food.emoji)}</span><div><span class="eyebrow">${esc(food.category)}</span><h3>${esc(food.name)}</h3><p>${esc((food.servings && food.servings[0]) || '常见份量')} · 食物库明确条目</p></div></div>
        <section class="draft-section"><div class="draft-section-head"><div><h3>份数快捷选择</h3><p>也可以直接改克数</p></div></div><div class="chip-row">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="chip tiny-chip ${draft.portions === p ? 'is-selected' : ''}" data-quick-portion="${p}">${p} 份</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">克数</span><div class="input-group"><input class="input" id="quick-grams" type="number" min="1" max="2000" step="5" value="${Math.round(Number(draft.grams) || 0)}"><span class="input-suffix">g</span></div></label></div></section>
        <section class="draft-section"><div class="draft-section-head"><div><h3>餐次与日期</h3><p>未来日期按预记保存</p></div></div><div class="chip-row">${Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-quick-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" id="quick-date" type="date" value="${draft.date}" max="${maxDate}"></label></div>${plannedForced ? `<div class="helper-banner warm">${ui().icon('clock')}<span>将保存为待确认预记，不计入已摄入。</span></div>` : `<div class="segmented wide"><button type="button" class="${!draft.planned ? 'is-active' : ''}" data-quick-status="actual">已经吃了</button><button type="button" class="${draft.planned ? 'is-active' : ''}" data-quick-status="planned">先预记</button></div>`}</section>
        ${food.noOil ? '' : `<section class="draft-section oil-section"><div class="draft-section-head"><div><h3>本餐用油</h3><p>替换菜品基准用油；1 瓷勺约 10g</p></div><strong><span id="quick-oil-val">${Math.round(oil)}</span><small>g</small></strong></div><input id="quick-oil" type="range" min="0" max="30" step="1" value="${Math.round(oil)}"><div class="oil-ticks">${[['不加油', 0], ['少油', 5], ['常规', 10], ['外食', 20]].map(([label, val]) => `<button type="button" class="oil-tick ${Number(oil) === val ? 'is-active' : ''}" data-quick-oil="${val}"><strong>${label}</strong><small>${val}g</small></button>`).join('')}</div></section>`}
        ${(plannedForced || draft.planned) ? `<label class="check-row"><input type="checkbox" id="quick-reminder" ${draft.reminder ? 'checked' : ''}><span><strong>到点提醒我</strong><small>只在该餐次提醒一次</small></span></label>` : ''}
        <section class="draft-final-summary">${easy ? `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>数值先收起来，食材克数与份数仍会保留。</p></div>` : `<div class="draft-summary-main"><span>这一份约</span><strong>${Math.round(kcal)} <small>kcal</small></strong></div><div class="draft-summary-macros"><span>蛋白质 ${Math.round(n.p * 10) / 10}g</span><span>碳水 ${Math.round(n.c * 10) / 10}g</span><span>脂肪 ${Math.round(f * 10) / 10}g</span></div>`}</section>
        <div class="draft-actions"><button type="button" class="btn btn-ghost" data-quick-cancel>返回搜索</button><button type="button" class="btn btn-primary" data-quick-save>${ui().icon('check')}${draft.planned || plannedForced ? '保存预记' : '加入这一餐'}</button></div>
      </div>`;
      const bodyEl = panel.querySelector('.modal-body'); bodyEl.innerHTML = body;
      panel.querySelectorAll('[data-quick-portion]').forEach((btn) => { btn.onclick = () => { draft.portions = Number(btn.dataset.quickPortion); draft.grams = Math.max(1, Math.round((food.servingGrams || 100) * draft.portions / 5) * 5); paint(panel); }; });
      const gramsInput = panel.querySelector('#quick-grams'); gramsInput.onchange = () => { draft.grams = dom().clamp(Math.round(Number(gramsInput.value) || 1), 1, 2000); draft.portions = null; paint(panel); };
      panel.querySelectorAll('[data-quick-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.quickMeal; paint(panel); }; });
      const dateInput = panel.querySelector('#quick-date'); dateInput.onchange = () => { if (!dateInput.value || dateInput.value > maxDate) { ui().toast('预记最多可以选到未来 7 天'); return; } const wasFuture = draft.date > today; draft.date = dateInput.value; if (draft.date > today) draft.planned = true; else if (wasFuture) draft.planned = false; paint(panel); };
      panel.querySelectorAll('[data-quick-status]').forEach((btn) => { btn.onclick = () => { draft.planned = btn.dataset.quickStatus === 'planned'; paint(panel); }; });
      const oilSlider = panel.querySelector('#quick-oil'); if (oilSlider) oilSlider.oninput = () => { draft.oil = Number(oilSlider.value); panel.querySelector('#quick-oil-val').textContent = draft.oil; panel.querySelectorAll('[data-quick-oil]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.quickOil) === draft.oil)); };
      panel.querySelectorAll('[data-quick-oil]').forEach((btn) => { btn.onclick = () => { draft.oil = Number(btn.dataset.quickOil); paint(panel); }; });
      const reminder = panel.querySelector('#quick-reminder'); if (reminder) reminder.onchange = () => { draft.reminder = reminder.checked; };
      panel.querySelector('[data-quick-cancel]').onclick = () => openFoodSearch(date);
      panel.querySelector('[data-quick-save]').onclick = () => {
        const planned = draft.date > today || (draft.date === today && !!draft.planned);
        const rec = store().buildRecord([{ foodId: food.id, grams: draft.grams, estimated: false }], { date: draft.date, meal: draft.meal, status: planned ? 'planned' : 'actual', source: 'search', oil: food.noOil ? 0 : draft.oil, coverEmoji: food.emoji, coverColor: food.color, reminder: planned && !!draft.reminder });
        store().addRecord(rec); ui().closeModal(true); if (KD.app.setSelectedDate) KD.app.setSelectedDate(rec.date); if (KD.app.afterMealSaved) KD.app.afterMealSaved(rec, planned ? '预记已贴好' : '已经加到这一天啦');
      };
    };
    ui().openModal({ title: '记一餐', eyebrow: '份数快捷选择', className: 'modal-tall modal-quick-add', content: '<div class="quick-add"></div>', onMount: paint });
  }

  function addWaterWithGoal(date, amount) {
    const today = dom().dateKey(); const goal = Number(store().state.settings.waterGoal) || 1800; const before = dom().waterForDate(store().state, date);
    const after = store().addWater(date, amount);
    if (date === today && before < goal && after >= goal && store().state.egg.lastWaterGoalDate !== today) {
      store().state.egg.lastWaterGoalDate = today; store().save(); if (KD.app && KD.app.pulseEgg) KD.app.pulseEgg('water');
      ui().toast('今天的水喝够了，壳壳亮晶晶的。');
    }
    return after;
  }
  function quickAddWater(date, amount) { addWaterWithGoal(date || dom().dateKey(), amount); if (KD.app && KD.app.refresh) KD.app.refresh(); }
  function openWaterModal(date) {
    const targetDate = date || dom().dateKey(); const goal = Number(store().state.settings.waterGoal) || 1800;
    const paint = (panel) => {
      const cur = dom().waterForDate(store().state, targetDate);
      panel.querySelector('.modal-body').innerHTML = `<div class="water-modal">
        <div class="water-hero"><div class="water-drop">${ui().icon('drop')}</div><div><span class="eyebrow">${esc(dom().formatDate(targetDate, 'short'))}</span><h3>${cur} <small>/ ${goal} ml</small></h3><p>${cur >= goal ? '今天的水喝够了，保持舒服的节奏就好。' : `再喝 ${Math.max(0, goal - cur)} ml 就达到今天的小目标`}</p></div></div>
        <div class="progress teal"><span style="width:${dom().clamp(cur / goal * 100, 0, 100)}%"></span></div>
        <div class="water-presets">${[250, 500, 330, 1000].map((ml) => `<button type="button" class="water-preset" data-water-add="${ml}"><strong>+${ml}</strong><span>ml</span></button>`).join('')}</div>
        <div class="water-custom"><input class="input" id="water-custom" type="number" min="1" max="3000" placeholder="输入自定义毫升数"><button type="button" class="btn btn-primary" id="water-custom-add">记一笔</button></div>
        <p class="tiny muted">饮水目标只影响饮水记录与壳壳状态，不会抵扣热量或改变每日可摄入目标。</p>
      </div>`;
      panel.querySelectorAll('[data-water-add]').forEach((btn) => { btn.onclick = () => { addWaterWithGoal(targetDate, Number(btn.dataset.waterAdd)); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); }; });
      panel.querySelector('#water-custom-add').onclick = () => { const v = Math.round(Number(panel.querySelector('#water-custom').value)); if (!v || v < 1) { ui().toast('先填一个毫升数'); return; } addWaterWithGoal(targetDate, v); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); };
    };
    ui().openModal({ title: '喝水记录', eyebrow: '饮水 · 不抵扣摄入', className: 'modal-dialog', content: '<div class="water-modal"></div>', onMount: paint });
  }

  const EXERCISE_RATES = { '饭后散步': 3.5, '户外快走': 4.2, '慢跑': 7.5, '舒缓瑜伽': 3.1, '力量训练': 5.5, '骑行': 6.5, '其他运动': 4.0 };
  function openExerciseModal(date) {
    const targetDate = date || dom().dateKey(); const state = store().state; const easy = !!state.settings.easyMode;
    const draft = { type: '饭后散步', minutes: 30, kcal: 105, note: '' };
    const paint = (panel) => {
      const current = dom().exercisesForDate(state, targetDate); const totalMin = current.reduce((s, e) => s + Number(e.minutes || 0), 0); const totalKcal = current.reduce((s, e) => s + Number(e.kcal || 0), 0);
      panel.querySelector('.modal-body').innerHTML = `<div class="exercise-modal">
        <div class="exercise-summary card-teal"><div><span class="eyebrow">${esc(dom().formatDate(targetDate, 'short'))} · 运动记录</span><h3>${totalMin} 分钟${easy ? '' : ` · 估算 ${totalKcal} kcal`}</h3><p>${easy ? '轻松模式中，运动消耗数值已收起；运动时长仍会保留。' : '运动消耗为估算值，单独统计，不抵扣已摄入，也不改变目标。'}</p></div>${ui().icon('shoe')}</div>
        ${current.length ? `<div class="exercise-list">${current.map((e) => `<div class="exercise-row"><span>${ui().icon('shoe')}</span><div><strong>${esc(e.type)}</strong><small>${e.minutes} 分钟${easy ? '' : ` · 约 ${e.kcal} kcal`}${e.time ? ` · ${esc(e.time)}` : ''}</small></div><button type="button" class="icon-btn small plain" data-del-exercise="${esc(e.id)}" aria-label="删除${esc(e.type)}">${ui().icon('close')}</button></div>`).join('')}</div>` : ''}
        <section class="draft-section"><div class="draft-section-head"><div><h3>记一次运动</h3><p>录入即触发壳壳的运动完成状态，不评价运动量多少</p></div></div><div class="chip-row">${Object.keys(EXERCISE_RATES).map((t) => `<button type="button" class="chip tiny-chip ${draft.type === t ? 'is-selected' : ''}" data-ex-type="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="form-grid exercise-form-grid"><label class="field"><span class="field-label">时长</span><div class="input-group"><input class="input" id="ex-minutes" type="number" min="1" max="600" value="${draft.minutes}"><span class="input-suffix">分钟</span></div></label><label class="field"><span class="field-label">消耗估算${easy ? '（数值收起）' : ''}</span><div class="input-group"><input class="input" id="ex-kcal" type="number" min="0" max="3000" value="${draft.kcal}" ${easy ? 'disabled' : ''}><span class="input-suffix">kcal</span></div></label></div><label class="field form-row"><span class="field-label">备注（选填）</span><input class="input" id="ex-note" maxlength="40" placeholder="比如：晚饭后绕小区走两圈" value="${esc(draft.note)}"></label></section>
        <button type="button" class="btn btn-teal btn-block" id="ex-save">${ui().icon('check')}保存运动记录</button>
      </div>`;
      panel.querySelectorAll('[data-ex-type]').forEach((btn) => { btn.onclick = () => { draft.type = btn.dataset.exType; draft.kcal = Math.round(draft.minutes * EXERCISE_RATES[draft.type]); paint(panel); }; });
      const minInput = panel.querySelector('#ex-minutes'); const kcalInput = panel.querySelector('#ex-kcal');
      minInput.onchange = () => { draft.minutes = dom().clamp(Math.round(Number(minInput.value) || 1), 1, 600); draft.kcal = Math.round(draft.minutes * EXERCISE_RATES[draft.type]); paint(panel); };
      kcalInput.onchange = () => { draft.kcal = Math.max(0, Math.round(Number(kcalInput.value) || 0)); };
      panel.querySelector('#ex-note').oninput = () => { draft.note = panel.querySelector('#ex-note').value; };
      panel.querySelector('#ex-save').onclick = () => { const rec = Object.assign({}, draft); store().addExercise(targetDate, rec); if (targetDate === dom().dateKey() && KD.app && KD.app.pulseEgg) KD.app.pulseEgg('exercise'); ui().toast('动一动之后，壳壳也跟着精神了。'); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); };
      panel.querySelectorAll('[data-del-exercise]').forEach((btn) => { btn.onclick = () => { store().deleteExercise(targetDate, btn.dataset.delExercise); paint(panel); if (KD.app && KD.app.refresh) KD.app.refresh(); }; });
    };
    ui().openModal({ title: '运动记录', eyebrow: '估算消耗 · 不抵扣摄入', className: 'modal-tall', content: '<div class="exercise-modal"></div>', onMount: paint });
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
  }
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
    const chars = Array.from(String(text || '')); let line = '', lines = [];
    chars.forEach((ch) => { if (ctx.measureText(line + ch).width > maxWidth && line) { lines.push(line); line = ch; } else line += ch; });
    if (line) lines.push(line);
    lines.slice(0, maxLines).forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
  }
  function buildMonthlyPoster(state, year, month) {
    const report = dom().buildMonthlyReport(state, year, month);
    const W = 900, H = 1260; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(.55, '#fbe9df'); bg.addColorStop(1, '#f6ded2'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.42)'; for (let y = 22; y < H; y += 26) for (let x = 20 + (Math.floor(y / 26) % 2) * 13; x < W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 本月手账', 68, 76);
    ctx.fillStyle = '#493327'; ctx.font = '800 56px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(report.monthName, 66, 145);
    ctx.fillStyle = '#8f7466'; ctx.font = '500 22px "Microsoft YaHei", sans-serif'; ctx.fillText('把每一餐贴成手账，让日子有迹可循。', 68, 185);
    // stats
    const stats = [['记录天数', `${report.recordDays}`], ['贴纸总数', `${report.stickers}`], ['饮水达标', `${report.waterDays}`], ['运动时长', `${report.exerciseMinutes} 分钟`]];
    stats.forEach(([label, val], i) => { const x = 68 + i * 192; roundRect(ctx, x, 220, 176, 104, 24); ctx.fillStyle = 'rgba(255,250,244,.82)'; ctx.fill(); ctx.strokeStyle = '#ebd4c6'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#5d4336'; ctx.font = '800 34px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(val, x + 18, 270); ctx.fillStyle = '#8f7466'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText(label, x + 18, 302); });
    // calendar
    const gridX = 66, gridY = 362, cellW = 110, cellH = 94;
    roundRect(ctx, 48, 338, 804, 626, 34); ctx.fillStyle = 'rgba(255,250,244,.79)'; ctx.fill(); ctx.strokeStyle = '#ead4c7'; ctx.lineWidth = 2; ctx.stroke();
    ['一', '二', '三', '四', '五', '六', '日'].forEach((w, i) => { ctx.fillStyle = '#b18e7e'; ctx.font = '700 18px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(w, gridX + cellW * i + cellW / 2, gridY + 12); }); ctx.textAlign = 'left';
    const first = new Date(year, month - 1, 1); const offset = (first.getDay() + 6) % 7; const daysInMonth = new Date(year, month, 0).getDate();
    for (let d = 1; d <= daysInMonth; d += 1) {
      const idx = offset + d - 1; const col = idx % 7, row = Math.floor(idx / 7); const x = gridX + col * cellW, y = gridY + 42 + row * cellH;
      roundRect(ctx, x + 4, y + 3, cellW - 8, cellH - 7, 16); ctx.fillStyle = row % 2 ? 'rgba(250,237,228,.56)' : 'rgba(255,248,241,.66)'; ctx.fill();
      ctx.fillStyle = '#7e6253'; ctx.font = '700 17px "Microsoft YaHei", sans-serif'; ctx.fillText(String(d), x + 13, y + 23);
      const key = `${year}-${dom().pad(month)}-${dom().pad(d)}`; const day = report.summaries.find((s) => s.date === key); const recs = day ? day.summary.actualRecords.slice(0, 3) : [];
      recs.forEach((r, ri) => { const cx = x + 24 + ri * 28, cy = y + 53; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = dom().dominantType(dom().calcRecord(r)).color; ctx.lineWidth = 3; ctx.stroke(); ctx.font = '20px "Segoe UI Emoji", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(r.coverEmoji || (r.items[0] && r.items[0].emoji) || '🍽️', cx, cy + 7); ctx.textAlign = 'left'; });
      if (day && day.summary.actualRecords.length > 3) { ctx.fillStyle = '#c66f61'; ctx.font = '700 14px "Microsoft YaHei", sans-serif'; ctx.fillText(`+${day.summary.actualRecords.length - 3}`, x + 79, y + 84); }
    }
    // sentence
    roundRect(ctx, 68, 996, 764, 128, 26); ctx.fillStyle = 'rgba(255,250,244,.9)'; ctx.fill(); ctx.strokeStyle = '#ebcfc1'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#c66f61'; ctx.font = '700 17px "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳的月度短句', 96, 1035);
    ctx.fillStyle = '#5d4336'; ctx.font = '700 27px "YouYuan", "Microsoft YaHei", sans-serif'; wrapCanvasText(ctx, report.sentence, 96, 1077, 690, 38, 2);
    ctx.fillStyle = '#9b8172'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('每一枚贴纸都算数 · 默认不含体重与体型照片', 70, 1190);
    ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 832, 1190); ctx.textAlign = 'left';
    return { dataUrl: canvas.toDataURL('image/png'), report };
  }

  function openMonthlyPoster(year, month) {
    const state = store().state; const { dataUrl, report } = buildMonthlyPoster(state, year, month);
    const today = dom().dateKey(); const currentPrefix = today.slice(0, 7); const prefix = `${year}-${dom().pad(month)}`;
    const content = `<div class="poster-modal">
      <div class="helper-banner ${prefix === currentPrefix ? 'warm' : ''}">${ui().icon('sparkles')}<span>${prefix === currentPrefix ? '本月底 20:00 会自动生成正式月报；现在可以先保存或分享这张本地预览。' : '月报使用本地模板生成，默认只展示贴纸与统计，不含体重和体型照片。'}</span></div>
      <div class="poster-preview"><img src="${dataUrl}" alt="${esc(report.monthName)}手账海报预览"></div>
      <div class="poster-actions"><button type="button" class="btn btn-soft" id="poster-save">${ui().icon('download')}保存海报</button><button type="button" class="btn btn-primary" id="poster-share">${ui().icon('share')}主动分享</button></div>
      <p class="tiny muted text-center">自动生成不等于自动发布，只有你点击分享并确认后才会离开本机。</p>
    </div>`;
    ui().openModal({ title: '本月手账', eyebrow: `${year} 年 ${month} 月`, className: 'modal-tall modal-poster', content, onMount: (panel) => {
      panel.querySelector('#poster-save').onclick = () => { ui().downloadDataUrl(dataUrl, `壳壳日记_${year}-${dom().pad(month)}_本月手账.png`); ui().toast('海报已经保存到本地'); };
      panel.querySelector('#poster-share').onclick = async () => {
        try {
          const blob = await (await fetch(dataUrl)).blob(); const file = new File([blob], `壳壳日记_${year}-${dom().pad(month)}_本月手账.png`, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: `${report.monthName} · 壳壳日记` }); }
          else { ui().downloadDataUrl(dataUrl, file.name); ui().toast('已保存海报，可手动分享；未自动发布到任何平台', { duration: 4200 }); }
        } catch (err) { if (err && err.name === 'AbortError') return; ui().toast('分享没有完成，海报仍保存在本地'); }
      };
    }});
  }

  KD.meal = KD.meal || {};
  Object.assign(KD.meal, {
    openAddMealModal, openDayDetail, openFoodSearch, openQuickAddModal, quickAddWater, openWaterModal, openExerciseModal,
    buildMonthlyPoster, openMonthlyPoster, scheduleDeleteRecord, addWaterWithGoal
  });
})();

;
/* ---- calendar.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  const mealOrder = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 };

  function sortedRecords(records) { return records.slice().sort((a, b) => (mealOrder[a.meal] ?? 9) - (mealOrder[b.meal] ?? 9) || String(a.createdAt || '').localeCompare(String(b.createdAt || ''))); }
  function greeting() { const h = new Date().getHours(); return h < 11 ? '早上好' : (h < 18 ? '下午好' : '晚上好'); }
  function setCalendarMonthFromDate(date) { app().ui.calendarMonth = date.slice(0, 7); }

  function renderTodayCard(state, today, easy) {
    const s = dom().daySummary(state, today); const name = state.user.nickname || '朋友';
    const isEstimateSource = s.target.source === 'maintenance';
    const mainValue = easy ? `已贴 ${s.actualCount} 枚` : `${s.remaining >= 0 ? '还剩' : '超出'} ${Math.abs(s.remaining)}`;
    const mainUnit = easy ? '贴纸' : 'kcal';
    const sub = easy ? '数值先收起来，贴纸和记录都还在' : `已摄入 ${s.actualKcal} / 目标 ${s.target.target} kcal${s.hasEstimate ? ' · 含估算' : ''}`;
    const easyStats = `<div class="easy-stats"><span><strong>${s.actualCount}</strong>贴纸</span><span><strong>${s.plannedCount}</strong>待确认预记</span><span><strong>${s.water}</strong>ml 饮水</span><span><strong>${s.exerciseMin}</strong>分钟运动</span></div>`;
    const normalMacros = `<div class="macro-row today-macros"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${s.actualP} / ${s.target.protein}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${s.actualC} / ${s.target.carbs}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${s.actualF} / ${s.target.fat}g</strong></div></div>`;
    return `<section class="today-card card ${easy ? 'is-easy' : ''}">
      <div class="today-card-top">
        <div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><h2>${greeting()}，${esc(name)}</h2><p>${s.actualCount === 0 ? '今天还没有贴纸，壳壳给你留了一张空白的。' : (s.actualCount >= 3 ? '今天的贴纸排得整整齐齐，壳壳都看见啦。' : `已经留下 ${s.actualCount} 枚贴纸，慢慢来就好。`)}</p></div>
        <button type="button" class="easy-mode-pill ${easy ? 'is-on' : ''}" data-toggle-easy aria-pressed="${easy ? 'true' : 'false'}" aria-label="轻松模式"><span></span>轻松模式</button>
      </div>
      <div class="today-card-main">
        <div class="today-main-number"><span>${easy ? '今天已贴' : '今天'}</span><strong>${mainValue}</strong><small>${mainUnit}</small></div>
        <div class="today-main-copy"><p>${sub}</p>${easy ? '' : `<div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div>`}</div>
      </div>
      ${easy ? easyStats : normalMacros}
      ${isEstimateSource ? `<div class="maintenance-note"><span>${ui().icon('leaf')}维持估算，尚未制定计划</span><button type="button" class="link-btn" data-go-plan>去制定一周计划${ui().icon('arrowRight')}</button></div>` : ''}
      ${s.plannedCount > 0 ? `<button type="button" class="pending-strip" data-open-day="${today}"><span>${ui().icon('clock')}今天有 ${s.plannedCount} 枚待确认预记</span><strong>去确认 ${ui().icon('chevronRight')}</strong></button>` : ''}
      <div class="today-card-actions"><button type="button" class="btn btn-primary" data-add-today>${ui().icon('plus')}记一餐</button><button type="button" class="btn btn-soft" data-open-overview>今日速览</button></div>
    </section>`;
  }

  function cellStickerHtml(record, easy, compactFactor = 1) {
    const n = dom().calcRecord(record); const size = dom().stickerSize(n.kcal); const factorMap = { S: 0.42, M: 0.52, L: 0.64, XL: 0.78 }; const factor = factorMap[size] * compactFactor;
    const dx = Number(record.sticker && record.sticker.offsetX) || 0, dy = Number(record.sticker && record.sticker.offsetY) || 0; const domType = dom().dominantType(n);
    const aria = easy ? `${dom().formatDate(record.date, 'short')} ${D.mealMeta[record.meal].label}，${domType.label}，${record.status === 'planned' ? '待确认预记' : '已记录'}` : `${dom().formatDate(record.date, 'short')} ${D.mealMeta[record.meal].label}，约 ${Math.round(n.kcal)} 千卡，${domType.label}，${record.status === 'planned' ? '待确认预记' : '已记录'}`;
    return `<span class="cal-sticker" data-cal-sticker data-sticker-id="${esc(record.id)}" data-date="${esc(record.date)}" style="--factor:${factor.toFixed(2)};transform:translate(${dx}px,${dy}px)" role="button" tabindex="0" aria-label="${esc(aria)}">${ui().stickerMarkup(record, { className: 'cell-food-sticker', attrs: `data-sticker-id="${esc(record.id)}"` })}</span>`;
  }

  function renderCalendarGrid(state, year, month, today, selectedDate, easy) {
    const first = new Date(year, month - 1, 1); const offset = (first.getDay() + 6) % 7; const daysInMonth = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const dayNum = i - offset + 1;
      if (dayNum < 1 || dayNum > daysInMonth) { cells.push('<div class="cal-cell is-empty" aria-hidden="true"></div>'); continue; }
      const date = `${year}-${dom().pad(month)}-${dom().pad(dayNum)}`; const records = sortedRecords(dom().recordsForDate(state, date)); const display = records.slice(0, 3); const isFuture = date > today; const editing = app().ui.stickerEdit && app().ui.stickerEdit.date === date;
      let stickersHtml = '';
      if (records.length > 3) {
        const compact = display.length > 1 ? 0.82 : 1;
        stickersHtml = display.slice(0, 2).map((r) => cellStickerHtml(r, easy, compact)).join('') + `<button type="button" class="cal-overflow" data-cal-overflow="${date}" aria-label="查看${dom().formatDate(date, 'short')}全部${records.length}枚贴纸">+${records.length - 2}</button>`;
      } else {
        const compact = display.length > 1 ? 0.82 : 1;
        stickersHtml = display.map((r) => cellStickerHtml(r, easy, compact)).join('');
      }
      cells.push(`<div class="cal-cell ${date === today ? 'is-today' : ''} ${date === selectedDate ? 'is-selected' : ''} ${isFuture ? 'is-future' : ''} ${records.length ? 'has-records' : ''} ${editing ? 'is-editing' : ''}" data-cal-day="${date}" role="button" tabindex="0" aria-label="${esc(dom().formatDate(date, 'short'))}${records.length ? `，${records.length} 枚贴纸` : ''}">
        <span class="cal-day-num">${dayNum}</span>
        <button type="button" class="cal-add" data-cal-add="${date}" aria-label="${isFuture ? '预记' : '补记'}一餐到${esc(dom().formatDate(date, 'short'))}">${ui().icon('plus')}</button>
        <div class="cell-stickers">${stickersHtml}</div>
      </div>`);
    }
    return `<div class="calendar-block">
      <div class="calendar-monthbar"><button type="button" class="icon-btn small plain" data-month-prev aria-label="上个月">${ui().icon('chevronLeft')}</button><div class="month-title"><h2>${year} 年 ${month} 月</h2><span>${first.getMonth() === new Date().getMonth() && first.getFullYear() === new Date().getFullYear() ? '这个月的手账' : '回看这一页'}</span></div><button type="button" class="icon-btn small plain" data-month-next aria-label="下个月">${ui().icon('chevronRight')}</button><button type="button" class="month-poster-btn" data-month-poster>${ui().icon('sparkles')}本月手账</button></div>
      <div class="calendar-weekdays" aria-hidden="true">${['一','二','三','四','五','六','日'].map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="calendar-grid">${cells.join('')}</div>
      ${app().ui.stickerEdit ? `<p class="calendar-edit-tip">${ui().icon('sparkles')}拖动贴纸调整格内位置，使用下方滑块微调旋转</p>` : ''}
    </div>`;
  }

﻿  function renderSelectedPanel(state, selectedDate, today, easy) {
    const s = dom().daySummary(state, selectedDate); const records = sortedRecords(s.records);
    const isToday = selectedDate === today; const isFuture = selectedDate > today; const past = selectedDate < today;
    const title = isToday ? '今天的手账' : `${dom().formatDate(selectedDate, 'short')}的手账`;
    const targetLine = easy ? (s.target.source === 'maintenance' ? '维持估算中' : '轻松记录中') : `${s.target.source === 'maintenance' ? '维持估算' : '当日目标'} ${s.target.target} kcal`;
    const rows = records.length ? records.map((r) => {
      const n = dom().calcRecord(r); const domType = dom().dominantType(n); const planned = r.status === 'planned';
      return `<button type="button" class="meal-row-card ${planned ? 'is-planned' : ''}" data-open-day="${selectedDate}">
        <span class="meal-row-sticker">${ui().stickerArt(r)}</span>
        <span class="meal-row-main"><span class="meal-row-head"><strong>${D.mealMeta[r.meal].label}</strong><em class="pill ${planned ? 'pill-yellow' : 'pill-coral'}">${planned ? '待确认预记' : '已吃'}</em>${r.source === 'recipe' ? '<em class="pill pill-green">来自食谱</em>' : ''}</span><span class="meal-row-items">${esc(r.items.map((it) => `${it.name} ${Math.round(Number(it.grams) || 0)}g`).join(' · '))}</span><span class="meal-row-meta">${easy ? `${esc(domType.label)} · 营养数值已收起` : `${planned ? '约 ' : ''}${n.hasEstimate ? `${n.low}–${n.high}` : Math.round(n.kcal)} kcal · ${esc(domType.label)}`}</span></span>
        <span class="meal-row-arrow">${ui().icon('chevronRight')}</span>
      </button>`;
    }).join('') : `<div class="selected-empty"><span class="empty-sticker-stack">${ui().icon('camera')}</span><div><strong>${isFuture ? '这一天还没有预记' : '这一天还没有贴纸'}</strong><p>${isFuture ? '把下一餐提前贴好，到日期后再确认。' : '拍一张照片，或者从食物库里搜一搜。'}</p></div></div>`;
    const addLabel = past ? '补记一餐' : (isFuture ? '预记一餐' : '记一餐');
    const futureActions = isFuture ? '' : `<button type="button" class="quick-action" data-water-manager><span>${ui().icon('drop')}</span><strong>喝水</strong><small>${s.water} / ${s.waterGoal} ml</small></button><button type="button" class="quick-action" data-exercise-manager><span>${ui().icon('shoe')}</span><strong>运动</strong><small>${s.exerciseMin} 分钟${easy ? '' : ` · 约 ${s.exerciseKcal} kcal`}</small></button>`;
    const dailyTools = isFuture
      ? `<div class="future-day-note">${ui().icon('clock')}<div><strong>未来日期先做预记</strong><p>饮水、运动和体重到当天再记录；预记在确认前不计入已摄入，也不参与状态判断。</p></div></div>`
      : `<div class="inline-water-exercise">
        <div class="mini-tool-card water-mini"><div><span class="eyebrow">饮水</span><strong>${s.water} <small>/ ${s.waterGoal} ml</small></strong><div class="progress teal"><span style="width:${dom().clamp(s.water / s.waterGoal * 100, 0, 100)}%"></span></div></div><div class="mini-tool-actions"><button type="button" class="btn btn-tiny btn-soft" data-water-quick="250">+250</button><button type="button" class="btn btn-tiny btn-soft" data-water-quick="500">+500</button><button type="button" class="btn btn-tiny btn-ghost" data-water-manager>自定义</button></div></div>
        <div class="mini-tool-card exercise-mini"><div><span class="eyebrow">运动</span><strong>${s.exerciseMin} <small>分钟</small></strong><p class="tiny muted">${s.exercises.length ? `${s.exercises.length} 条记录 · ${s.exercises.map((e) => esc(e.type)).join('、')}` : '还没有运动记录'}</p></div><button type="button" class="btn btn-tiny btn-soft" data-exercise-manager>${ui().icon('plus')}记一次</button></div>
      </div>`;
    return `<section class="selected-day-panel card">
      <div class="section-head"><div><h2>${esc(title)}</h2><p>${esc(targetLine)}${isToday ? ' · 今日概览卡在上方' : ''}</p></div><button type="button" class="link-btn" data-open-day="${selectedDate}">查看全部${ui().icon('chevronRight')}</button></div>
      <div class="selected-records">${rows}</div>
      <div class="selected-quick-actions ${isFuture ? 'is-future' : ''}"><button type="button" class="quick-action primary" data-selected-add><span>${ui().icon('plus')}</span><strong>${addLabel}</strong><small>${isFuture ? '未来 7 天内' : '拍照或搜索'}</small></button>${futureActions}<button type="button" class="quick-action" data-food-search><span>${ui().icon('search')}</span><strong>食物搜索</strong><small>${isFuture ? '搜索并预记' : '份数快捷选'}</small></button></div>
      ${dailyTools}
      <div class="fasting-card"><div class="fasting-icon">${ui().icon('clock')}</div><div class="fasting-copy"><strong>断食模式</strong><p>${state.fasting && state.fasting.enabled ? `进行中 · 从 ${esc(state.fasting.startedAt ? new Date(state.fasting.startedAt).toTimeString().slice(0, 5) : '现在')} 开始` : '记录时间窗口，不改变饮食目标与餐食数据'}</p></div>${ui().settingSwitch(!!(state.fasting && state.fasting.enabled), 'data-toggle-fasting', '断食模式')}</div>
    </section>`;
  }

  function enterStickerEdit(date, stickerId) {
    const state = store().state; const recs = sortedRecords(dom().recordsForDate(state, date)); if (!recs.length) return;
    const chosen = recs.find((r) => r.id === stickerId) || recs[0];
    app().ui.selectedDate = date; setCalendarMonthFromDate(date); app().ui.stickerEdit = { date, id: chosen.id };
    if (app().refresh) app().refresh();
  }
  function exitStickerEdit(silent = false) {
    if (!app().ui.stickerEdit) return; app().ui.stickerEdit = null; store().save();
    if (app().refresh) app().refresh(); if (!silent) ui().toast('贴纸布局已经保存');
  }

  function syncEditBar() {
    const old = document.getElementById('sticker-edit-bar'); if (old) old.remove();
    const edit = app().ui.stickerEdit; if (!edit) return;
    const state = store().state; const rec = state.records.find((r) => r.id === edit.id); if (!rec) { app().ui.stickerEdit = null; return; }
    const rotation = Math.round(Number(rec.sticker && rec.sticker.rotation) || 0);
    const bar = document.createElement('div'); bar.id = 'sticker-edit-bar'; bar.className = 'sticker-edit-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '贴纸布局编辑');
    bar.innerHTML = `<div class="edit-bar-copy"><strong>${ui().icon('sparkles')}调整贴纸</strong><span>拖动位置 ±15% · 旋转 ${rotation}°</span></div><div class="edit-rotation"><span>−12°</span><input type="range" min="-12" max="12" step="1" value="${rotation}" aria-label="贴纸旋转角度"><span>+12°</span></div><button type="button" class="btn btn-primary btn-small" data-finish-sticker-edit>完成</button>`;
    document.getElementById('app').appendChild(bar);
    const slider = bar.querySelector('input'); const label = bar.querySelector('.edit-bar-copy span');
    slider.oninput = () => { rec.sticker = rec.sticker || {}; rec.sticker.rotation = Number(slider.value); label.textContent = `拖动位置 ±15% · 旋转 ${slider.value}°`; const el = document.querySelector(`.cal-sticker[data-sticker-id="${CSS.escape(rec.id)}"] .food-sticker`); if (el) el.style.setProperty('--rot', `${slider.value}deg`); };
    slider.onchange = () => { store().save(); ui().announce(`贴纸旋转已调整为${slider.value}度`); };
    bar.querySelector('[data-finish-sticker-edit]').onclick = () => exitStickerEdit();
  }

  function bindStickerGestures(page) {
    const state = store().state; const edit = app().ui.stickerEdit;
    page.querySelectorAll('[data-cal-sticker]').forEach((wrap) => {
      const stickerId = wrap.dataset.stickerId; const date = wrap.dataset.date; const rec = state.records.find((r) => r.id === stickerId); if (!rec) return;
      const cell = wrap.closest('.cal-cell');
      let pressTimer = null, startX = 0, startY = 0, moved = false, dragging = false, dragStart = null;
      const clearPress = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } };
      wrap.addEventListener('contextmenu', (e) => { e.preventDefault(); enterStickerEdit(date, stickerId); });
      wrap.addEventListener('pointerdown', (e) => {
        if (e.button != null && e.button !== 0) return;
        startX = e.clientX; startY = e.clientY; moved = false; clearPress();
        const isEditingThis = edit && edit.date === date;
        if (isEditingThis) {
          dragging = true; dragStart = { x: e.clientX, y: e.clientY, ox: Number(rec.sticker && rec.sticker.offsetX) || 0, oy: Number(rec.sticker && rec.sticker.offsetY) || 0, w: cell.getBoundingClientRect().width };
          try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
          app().ui.stickerEdit.id = stickerId; syncEditBar();
          e.preventDefault();
        } else {
          pressTimer = setTimeout(() => {
            pressTimer = null;
            if (!moved) { enterStickerEdit(date, stickerId); ui().toast('进入贴纸编辑，可以拖动位置和调整旋转'); }
          }, 520);
        }
      });
      wrap.addEventListener('pointermove', (e) => {
        const dx0 = e.clientX - startX, dy0 = e.clientY - startY;
        if (!dragging) { if (Math.abs(dx0) > 7 || Math.abs(dy0) > 7) { moved = true; clearPress(); } return; }
        e.preventDefault(); moved = true;
        const maxOffset = dragStart.w * 0.15; const dx = dom().clamp(dragStart.ox + (e.clientX - dragStart.x), -maxOffset, maxOffset); const dy = dom().clamp(dragStart.oy + (e.clientY - dragStart.y), -maxOffset, maxOffset);
        wrap.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; wrap.dataset.dragX = dx; wrap.dataset.dragY = dy;
      });
      const endDrag = (e) => {
        clearPress();
        if (dragging) {
          dragging = false;
          rec.sticker = rec.sticker || {};
          if (wrap.dataset.dragX != null) rec.sticker.offsetX = Math.round(Number(wrap.dataset.dragX) * 10) / 10;
          if (wrap.dataset.dragY != null) rec.sticker.offsetY = Math.round(Number(wrap.dataset.dragY) * 10) / 10;
          store().save(); delete wrap.dataset.dragX; delete wrap.dataset.dragY;
          if (moved) { ui().announce('贴纸位置已保存'); e.preventDefault(); }
          return;
        }
        if (moved) return;
        if (edit && edit.date === date) { app().ui.stickerEdit.id = stickerId; syncEditBar(); }
        else { KD.meal.openDayDetail(date); }
      };
      wrap.addEventListener('pointerup', endDrag);
      wrap.addEventListener('pointercancel', () => { clearPress(); dragging = false; });
      wrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (edit && edit.date === date) { app().ui.stickerEdit.id = stickerId; syncEditBar(); } else { KD.meal.openDayDetail(date); } } });
    });
  }

  function shiftMonth(delta) {
    const [y, m] = app().ui.calendarMonth.split('-').map(Number); const d = new Date(y, m - 1 + delta, 1); app().ui.calendarMonth = `${d.getFullYear()}-${dom().pad(d.getMonth() + 1)}`; app().refresh();
  }

  const calendar = {
    render(root) {
      const state = store().state; const today = dom().dateKey(); const easy = !!state.settings.easyMode; const uiState = app().ui;
      if (!uiState.selectedDate) uiState.selectedDate = today;
      if (!uiState.calendarMonth) uiState.calendarMonth = today.slice(0, 7);
      const [year, month] = uiState.calendarMonth.split('-').map(Number);
      const selectedDate = uiState.selectedDate;
      root.innerHTML = `<div class="page calendar-page">
        <header class="page-header calendar-header"><div><div class="page-title-row"><h1>日历</h1><span class="pill pill-coral">手账舞台</span></div><p class="subtitle">${esc(dom().formatDate(today, 'full'))}</p></div><div class="header-actions"><button type="button" class="account-chip" data-account-chip data-auth-action="open-account" aria-label="账号">${KD.account ? KD.account.chipInner() : ''}</button><button type="button" class="icon-btn" data-open-settings aria-label="打开设置">${ui().icon('settings')}</button></div></header>
        ${renderTodayCard(state, today, easy)}
        ${renderCalendarGrid(state, year, month, today, selectedDate, easy)}
        ${renderSelectedPanel(state, selectedDate, today, easy)}
        <section class="monthly-banner card-yellow"><div class="monthly-banner-icon">${ui().icon('sparkles')}</div><div><strong>把这一页收进本月手账</strong><p>本地模板生成贴纸拼贴海报，默认不含体重与体型照片。</p></div><button type="button" class="btn btn-soft btn-small" data-month-poster>做海报</button></section>
      </div>`;

      const page = root.querySelector('.calendar-page');
      const toggleEasy = page.querySelector('[data-toggle-easy]'); toggleEasy.onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); app().refresh(); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
      page.querySelector('[data-add-today]').onclick = () => KD.meal.openAddMealModal({ date: today, planned: false });
      page.querySelector('[data-open-overview]').onclick = () => app().openTodayOverview();
      const goPlan = page.querySelector('[data-go-plan]'); if (goPlan) goPlan.onclick = () => app().switchTab('plan');
      page.querySelectorAll('[data-open-day]').forEach((btn) => { btn.onclick = () => KD.meal.openDayDetail(btn.dataset.openDay); });
      page.querySelector('[data-open-settings]').onclick = () => app().openSettings();
      page.querySelector('[data-month-prev]').onclick = () => shiftMonth(-1);
      page.querySelector('[data-month-next]').onclick = () => shiftMonth(1);
      page.querySelectorAll('[data-month-poster]').forEach((btn) => { btn.onclick = () => KD.meal.openMonthlyPoster(year, month); });
      page.querySelectorAll('[data-cal-add]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); const date = btn.dataset.calAdd; KD.meal.openAddMealModal({ date, planned: date > today, meal: dom().suggestMealByHour(new Date().getHours()) }); }; });
      page.querySelectorAll('.cal-cell[data-cal-day]').forEach((cell) => {
        cell.onclick = (e) => { if (e.target.closest('.cal-sticker') || e.target.closest('.cal-add') || e.target.closest('.cal-overflow')) return; app().ui.selectedDate = cell.dataset.calDay; app().refresh(); };
        cell.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === cell) { e.preventDefault(); app().ui.selectedDate = cell.dataset.calDay; app().refresh(); } };
      });
      page.querySelectorAll('[data-cal-overflow]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); KD.meal.openDayDetail(btn.dataset.calOverflow); }; });
      bindStickerGestures(page);
      page.querySelector('[data-selected-add]').onclick = () => KD.meal.openAddMealModal({ date: selectedDate, planned: selectedDate > today, meal: dom().suggestMealByHour(new Date().getHours()) });
      page.querySelectorAll('[data-water-manager]').forEach((btn) => { btn.onclick = () => KD.meal.openWaterModal(selectedDate); });
      page.querySelectorAll('[data-exercise-manager]').forEach((btn) => { btn.onclick = () => KD.meal.openExerciseModal(selectedDate); });
      page.querySelector('[data-food-search]').onclick = () => KD.meal.openFoodSearch(selectedDate);
      page.querySelectorAll('[data-water-quick]').forEach((btn) => { btn.onclick = () => KD.meal.quickAddWater(selectedDate, Number(btn.dataset.waterQuick)); });
      page.querySelector('[data-toggle-fasting]').onclick = () => {
        const cur = !!(store().state.fasting && store().state.fasting.enabled); store().state.fasting = cur ? { enabled: false } : { enabled: true, startedAt: new Date().toISOString() }; store().save(); app().refresh();
        ui().toast(cur ? '断食模式已关闭' : '断食模式已开启，只记录时间窗口，不会改变餐食与目标');
      };
      syncEditBar();
    },
    unmount() { const bar = document.getElementById('sticker-edit-bar'); if (bar) bar.remove(); },
    enterStickerEdit, exitStickerEdit
  };

  KD.tabs = KD.tabs || {}; KD.tabs.calendar = calendar;
})();

;
/* ---- trends.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  function rangeDates(days, today) { const dates = []; for (let i = days - 1; i >= 0; i -= 1) dates.push(dom().addDays(today, -i)); return dates; }
  function hasWater(state, date) { return Object.prototype.hasOwnProperty.call(state.waters || {}, date); }
  function recordDaysCount(state, dates) { return dates.filter((d) => dom().daySummary(state, d).actualCount > 0).length; }
  function avg(arr) { const nums = arr.filter((v) => v != null && Number.isFinite(Number(v))).map(Number); return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0; }

  function buildTrendData(state, dates) {
    const today = dom().dateKey(); const easy = !!state.settings.easyMode;
    const summaries = dates.map((d) => dom().daySummary(state, d));
    const records = summaries.filter((s) => s.actualCount > 0);
    const intake = dates.map((d, i) => summaries[i].actualCount > 0 ? summaries[i].actualKcal : null);
    const target = summaries.map((s) => s.target.target);
    const weightMap = new Map((state.weights || []).map((w) => [w.date, Number(w.kg)]));
    const weight = dates.map((d) => weightMap.has(d) ? weightMap.get(d) : null);
    const water = dates.map((d) => hasWater(state, d) ? Number(state.waters[d]) : null);
    const waterTargets = summaries.map((s) => s.waterGoal);
    const exKcal = dates.map((d, i) => summaries[i].exercises.length ? summaries[i].exerciseKcal : null);
    const exMin = dates.map((d, i) => summaries[i].exercises.length ? summaries[i].exerciseMin : null);
    const exRecordedKcal = exKcal.filter((v) => v != null); const exAvg = exRecordedKcal.length ? Math.round(exRecordedKcal.reduce((a, b) => a + b, 0) / exRecordedKcal.length) : 0;
    const p = records.reduce((s, x) => s + x.actualP, 0), c = records.reduce((s, x) => s + x.actualC, 0), f = records.reduce((s, x) => s + x.actualF, 0);
    const pe = p * 4, ce = c * 4, fe = f * 9; const totalE = pe + ce + fe;
    const macroData = totalE > 0 ? [
      { key: 'carb', label: '碳水', value: ce, color: '#e5c35c', sub: `日均 ${records.length ? Math.round(c / records.length * 10) / 10 : 0}g` },
      { key: 'protein', label: '蛋白质', value: pe, color: '#78b3a7', sub: `日均 ${records.length ? Math.round(p / records.length * 10) / 10 : 0}g` },
      { key: 'fat', label: '脂肪', value: fe, color: '#df8f7f', sub: `日均 ${records.length ? Math.round(f / records.length * 10) / 10 : 0}g` }
    ] : [];
    const anyData = summaries.some((s) => s.actualCount > 0 || s.exercises.length > 0 || hasWater(state, s.date));
    return { summaries, recordCount: records.length, intake, target, weight, water, waterTargets, exKcal, exMin, exAvg, macroData, anyData, easy };
  }

  function targetStepValues(state, dates) { return dates.map((d) => dom().getTarget(state, d).target); }

  function renderWeightCard(state, data, dates) {
    if (state.settings.hideWeight) return `<section class="card chart-card"><div class="chart-card-head"><div><span class="eyebrow">体重与身体观察</span><h2>体重趋势</h2></div><span class="pill pill-teal">${ui().icon('lock')}已隐藏</span></div><div class="easy-chart-note">${ui().icon('heart')}<div><strong>体重数值已按你的设置收起</strong><p>可以在轻松模式设置中随时恢复显示，其他记录不受影响。</p></div></div></section>`;
    const chart = ui().lineChart({ dates, series: [{ name: '体重', unit: 'kg', values: data.weight, color: '#78b3a7', width: 2.5 }], height: 166, pointStep: 33, emptyText: '这段时间还没有体重记录，想起时记一笔就好', ariaLabel: '体重趋势折线图' });
    return `<section class="card chart-card chart-interactive" data-metric="weight"><div class="chart-card-head"><div><span class="eyebrow">体重与摄入</span><h2>体重趋势</h2></div><span class="pill pill-teal">单位 kg</span></div>${chart}<p class="chart-footnote">体重会上下浮动，我们更关注两周以上的变化。</p></section>`;
  }

  function renderIntakeCard(state, data, dates, rangeLabel) {
    if (data.easy) return `<section class="card chart-card"><div class="chart-card-head"><div><span class="eyebrow">${esc(rangeLabel)} · 摄入与目标</span><h2>摄入目标趋势</h2></div></div><div class="easy-chart-note">${ui().icon('trends')}<div><strong>轻松模式中，热量与营养数值已收起</strong><p>贴纸、餐次、饮水、运动时长与记录天数都还在；关闭轻松模式后，这些图表会立即恢复。</p></div></div></section>`;
    const chart = ui().lineChart({ dates, series: [
      { name: '实际摄入', unit: 'kcal', values: data.intake, color: '#df8f7f', width: 2.8 },
      { name: '每日可摄入目标（快照）', unit: 'kcal', values: data.target, color: '#78b3a7', width: 2, dash: '6 5', dot: false }
    ], height: 188, pointStep: 33, legend: true, emptyText: '这段时间还没有餐食记录，贴一张今天的贴纸也可以', ariaLabel: '摄入与每日目标快照折线图' });
    return `<section class="card chart-card chart-interactive" data-metric="intake"><div class="chart-card-head"><div><span class="eyebrow">体重与摄入</span><h2>摄入与目标快照</h2></div><span class="pill pill-outline">未记录留白</span></div>${chart}<p class="chart-footnote">目标线读取每天生效的快照；计划调整只影响生效日及以后，不会改写历史。</p></section>`;
  }

  function renderMacroCard(state, data) {
    if (data.easy) return '';
    const content = ui().donutChart(data.macroData, `记录 ${data.recordCount} 天`, '供能占比', { note: data.recordCount < 2 ? '记录较少，仅供参考。' : '按 4 / 4 / 9 kcal 换算，统计周期内所有有记录日期的合计。' });
    return `<section class="card chart-card chart-interactive" data-metric="macro"><div class="chart-card-head"><div><span class="eyebrow">三大营养素占比</span><h2>供能结构</h2></div><span class="pill pill-yellow">4 / 4 / 9</span></div>${content}</section>`;
  }

  function renderWaterCard(state, data, dates) {
    const legend = `<span><i style="background:#d6a08e"></i>每日饮水</span><span><i class="dashed"></i>每日目标</span>`;
    const chart = ui().barChart({ dates, values: data.water, targetValues: data.waterTargets, color: '#d6a08e', targetColor: '#78b3a7', height: 174, barStep: 28, unit: 'ml', legend, axisFormat: (v) => `${Math.round(v / 1000 * 10) / 10}L`, formatValue: (v) => `${Math.round(v)}ml`, emptyText: '这段时间还没有饮水记录，喝一口也可以记一笔', ariaLabel: '饮水趋势柱状图' });
    return `<section class="card chart-card chart-interactive" data-metric="water"><div class="chart-card-head"><div><span class="eyebrow">饮水趋势</span><h2>今天喝水了吗</h2></div><span class="pill pill-teal">${ui().icon('drop')}目标线</span></div>${chart}<p class="chart-footnote">未记录显示为空心点，不按 0 处理。点击柱子查看当天饮水与目标。</p></section>`;
  }

  function renderExerciseCard(state, data, dates) {
    const easy = data.easy;
    if (easy) {
      const avgMin = data.exMin.filter((v) => v != null).length ? Math.round(data.exMin.filter((v) => v != null).reduce((a, b) => a + b, 0) / data.exMin.filter((v) => v != null).length) : 0;
      const chart = ui().barChart({ dates, values: data.exMin, targetValues: dates.map(() => avgMin || null), color: '#78b3a7', targetColor: '#c99a77', height: 174, barStep: 28, unit: '分钟', legend: '<span><i style="background:#78b3a7"></i>运动时长</span><span><i class="dashed"></i>有记录日均</span>', axisFormat: (v) => `${Math.round(v)}分`, formatValue: (v) => `${Math.round(v)} 分钟`, emptyText: '这段时间还没有运动记录，动一动之后再记也可以', ariaLabel: '轻松模式下的运动时长趋势柱状图' });
      return `<section class="card chart-card chart-interactive" data-metric="exerciseMin"><div class="chart-card-head"><div><span class="eyebrow">运动时长（数值隐藏模式）</span><h2>动过的那些时刻</h2></div><span class="pill pill-teal">保留时长</span></div>${chart}<p class="chart-footnote">轻松模式中隐藏运动消耗 kcal，运动时长图继续保留；关闭后恢复消耗估算图。</p></section>`;
    }
    const chart = ui().barChart({ dates, values: data.exKcal, targetValues: data.exAvg ? dates.map(() => data.exAvg) : null, color: '#d9b477', targetColor: '#78b3a7', height: 174, barStep: 28, unit: 'kcal', legend: '<span><i style="background:#d9b477"></i>运动消耗估算</span><span><i class="dashed"></i>有记录日均</span>', formatValue: (v) => `${Math.round(v)} kcal`, emptyText: '这段时间还没有运动记录，动一动之后再记也可以', ariaLabel: '运动消耗趋势柱状图' });
    return `<section class="card chart-card chart-interactive" data-metric="exerciseKcal"><div class="chart-card-head"><div><span class="eyebrow">运动消耗趋势</span><h2>动过的那些时刻</h2></div><span class="pill pill-yellow">估算</span></div>${chart}<p class="chart-footnote">运动消耗为估算，单独统计，不抵扣已摄入，也不改变每日目标。未记录日期留白。</p></section>`;
  }

  function openPointSheet(state, date, kind, sourceIndex) {
    const s = dom().daySummary(state, date); const easy = !!state.settings.easyMode;
    let label = '', value = '', targetText = '', note = '';
    if (kind === 'weight') { const w = (state.weights || []).find((x) => x.date === date); label = '体重记录'; value = w ? `${w.kg} kg` : '未记录'; note = '体重只是长期变化的一种参照，单日波动很常见。'; }
    else if (kind === 'intake') { label = '当日摄入'; value = s.actualCount ? `${s.actualKcal} kcal` : '未记录'; targetText = `当日目标快照 ${s.target.target} kcal`; note = s.actualCount ? '包含实际已吃的餐食；未确认预记不计入。' : '没有记录时显示为空白，不按 0 处理。'; }
    else if (kind === 'water') { label = '当日饮水'; value = hasWater(state, date) ? `${s.water} ml` : '未记录'; targetText = `饮水目标 ${s.waterGoal} ml`; note = '饮水目标不取热量目标，也不会抵扣摄入。'; }
    else if (kind === 'exerciseKcal') { label = '运动消耗估算'; value = s.exercises.length ? `${s.exerciseKcal} kcal` : '未记录'; targetText = s.exercises.length ? `${s.exercises.length} 条运动 · ${s.exerciseMin} 分钟` : ''; note = '运动消耗为估算，不抵扣摄入；没有记录时显示为空白。'; }
    else if (kind === 'exerciseMin') { label = '运动时长'; value = s.exercises.length ? `${s.exerciseMin} 分钟` : '未记录'; targetText = s.exercises.length ? s.exercises.map((e) => e.type).join('、') : ''; note = '轻松模式中保留运动时长，热量估算已收起。'; }
    else if (kind === 'macro') { label = '三大营养素供能占比'; value = s.actualCount ? dom().dominantType(s) .label : '未记录'; targetText = s.actualCount ? '详情见周期环形图与图例' : ''; note = '周期图按有记录日期的三大营养素克数合并计算。'; }
    const content = `<div class="point-sheet">
      <div class="point-sheet-main"><span class="eyebrow">${esc(dom().formatDate(date, 'full'))}</span><h3>${esc(label)}</h3><strong>${esc(value)}</strong>${targetText ? `<p>${esc(targetText)}</p>` : ''}</div>
      <p class="point-note">${esc(note)}</p>
      <div class="modal-actions"><button type="button" class="btn btn-soft" data-point-close>关闭</button><button type="button" class="btn btn-primary" data-point-go>查看当天贴纸${ui().icon('arrowRight')}</button></div>
    </div>`;
    ui().openModal({ title: '数据点详情', eyebrow: '趋势 · 日指标', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-point-close]').onclick = () => ui().closeModal();
      panel.querySelector('[data-point-go]').onclick = () => { ui().closeModal(true); app().goToDate(date, true); };
    }});
  }

  function roundRect(ctx, x, y, w, h, r) { const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }
  function buildWeeklyPoster(state, report, includeWeight = false) {
    const W = 900, H = 1160; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(1, '#f7dfd4'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let y = 26; y < H; y += 28) for (let x = 20 + (Math.floor(y / 28) % 2) * 14; x < W; x += 28) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 周报卡', 68, 78);
    ctx.fillStyle = '#493327'; ctx.font = '800 56px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('这一周的小手账', 66, 150);
    ctx.fillStyle = '#8f7466'; ctx.font = '500 22px "Microsoft YaHei", sans-serif'; ctx.fillText(`${dom().formatDate(report.start, 'short')} – ${dom().formatDate(report.end, 'short')}`, 68, 190);
    const cards = [['记录天数', `${report.recordDays} / 7`, '天'], ['贴纸总数', `${report.stickers}`, '枚'], ['饮水达标', `${report.waterGoalDays}`, '天'], ['运动记录', `${report.exerciseCount}`, '次']];
    cards.forEach(([label, val, unit], i) => { const x = 68 + (i % 2) * 390, y = 244 + Math.floor(i / 2) * 168; roundRect(ctx, x, y, 366, 142, 28); ctx.fillStyle = 'rgba(255,250,244,.86)'; ctx.fill(); ctx.strokeStyle = '#ead3c5'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#8f7466'; ctx.font = '600 20px "Microsoft YaHei", sans-serif'; ctx.fillText(label, x + 26, y + 42); ctx.fillStyle = '#493327'; ctx.font = '800 50px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(val, x + 26, y + 102); ctx.fillStyle = '#8f7466'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText(unit, x + 126, y + 100); });
    let y = 604; roundRect(ctx, 68, y, 764, 176, 28); ctx.fillStyle = 'rgba(255,250,244,.9)'; ctx.fill(); ctx.strokeStyle = '#ebd0c2'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c66f61'; ctx.font = '700 18px "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳的观察', 98, y + 44); ctx.fillStyle = '#5d4336'; ctx.font = '700 27px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(report.observation, 98, y + 94); if (includeWeight && report.weightTrend != null) { ctx.fillStyle = '#8f7466'; ctx.font = '500 20px "Microsoft YaHei", sans-serif'; ctx.fillText(`体重趋势：${report.weightTrend > 0 ? '+' : ''}${report.weightTrend} kg（仅本次主动勾选）`, 98, y + 140); } else { ctx.fillStyle = '#a38a7c'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('默认不展示体重；如需要可在分享前主动勾选。', 98, y + 140); }
    // mascot
    ctx.beginPath(); ctx.ellipse(674, 884, 110, 126, 0, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#7f5b4a'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#64483a'; ctx.beginPath(); ctx.arc(638, 866, 7, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(712, 866, 7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#64483a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(675, 892, 26, .15, Math.PI - .15); ctx.stroke(); ctx.fillStyle = '#f3a9a0'; ctx.globalAlpha = .65; ctx.beginPath(); ctx.ellipse(624, 894, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(726, 894, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#5d4336'; ctx.font = '700 25px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('每一枚贴纸都算数。', 70, 838);
    ctx.fillStyle = '#9b8172'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText('记录变化，不定义美丑。', 70, 1086); ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 832, 1086); ctx.textAlign = 'left';
    return canvas.toDataURL('image/png');
  }
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) { const chars = Array.from(String(text || '')); let line = '', lines = []; chars.forEach((ch) => { if (ctx.measureText(line + ch).width > maxWidth && line) { lines.push(line); line = ch; } else line += ch; }); if (line) lines.push(line); lines.slice(0, maxLines).forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight)); }

  function openWeeklyReport() {
    const state = store().state; const report = dom().buildWeeklyReport(state); const easy = !!state.settings.easyMode;
    if (!report.canDisplay) {
      const content = `<div class="state-empty weekly-empty">${ui().icon('calendar')}<h3>本周周报将在下周一生成</h3><p>${esc(dom().formatDate(report.start, 'short'))} 至 ${esc(dom().formatDate(report.end, 'short'))} 还没有足够的记录。先贴一张今天的贴纸，周报会自动把这一周收好。</p></div>`;
      ui().openModal({ title: '最近一份周报', eyebrow: '每周一 08:00 自动生成', className: 'modal-dialog', content }); return;
    }
    let posterUrl = buildWeeklyPoster(state, report, false);
    const content = `<div class="weekly-modal">
      <div class="weekly-summary-head"><div><span class="eyebrow">${esc(dom().formatDate(report.start, 'short'))} – ${esc(dom().formatDate(report.end, 'short'))}</span><h3>这一周的小手账</h3><p>${esc(report.observation)}</p></div><div class="weekly-egg"><img class="pet-mini" src="assets/pet.png" alt=""></div></div>
      <div class="stat-grid weekly-stat-grid"><div class="stat-box"><div class="stat-value">${report.recordDays}/7</div><div class="stat-label">记录天数</div></div><div class="stat-box"><div class="stat-value">${report.stickers}</div><div class="stat-label">贴纸总数</div></div><div class="stat-box"><div class="stat-value">${report.waterGoalDays}</div><div class="stat-label">饮水达标天</div></div></div>
      <div class="weekly-poster-preview"><img id="weekly-poster-img" src="${posterUrl}" alt="上周周报卡预览"></div>
      <label class="check-row weekly-weight-check"><input type="checkbox" id="weekly-include-weight" ${state.settings.hideWeight ? 'disabled' : ''}><span><strong>分享前包含体重趋势</strong><small>${state.settings.hideWeight ? '你在轻松模式中隐藏了体重，无法勾选。' : '默认不包含；只有主动勾选后，生成的分享图才会出现体重变化。'}</small></span></label>
      <div class="poster-actions"><button type="button" class="btn btn-soft" id="weekly-save">${ui().icon('download')}保存周报</button><button type="button" class="btn btn-primary" id="weekly-share">${ui().icon('share')}主动分享</button></div>
      <p class="tiny muted text-center">自动生成不等于自动发布。分享前会再次确认，不会上传到任何公开广场。</p>
    </div>`;
    ui().openModal({ title: '最近一份周报', eyebrow: '每周一 08:00 生成上周周报', className: 'modal-tall modal-weekly', content, onMount: (panel) => {
      const include = panel.querySelector('#weekly-include-weight'); const img = panel.querySelector('#weekly-poster-img');
      include.onchange = () => { posterUrl = buildWeeklyPoster(state, report, include.checked); img.src = posterUrl; };
      panel.querySelector('#weekly-save').onclick = () => { ui().downloadDataUrl(posterUrl, `壳壳日记_周报_${report.start}_${report.end}.png`); ui().toast('周报卡已保存到本地'); };
      panel.querySelector('#weekly-share').onclick = async () => {
        const ok = await ui().confirm({ title: '确认分享这张周报', message: include.checked ? '将包含贴纸统计、饮水/运动摘要与体重趋势。' : '将包含贴纸统计、饮水/运动摘要与壳壳观察，不包含体重与围度。', detail: '只有你点击确认后才会调用系统分享；不会自动发布到外部平台。', confirmText: '确认并分享', cancelText: '先不分享' });
        if (!ok) { openWeeklyReport(); return; }
        try {
          const blob = await (await fetch(posterUrl)).blob(); const file = new File([blob], `壳壳日记_周报_${report.start}_${report.end}.png`, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: '壳壳日记 · 周报卡' });
          else { ui().downloadDataUrl(posterUrl, file.name); ui().toast('已保存周报卡，可手动分享', { duration: 4200 }); }
        } catch (err) { if (!err || err.name !== 'AbortError') ui().toast('分享没有完成，周报仍保存在本地'); }
      };
    }});
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.trends = {
    render(root) {
      const state = store().state; const today = dom().dateKey(); const api = app().ui; const days = api.trendRange === 30 ? 30 : 7; const dates = rangeDates(days, today); const rangeLabel = days === 30 ? '近 30 天' : '近 7 天'; const data = buildTrendData(state, dates);
      const report = dom().buildWeeklyReport(state, today); const status = app().statusStrip('trends');
      const weeklyEntry = `<button type="button" class="weekly-entry" data-open-weekly><span class="weekly-entry-icon">${ui().icon('calendar')}</span><span class="weekly-entry-copy"><strong>上周周报${report.canDisplay ? '已经准备好啦' : '将在下周一生成'}</strong><small>${report.canDisplay ? `记录 ${report.recordDays}/7 天 · ${report.stickers} 枚贴纸 · 随时可查看` : '先记录几天，壳壳会帮你把这一周收好'}</small></span>${ui().icon('chevronRight')}</button>`;
      let body = '';
      if (!data.anyData) {
        body = `<section class="card empty-trend-card">${ui().emptyState('trends', '这段时间还没有记录', '贴一张今天的贴纸，过几天再回来看。')}</section>`;
      } else {
        body = renderWeightCard(state, data, dates) + renderIntakeCard(state, data, dates, rangeLabel) + renderMacroCard(state, data) + renderWaterCard(state, data, dates) + renderExerciseCard(state, data, dates);
      }
      root.innerHTML = `<div class="page trends-page">
        <header class="page-header"><div><div class="page-title-row"><h1>趋势</h1><span class="pill pill-teal">看见变化</span></div><p class="subtitle">把记录变成可读的变化，未记录的日子如实留白。</p></div><button type="button" class="icon-btn" data-open-weekly aria-label="查看最近一份周报">${ui().icon('calendar')}</button></header>
        ${status}
        <div class="trends-toolbar"><div class="segmented" role="tablist" aria-label="趋势时间范围"><button type="button" class="${days === 7 ? 'is-active' : ''}" data-trend-range="7" role="tab" aria-selected="${days === 7}">近 7 天</button><button type="button" class="${days === 30 ? 'is-active' : ''}" data-trend-range="30" role="tab" aria-selected="${days === 30}">近 30 天</button></div><span class="trends-range-caption">${esc(dom().formatDate(dates[0], 'short'))} – ${esc(dom().formatDate(today, 'short'))}</span></div>
        ${weeklyEntry}
        <div class="charts-stack">${body}</div>
      </div>`;
      const page = root.querySelector('.trends-page');
      const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-trend-range]').forEach((btn) => { btn.onclick = () => { api.trendRange = Number(btn.dataset.trendRange) === 30 ? 30 : 7; app().refresh(); }; });
      page.querySelectorAll('[data-open-weekly]').forEach((btn) => { btn.onclick = () => openWeeklyReport(); });
      page.querySelectorAll('.chart-interactive').forEach((card) => {
        const kind = card.dataset.metric;
        card.addEventListener('click', (e) => {
          const point = e.target.closest('[data-index]'); const bar = e.target.closest('[data-bar-index]');
          if (point) { const idx = Number(point.dataset.index); if (dates[idx]) openPointSheet(state, dates[idx], kind, idx); return; }
          if (bar) { const idx = Number(bar.dataset.barIndex); if (dates[idx]) openPointSheet(state, dates[idx], kind, idx); return; }
          const svg = e.target.closest('.chart-svg'); if (!svg || !dates.length) return;
          const rect = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; if (!rect.width || !vb || !vb.width) return;
          const x = (e.clientX - rect.left) * (vb.width / rect.width); if (x < 34 || x > vb.width - 12) return;
          const isBar = ['water', 'exerciseKcal', 'exerciseMin'].includes(kind); let idx;
          if (isBar) { const slot = (vb.width - 34 - 12) / dates.length; idx = Math.floor((x - 34) / slot); }
          else idx = Math.round((x - 34) / (vb.width - 34 - 12) * (dates.length - 1));
          idx = dom().clamp(idx, 0, dates.length - 1); openPointSheet(state, dates[idx], kind, idx);
        });
        card.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const point = e.target.closest('[data-index]'); const bar = e.target.closest('[data-bar-index]'); if (point) { e.preventDefault(); openPointSheet(state, dates[Number(point.dataset.index)], kind); } else if (bar) { e.preventDefault(); openPointSheet(state, dates[Number(bar.dataset.barIndex)], kind); } });
      });
    }
  };
  KD.tabs.trends.openWeeklyReport = openWeeklyReport;
})();

;
/* ---- recipes.js ---- */
﻿(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  function safeForm(state) {
    return (state.plan && state.plan.form) || { tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], kitchen: '有完整厨房', budget: '不想设置', takeoutFreq: '说不清' };
  }
  function budgetTier(text) { return { '30 元以内': 1, '31 至 60 元': 2, '61 至 100 元': 3, '100 元以上': 4 }[text] || 4; }
  function noKitchen(kitchen) { return ['无厨房只能加热', '完全不做饭'].includes(kitchen); }
  function todayPlanContext(state) {
    const today = dom().dateKey(); const gap = dom().getGap(state, today); const form = safeForm(state); const target = gap.summary.target;
    const remaining = Number(gap.summary.target.target) - gap.summary.actualKcal - gap.summary.plannedKcal;
    const lightMode = remaining < 220; const nextMeal = gap.nextMeal; const share = (D.mealMeta[nextMeal] || {}).defaultShare || 0.25;
    const mealBudget = lightMode ? Math.max(180, remaining > 0 ? remaining : 280) : Math.max(260, remaining * share);
    return { today, gap, form, target, remaining, lightMode, nextMeal, mealBudget };
  }
  function scoreRecipe(recipe, ctx, easy, state) {
    const nut = dom().recipeNutrition(recipe, 1); const form = ctx.form; const reasons = []; let score = 0;
    const kcalFit = 1 - dom().clamp(Math.abs(nut.kcal - ctx.mealBudget) / Math.max(ctx.mealBudget, 360), 0, 1); score += kcalFit * 35;
    const pGap = ctx.gap.pGap;
    const proteinFit = pGap > 12 ? dom().clamp(nut.p / Math.max(pGap * 0.65, 22), 0, 1) : dom().clamp(1 - Math.abs(nut.p - Math.max(18, ctx.target.protein * 0.28)) / 45, 0, 1);
    score += proteinFit * 30;
    const tastePref = form.tastes || ['都可以']; const tasteHit = tastePref.includes('都可以') ? 0.6 : (tastePref.some((t) => (recipe.tastes || []).includes(t)) ? 1 : 0.2); score += tasteHit * 15;
    const noCook = !!recipe.noCook; const kitchenNeed = noKitchen(form.kitchen);
    if (kitchenNeed) score += noCook ? 10 : -12; else score += recipe.time <= 20 ? 8 : (recipe.time <= 30 ? 5 : 2);
    const bTier = budgetTier(form.budget); score += recipe.costTier <= bTier ? 10 : Math.max(0, 10 - (recipe.costTier - bTier) * 4);
    if (ctx.lightMode) { if (nut.kcal <= 380) score += 18; if (nut.p >= 20) score += 8; if ((recipe.tags || []).some((t) => /蔬菜|素食|免开火/.test(t))) score += 6; }
    if (state.settings.hideWeight || state.settings.easyMode) { /* scoring unchanged; only labels change */ }
    if (easy) {
      if (kitchenNeed && noCook) reasons.push('不用开火');
      if (recipe.time <= 15) reasons.push('很快就能准备好');
      if (nut.p >= 22) reasons.push('蛋白质多一点');
      if ((recipe.tags || []).some((t) => /素食|蔬菜/.test(t)) || recipe.ingredients.some((it) => { const f = dom().getFood(it.foodId); return f && f.category === '蔬菜'; })) reasons.push('蔬菜多一点');
      if (ctx.lightMode) reasons.push('小份也舒服'); else reasons.push('适合现在吃');
    } else {
      if (ctx.lightMode) reasons.push(nut.kcal <= 380 ? `今天已经很充实，这一份约 ${nut.kcal} kcal，小份清淡一点` : '今天已经很充实，下一份可以选小份、清淡一点的');
      else reasons.push(`约 ${nut.kcal} kcal，适合${D.mealMeta[ctx.nextMeal].label}`);
      if (pGap > 10 && nut.p >= 18) reasons.push(`蛋白质约 ${nut.p}g，帮你补齐今天的缺口`);
      if (noCook) reasons.push(`免开火，${recipe.time} 分钟`);
      else if (recipe.time <= 20) reasons.push(`${recipe.time} 分钟就能端上桌`);
      if (form.tastes && !form.tastes.includes('都可以') && form.tastes.some((t) => recipe.tastes.includes(t))) reasons.push(`合你的${form.tastes.find((t) => recipe.tastes.includes(t))}口味`);
    }
    return { recipe, nut, score, reasons: reasons.slice(0, 2) };
  }
  function rankedRecipes(state) {
    const ctx = todayPlanContext(state); const easy = !!state.settings.easyMode; const form = ctx.form;
    let allowed = D.recipes.filter((r) => dom().recipeAllowed(r, form));
    if (noKitchen(form.kitchen) && allowed.some((r) => r.noCook)) allowed = allowed.filter((r) => r.noCook);
    const ranked = allowed.map((r) => scoreRecipe(r, ctx, easy, state)).sort((a, b) => b.score - a.score);
    return { ranked, ctx, allowedCount: allowed.length };
  }
  function reasonHtml(reasons) { return reasons.map((r) => `<span class="recommend-reason">${esc(r)}</span>`).join(''); }
  function recipeVisual(recipe, cls = '') { return `<div class="recipe-visual ${cls}" style="--recipe-color:${recipe.color}"><span class="recipe-emoji">${esc(recipe.emoji)}</span><span class="recipe-visual-tape"></span></div>`; }
  function recommendedCard(item, easy) {
    const r = item.recipe;
    return `<article class="recommend-card card" data-recommend-id="${esc(r.id)}">
      ${recipeVisual(r)}
      <div class="recommend-body"><div class="recommend-top"><h3>${esc(r.name)}</h3><span class="recommend-time">${ui().icon('clock')}${r.time} 分钟</span></div><div class="recommend-reasons">${reasonHtml(item.reasons)}</div><div class="recommend-bottom"><div class="recommend-tags"><span class="pill pill-soft">${r.noCook ? '免开火' : `${r.cookware.slice(0, 1).join('')}`}</span><button type="button" class="link-btn" data-open-recipe="${esc(r.id)}">看做法</button></div><button type="button" class="btn btn-primary btn-small" data-add-recipe="${esc(r.id)}">加入今日</button></div></div>
    </article>`;
  }
  function libraryCard(recipe, easy) {
    return `<button type="button" class="library-card card" data-open-recipe="${esc(recipe.id)}">
      ${recipeVisual(recipe)}
      <div class="library-card-body"><h3>${esc(recipe.name)}</h3><p>${esc(recipe.tags.slice(0, 2).join(' · '))}</p><span>${ui().icon('clock')}${recipe.time} 分钟${recipe.noCook ? ' · 免开火' : ''}</span></div>
    </button>`;
  }

  function openRecipeDetail(recipeId) {
    let portions = 1; const state = store().state; const easy = !!state.settings.easyMode; const form = safeForm(state); const recipe = dom().getRecipe(recipeId); if (!recipe) return;
    const paint = (panel) => {
      const nut = dom().recipeNutrition(recipe, portions); const fav = (state.favoriteRecipes || []).includes(recipe.id); const allergens = recipe.allergens || []; const restricted = (form.restrictions || []).some((r) => r === '素食' && !recipe.vegetarian || r === '不吃辣' && recipe.spicy);
      panel.querySelector('.modal-body').innerHTML = `<div class="recipe-detail">
        <div class="recipe-detail-hero" style="--recipe-color:${recipe.color}"><span class="recipe-detail-emoji">${esc(recipe.emoji)}</span><div><span class="eyebrow">${esc(recipe.tags.join(' · '))}</span><h3>${esc(recipe.name)}</h3><p>${esc(recipe.desc)}</p><div class="recipe-meta-row"><span>${ui().icon('clock')}${recipe.time} 分钟</span><span>${ui().icon('recipes')}${recipe.cookware.length ? recipe.cookware.join(' / ') : '不用开火'}</span><span>${recipe.costTier <= 2 ? '日常价格' : (recipe.costTier === 3 ? '价格适中' : '价格稍高')}</span></div></div></div>
        ${(allergens.length || restricted) ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>${restricted ? '包含你的忌口项或饮食禁忌，可以看看同页其他食谱。' : `含 ${allergens.join('、')}，如你已过敏请换一道。`}</span></div>` : ''}
        <div class="recipe-portion-row"><div><strong>份量</strong><span>食材克数与营养会一起变化</span></div><div class="segmented">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="${portions === p ? 'is-active' : ''}" data-detail-portion="${p}">${p} 份</button>`).join('')}</div></div>
        <section class="recipe-detail-section"><div class="section-head"><h3>食材</h3><span class="tiny muted">${portions} 份</span></div><div class="ingredient-list">${recipe.ingredients.map((it) => { const f = dom().getFood(it.foodId); return `<div class="ingredient-row"><span>${esc(f.emoji)}</span><strong>${esc(f.name)}</strong><em>${Math.round(it.grams * portions)}g</em></div>`; }).join('')}${recipe.oil ? `<div class="ingredient-row"><span>🫗</span><strong>本餐用油</strong><em>${Math.round(recipe.oil * portions)}g</em></div>` : ''}</div></section>
        <section class="recipe-detail-section"><div class="section-head"><h3>做法</h3><span class="tiny muted">${recipe.cookware.length ? recipe.cookware.join(' · ') : '免开火'}</span></div><ol class="recipe-steps">${recipe.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>
        ${easy ? `<div class="draft-easy-note"><span class="easy-badge">轻松模式中</span><p>热量、营养素与剩余量文案已收起；食材、做法、份数与一键加入都保留。</p></div>` : `<div class="recipe-nutrition-summary"><div><span>这一份</span><strong>${nut.kcal} <small>kcal</small></strong></div><div class="macro-row"><div class="macro-item protein"><span class="macro-label">蛋白质</span><strong class="macro-value">${nut.p}g</strong></div><div class="macro-item carb"><span class="macro-label">碳水</span><strong class="macro-value">${nut.c}g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪</span><strong class="macro-value">${nut.f}g</strong></div></div></div>`}
      </div>`;
      panel.querySelector('.modal-footer').innerHTML = `<button type="button" class="btn ${fav ? 'btn-teal' : 'btn-soft'}" data-recipe-fav>${ui().icon('heart')}${fav ? '已收藏' : '收藏'}</button><button type="button" class="btn btn-primary" data-recipe-add>${ui().icon('plus')}加入今日</button>`;
      panel.querySelectorAll('[data-detail-portion]').forEach((btn) => { btn.onclick = () => { portions = Number(btn.dataset.detailPortion); paint(panel); }; });
      panel.querySelector('[data-recipe-fav]').onclick = () => { state.favoriteRecipes = state.favoriteRecipes || []; const idx = state.favoriteRecipes.indexOf(recipe.id); if (idx >= 0) state.favoriteRecipes.splice(idx, 1); else state.favoriteRecipes.push(recipe.id); store().save(); paint(panel); ui().toast(idx >= 0 ? '已取消收藏' : '已收藏这道食谱'); };
      panel.querySelector('[data-recipe-add]').onclick = () => openRecipeAddModal(recipe.id, portions);
    };
    ui().openModal({ title: recipe.name, eyebrow: '食谱详情', className: 'modal-tall modal-recipe-detail', content: `<div class="recipe-detail"></div>`, footer: '<button class="btn btn-soft">收藏</button><button class="btn btn-primary">加入今日</button>', onMount: paint });
  }

  function openRecipeAddModal(recipeId, initialPortions = 1) {
    const recipe = dom().getRecipe(recipeId); if (!recipe) return; const state = store().state; const easy = !!state.settings.easyMode; const today = dom().dateKey();
    const draft = { recipe, date: today, meal: dom().suggestMealByHour(new Date().getHours()), portions: initialPortions, grams: recipe.ingredients.map((it) => Math.round(it.grams * initialPortions)), oil: Math.round((recipe.oil || 0) * initialPortions) };
    const calcDraft = () => {
      let kcal = 0, p = 0, c = 0, f = 0;
      recipe.ingredients.forEach((it, idx) => { const food = dom().getFood(it.foodId); if (!food) return; const n = dom().foodNutrition(food, Number(draft.grams[idx]) || 0); kcal += n.kcal; p += n.p; c += n.c; f += n.f; });
      kcal += (Number(draft.oil) || 0) * 9; f += Number(draft.oil) || 0; return { kcal: Math.round(kcal), p: Math.round(p * 10) / 10, c: Math.round(c * 10) / 10, f: Math.round(f * 10) / 10 };
    };
    const paint = (panel) => {
      const nut = calcDraft(); const maxDate = dom().addDays(today, 7); const planned = draft.date > today; const s = dom().daySummary(state, draft.date); const recKcal = planned ? 0 : nut.kcal; const afterKcal = s.actualKcal + recKcal; const dup = (state.records || []).some((r) => r.recipeId === recipe.id && r.date === draft.date);
      const impact = easy ? '加入后更接近今天的节奏' : (planned ? `会先作为待确认预记保存，不计入 ${dom().formatDate(draft.date, 'short')} 的已摄入` : `加入后今日约 ${Math.round(afterKcal)} kcal，蛋白质 +${nut.p}g（当日目标 ${s.target.target} kcal）`);
      const allergens = (recipe.allergens || []); const form = safeForm(state); const conflict = allergens.some((a) => [...(form.allergens || []), ...(form.customAllergens || [])].some((x) => dom().allergenMatches({ name: a, aliases: [], allergens: [a], tags: [] }, x)));
      panel.querySelector('.modal-body').innerHTML = `<div class="recipe-add-modal">
        <div class="recipe-add-head">${recipeVisual(recipe, 'small')}<div><span class="eyebrow">一键加入当日记录</span><h3>${esc(recipe.name)}</h3><p>${esc(recipe.desc)}</p></div></div>
        ${dup ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>今天已经加过一次，要再加一份吗？壳壳不会拦你，只是先告诉你一声。</span></div>` : ''}
        ${conflict ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>这道食谱含你的过敏原 ${esc(allergens.join('、'))}，建议换一道；如果你确认仍要记录，也可以继续。</span></div>` : ''}
        <section class="draft-section"><div class="draft-section-head"><div><h3>份数与食材克数</h3><p>选份数，或直接改下面任一食材克数</p></div></div><div class="segmented wide">${[0.5, 1, 1.5, 2].map((p) => `<button type="button" class="${draft.portions === p ? 'is-active' : ''}" data-add-portion="${p}">${p} 份</button>`).join('')}</div><div class="ingredient-edit-list">${recipe.ingredients.map((it, idx) => { const f = dom().getFood(it.foodId); return `<label class="ingredient-edit-row"><span>${esc(f.emoji)} ${esc(f.name)}</span><span><input type="number" min="0" max="1000" step="5" value="${draft.grams[idx]}" data-ingredient-grams="${idx}"><em>g</em></span></label>`; }).join('')}</div>${recipe.oil ? `<label class="field form-row"><span class="field-label">本餐用油</span><div class="input-group"><input class="input" id="recipe-add-oil" type="number" min="0" max="30" value="${draft.oil}"><span class="input-suffix">g（替换食谱基准用油）</span></div></label>` : ''}</section>
        <section class="draft-section"><div class="draft-section-head"><div><h3>加到哪一天</h3><p>默认按当前时间推断餐次，可修改</p></div></div><div class="chip-row">${Object.keys(D.mealMeta).map((k) => `<button type="button" class="chip tiny-chip ${draft.meal === k ? 'is-selected' : ''}" data-add-meal="${k}">${D.mealMeta[k].icon} ${D.mealMeta[k].label}</button>`).join('')}</div><div class="draft-date-row"><label class="field"><span class="field-label">日期</span><input class="input" id="recipe-add-date" type="date" value="${draft.date}" max="${maxDate}"></label></div>${planned ? `<div class="helper-banner warm">${ui().icon('clock')}<span>明天或未来日期会按预记保存：虚线贴纸 + 小时钟，不计入今天的已摄入。</span></div>` : ''}</section>
        <section class="draft-final-summary recipe-impact"><span class="eyebrow">加入后的影响</span><p>${esc(impact)}</p>${easy ? '' : `<div class="draft-summary-macros"><span>蛋白质 +${nut.p}g</span><span>碳水 ${nut.c}g</span><span>脂肪 ${nut.f}g</span></div>`}</section>
        <div class="draft-actions"><button type="button" class="btn btn-ghost" data-recipe-add-cancel>再看看</button><button type="button" class="btn btn-primary" data-recipe-add-save>${ui().icon('check')}${dup ? '再加一份' : (planned ? '预记到这天' : '加入今日')}</button></div>
      </div>`;
      panel.querySelectorAll('[data-add-portion]').forEach((btn) => { btn.onclick = () => { draft.portions = Number(btn.dataset.addPortion); draft.grams = recipe.ingredients.map((it) => Math.round(it.grams * draft.portions)); draft.oil = Math.round((recipe.oil || 0) * draft.portions); paint(panel); }; });
      panel.querySelectorAll('[data-ingredient-grams]').forEach((input) => { input.onchange = () => { const idx = Number(input.dataset.ingredientGrams); draft.grams[idx] = dom().clamp(Math.round(Number(input.value) || 0), 0, 1000); draft.portions = null; paint(panel); }; });
      const oilInput = panel.querySelector('#recipe-add-oil'); if (oilInput) oilInput.onchange = () => { draft.oil = dom().clamp(Math.round(Number(oilInput.value) || 0), 0, 30); paint(panel); };
      panel.querySelectorAll('[data-add-meal]').forEach((btn) => { btn.onclick = () => { draft.meal = btn.dataset.addMeal; paint(panel); }; });
      panel.querySelector('#recipe-add-date').onchange = (e) => { if (!e.target.value || e.target.value > maxDate) { ui().toast('最多可以选择未来 7 天'); return; } draft.date = e.target.value; paint(panel); };
      panel.querySelector('[data-recipe-add-cancel]').onclick = () => ui().closeModal();
      panel.querySelector('[data-recipe-add-save]').onclick = () => {
        const isPlanned = draft.date > today; const specs = recipe.ingredients.map((it, idx) => ({ foodId: it.foodId, grams: draft.grams[idx], estimated: false })).filter((it) => it.grams > 0);
        if (!specs.length) { ui().toast('至少保留一种食材再保存'); return; }
        const rec = store().buildRecord(specs, { date: draft.date, meal: draft.meal, status: isPlanned ? 'planned' : 'actual', source: 'recipe', oil: recipe.oil ? draft.oil : 0, coverEmoji: recipe.emoji, coverColor: recipe.color, note: recipe.name });
        rec.recipeId = recipe.id; rec.recipeName = recipe.name; rec.portions = draft.portions || 1;
        store().addRecord(rec); ui().closeModal(true); if (KD.app.setSelectedDate) KD.app.setSelectedDate(rec.date); if (KD.app.refresh) KD.app.refresh(); if (KD.app.pulseEgg) KD.app.pulseEgg('recorded'); if (KD.app.evaluateAdaptive) KD.app.evaluateAdaptive();
        ui().toast(isPlanned ? '预记已经贴到日历' : '已贴到日历', { actionText: '撤销', duration: 5000, onAction: () => { store().deleteRecord(rec.id); if (KD.app.refresh) KD.app.refresh(); if (KD.app.evaluateAdaptive) KD.app.evaluateAdaptive(); ui().announce('已撤销加入食谱'); } });
        ui().announce('已加入当日记录并生成一枚贴纸');
      };
    };
    ui().openModal({ title: '加入今日记录', eyebrow: '确认份数与餐次', className: 'modal-tall modal-recipe-add', content: '<div class="recipe-add-modal"></div>', onMount: paint });
  }

  function openAllergenSettings() { ui().closeModal(true); app().ui.openPlanPrefs = true; app().switchTab('plan'); }

  KD.tabs = KD.tabs || {};
  KD.tabs.recipes = {
    render(root) {
      const state = store().state; const easy = !!state.settings.easyMode; const status = app().statusStrip('recipes'); const { ranked, ctx } = rankedRecipes(state);
      const batch = Math.max(0, Number(app().ui.recipeBatch) || 0); const maxBatch = Math.max(1, Math.ceil(ranked.length / 3)); const safeBatch = Math.min(batch, maxBatch - 1); app().ui.recipeBatch = safeBatch;
      const current = ranked.slice(safeBatch * 3, safeBatch * 3 + 3); const nextBatchDisabled = safeBatch >= maxBatch - 1;
      const isMaintenance = ctx.target.source === 'maintenance';
      const recommendationHtml = ranked.length === 0
        ? `<div class="state-empty recipe-empty">${ui().icon('recipes')}<h3>按你的过敏设置，当前没有合适的食谱</h3><p>过敏原会被硬过滤，壳壳不会拿含过敏原的替代品来凑数。</p><div class="empty-actions"><button type="button" class="btn btn-soft btn-small" data-allergen-settings>查看过敏设置</button><button type="button" class="btn btn-primary btn-small" data-search-other>搜索其他食谱</button></div></div>`
        : `<div class="recommend-strip" aria-label="今天适合吃推荐">${current.map((item) => recommendedCard(item, easy)).join('')}</div>`;
      const categories = ['全部', '快手', '高蛋白', '免开火', '素食', '家常', '早餐'];
      const libCategory = app().ui.recipeCategory || '全部'; const libQuery = String(app().ui.recipeQuery || '').trim().toLowerCase();
      const libRecipes = D.recipes.filter((r) => {
        if (libCategory !== '全部' && !(r.tags || []).includes(libCategory)) return false;
        if (!libQuery) return true;
        return [r.name, r.desc, ...(r.tags || []), ...(r.ingredients || []).map((it) => (dom().getFood(it.foodId) || {}).name || '')].join(' ').toLowerCase().includes(libQuery);
      });
      root.innerHTML = `<div class="page recipes-page">
        <header class="page-header"><div><div class="page-title-row"><h1>食谱</h1><span class="pill pill-green">下一餐灵感</span></div><p class="subtitle">按今天的缺口、偏好与厨房条件，找到吃得上的那一餐。</p></div><button type="button" class="icon-btn" data-allergen-settings aria-label="查看过敏设置">${ui().icon('settings')}</button></header>
        ${status}
        ${isMaintenance ? `<div class="helper-banner warm plan-hint-banner">${ui().icon('leaf')}<span>还没有正式目标，先按维持估算推荐；去计划页生成一周计划会更合适。</span><button type="button" class="link-btn" data-go-plan>去计划页${ui().icon('chevronRight')}</button></div>` : ''}
        <section class="recommend-section"><div class="section-head"><div><h2>今天适合吃</h2><p>${easy ? '轻松模式中，用定性理由帮你选' : `按${D.mealMeta[ctx.nextMeal].label}的可用额度与今天的营养缺口匹配`}</p></div><button type="button" class="btn btn-soft btn-tiny" data-next-batch ${nextBatchDisabled ? 'disabled' : ''}>${ui().icon('sparkles')}${nextBatchDisabled ? '已看过这一批' : '换一批'}</button></div>${recommendationHtml}</section>
        <section class="library-section"><div class="section-head"><div><h2>食谱库</h2><p>${libRecipes.length} 道食谱 · 可按分类与关键词慢慢选</p></div></div>
          <div class="search-box recipe-search">${ui().icon('search')}<input type="search" id="recipe-library-search" placeholder="搜食谱名、食材或标签…" value="${esc(app().ui.recipeQuery || '')}" autocomplete="off" aria-label="搜索食谱库"></div>
          <div class="chip-row library-cats">${categories.map((c) => `<button type="button" class="chip tiny-chip ${libCategory === c ? 'is-selected teal' : ''}" data-recipe-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <div class="recipe-library-grid">${libRecipes.length ? libRecipes.map((r) => libraryCard(r, easy)).join('') : `<div class="state-empty small-empty">${ui().icon('recipes')}<h3>没有找到匹配的食谱</h3><p>换个关键词，或切回“全部”看看。</p></div>`}</div>
        </section>
      </div>`;
      const page = root.querySelector('.recipes-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-allergen-settings]').forEach((btn) => { btn.onclick = () => openAllergenSettings(); });
      page.querySelectorAll('[data-go-plan]').forEach((btn) => { btn.onclick = () => app().switchTab('plan'); });
      const next = page.querySelector('[data-next-batch]'); if (next) next.onclick = () => { if (nextBatchDisabled) { ui().toast('今天适合吃的已经都看过了，去食谱库慢慢选吧'); return; } app().ui.recipeBatch = safeBatch + 1; app().refresh(); };
      page.querySelectorAll('[data-open-recipe]').forEach((btn) => { btn.onclick = () => openRecipeDetail(btn.dataset.openRecipe); });
      page.querySelectorAll('[data-add-recipe]').forEach((btn) => { btn.onclick = () => openRecipeAddModal(btn.dataset.addRecipe, 1); });
      const searchOther = page.querySelector('[data-search-other]'); if (searchOther) searchOther.onclick = () => { app().ui.recipeCategory = '全部'; app().ui.recipeQuery = ''; app().refresh(); setTimeout(() => { const s = document.getElementById('recipe-library-search'); if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'center' }); s.focus(); } }, 50); };
      const libSearch = page.querySelector('#recipe-library-search'); if (libSearch) libSearch.oninput = () => { app().ui.recipeQuery = libSearch.value; window.clearTimeout(KD.tabs.recipes._timer); KD.tabs.recipes._timer = window.setTimeout(() => { app().refresh({ keepFocus: '#recipe-library-search' }); }, 260); };
      page.querySelectorAll('[data-recipe-cat]').forEach((btn) => { btn.onclick = () => { app().ui.recipeCategory = btn.dataset.recipeCat; app().refresh(); }; });
    }
  };
})();

;
/* ---- plan.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);

  const OPTIONS = {
    sex: [['female', '女性'], ['male', '男性'], ['unknown', '不愿透露']],
    activity: [['sedentary', '久坐少动'], ['light', '轻度活动'], ['moderate', '中度活动'], ['active', '高度活动'], ['very_active', '体力工作 / 高强度']],
    intensity: [['gentle', '温和起步'], ['steady', '稳步推进'], ['focused', '更紧凑一些']],
    tastes: ['喜辣', '喜甜', '喜酸', '清淡', '咸鲜', '都可以'],
    allergens: ['花生', '坚果', '牛奶', '鸡蛋', '小麦', '大豆', '海鲜'],
    restrictions: ['不吃辣', '不吃香菜', '不吃动物内脏', '素食'],
    takeout: ['几乎不', '每周 1 至 2 次', '每周 3 至 5 次', '几乎每天', '说不清'],
    kitchen: ['有完整厨房', '小厨房或共享厨房', '无厨房只能加热', '完全不做饭'],
    budget: ['30 元以内', '31 至 60 元', '61 至 100 元', '100 元以上', '不想设置'],
    exercise: ['居家无器械', '健身房', '户外场地', '办公室碎片时间', '暂时不运动'],
    health: [['none', '以上都没有'], ['pregnant', '孕期或哺乳期'], ['minor', '未成年人'], ['underweight', '体重过低'], ['chronic', '慢性病'], ['eating_disorder', '有进食障碍史']]
  };
  const mealDisplayOrder = ['breakfast', 'lunch', 'dinner', 'snack'];

  function optionLabel(list, value) { const found = list.find((x) => (Array.isArray(x) ? x[0] : x) === value); return Array.isArray(found) ? found[1] : (found || value || ''); }
  function effectiveGap(plan) { return Math.max(0, Number(plan.deficit) || (plan.tdee - plan.target) || 0); }

  function renderAlternativeCard(alt, easy) {
    const kcalText = easy ? '估算区间已收起' : `约 ${alt.kcalRange[0]} 至 ${alt.kcalRange[1]} kcal`;
    const proteinText = easy ? '' : ` · 蛋白质约 ${alt.proteinRange[0]} 至 ${alt.proteinRange[1]}g`;
    return `<article class="alternative-card"><div class="alternative-head"><span class="pill ${alt.kind === '便利店' ? 'pill-teal' : 'pill-coral'}">${esc(alt.kind)}</span><strong>${esc(alt.name)}</strong></div><p>${esc(alt.tip)}</p><div class="alternative-bottom"><span class="pill pill-outline">外食估算，仅供参考</span><small>${kcalText}${proteinText}</small></div></article>`;
  }
  function renderTakeoutToday(plan, easy) {
    const alts = [].concat((plan.alternatives && plan.alternatives.lunch) || [], (plan.alternatives && plan.alternatives.dinner) || []);
    if (!alts.length) return '';
    return `<section class="takeout-today card-teal"><div class="section-head"><div><span class="eyebrow">今天点外卖怎么选</span><h2>先看今天不费力的选择</h2><p>外卖频率高时，把可执行的备选放在首屏，不绑定任何品牌。</p></div><span class="pill pill-teal">${ui().icon('recipes')}外食估算</span></div><div class="takeout-today-list">${alts.slice(0, 2).map((a) => renderAlternativeCard(a, easy)).join('')}</div><p class="tiny muted">外卖请自行确认配料与过敏原；估算值可在记餐后自行修改克数与油量。</p></section>`;
  }

  function renderPlanMetrics(plan, easy) {
    if (easy) return `<div class="easy-plan-metrics"><span class="easy-badge">轻松模式中</span><div><strong>热量、TDEE、缺口与三大营养素目标都已收起</strong><p>餐次结构、食材名称、食材克数与计划份量仍可使用；计划自适应仍在后台守护节奏，提示会使用定性文案。</p></div></div>`;
    const gap = effectiveGap(plan);
    const gapNote = gap <= 0 ? (plan.floorApplied ? '当前以底线保护为先，暂不制造缺口' : '先保证吃够底线，暂不设置缺口') : 'TDEE 减去每日可摄入目标';
    return `<div class="plan-metrics">
      <div class="plan-metric"><span class="metric-label">每日总消耗（估算）</span><strong>${plan.tdee} <small>kcal</small></strong><p>这是身体一天消耗的估算，不是你要吃的量</p></div>
      <div class="plan-metric is-target"><span class="metric-label">每日可摄入目标${plan.floorApplied ? '<em class="pill pill-yellow">底线保护</em>' : ''}</span><strong>${plan.target} <small>kcal</small></strong><p>${plan.floorApplied ? `已按${optionLabel(OPTIONS.sex, plan.form.sex)}最低摄入底线调整` : '计划页唯一写入方，所有页面只读这份快照'}</p></div>
      <div class="plan-metric"><span class="metric-label">计划热量缺口（估算）</span><strong>${gap} <small>kcal</small></strong><p>${gapNote}</p></div>
    </div>
    <div class="plan-macro-targets"><div class="macro-item protein"><span class="macro-label">蛋白质目标</span><strong class="macro-value">${plan.macros.protein} g</strong></div><div class="macro-item carb"><span class="macro-label">碳水目标</span><strong class="macro-value">${plan.macros.carbs} g</strong></div><div class="macro-item fat"><span class="macro-label">脂肪目标</span><strong class="macro-value">${plan.macros.fat} g</strong></div></div>
    <p class="tiny muted plan-rounding-note">三大营养素按 4 / 4 / 9 kcal 计算并做吸收舍入：${plan.macros.protein * 4 + plan.macros.carbs * 4 + plan.macros.fat * 9} kcal，与目标偏差不超过 10 kcal。</p>`;
  }

  function renderAdjustmentCard(plan, easy) {
    const active = (plan.adjustments || []).filter((a) => !a.undone).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (!active.length) return '';
    const adj = active[0]; const today = dom().dateKey(); const effectiveText = adj.effectiveDate > today ? `明天（${dom().formatDate(adj.effectiveDate, 'short')}）00:00 起生效` : '已生效';
    const changed = adj.increase > 0;
    return `<section class="adjustment-card card-yellow"><div class="adjustment-icon">${ui().icon('heart')}</div><div class="adjustment-copy"><span class="eyebrow">计划自适应 · ${esc(effectiveText)}</span><h2>${easy ? '壳壳把计划放宽了一点' : (changed ? '壳壳把目标放宽了一点' : '壳壳把餐单换得更方便了一点')}</h2><p>${easy ? '这两天按原计划有点紧，壳壳把计划放宽了一点，加了一份更方便的选择。我们先把节奏走稳。' : `${adj.message}${changed ? ` 调整前 ${adj.from.target} kcal → 调整后 ${adj.to.target} kcal。` : ' 目标已到每日总消耗，只做餐单简化。'}`}</p><div class="adjustment-actions">${adj.effectiveDate >= today ? `<button type="button" class="btn btn-soft btn-small" data-undo-adjustment="${esc(adj.id)}">撤销这次调整</button>` : ''}<button type="button" class="btn btn-ghost btn-small" data-view-dynamics>查看计划动态</button></div></div></section>`;
  }

  function renderMealPlan(plan, easy, selectedDay) {
    const today = dom().dateKey(); const safeIndex = dom().clamp(Number(selectedDay) || 0, 0, 6); const dayIdx = Math.min(safeIndex, (plan.mealPlan || []).length - 1);
    const day = plan.mealPlan[dayIdx]; if (!day) return '';
    const date = dom().addDays(today, dayIdx); const valid = dom().validatePlanDay(day, plan);
    const dayTabs = plan.mealPlan.map((d, i) => { const dd = dom().addDays(today, i); return `<button type="button" class="plan-day-tab ${i === dayIdx ? 'is-active' : ''}" data-plan-day="${i}" role="tab" aria-selected="${i === dayIdx}"><span>第 ${i + 1} 天</span><strong>${i === 0 ? '今天' : dom().weekdayShort(dd)}</strong><small>${esc(dom().formatDate(dd, 'md'))}</small></button>`; }).join('');
    const mealCards = mealDisplayOrder.map((key) => {
      const meal = day.meals[key]; if (!meal) return '';
      const nutrition = easy ? '' : `<div class="plan-meal-nutrition"><strong>${meal.totals.kcal} kcal</strong><span>蛋 ${meal.totals.p}g · 碳 ${meal.totals.c}g · 脂 ${meal.totals.f}g</span></div>`;
      return `<article class="plan-meal-card ${meal.optional ? 'is-optional' : ''}"><div class="plan-meal-head"><div><span class="meal-icon">${KD.DATA.mealMeta[key].icon}</span><h3>${esc(meal.label)}</h3>${meal.optional ? '<em class="pill pill-outline">可选加餐</em>' : ''}</div><span class="plan-meal-meta">${ui().icon('clock')}${meal.minutes} 分钟 · ${esc((meal.cookware || ['免开火']).join(' / '))}</span></div><div class="plan-food-list">${meal.items.map((it) => `<div class="plan-food-row"><span>${esc(it.emoji || '🍽️')}</span><strong>${esc(it.name)}</strong><em>${Math.round(Number(it.grams) || 0)}g</em></div>`).join('')}${meal.oil > 0 ? `<div class="plan-food-row oil"><span>🫗</span><strong>烹调用油</strong><em>${Math.round(meal.oil)}g</em></div>` : ''}</div>${nutrition}</article>`;
    }).join('');
    const summary = easy ? `<span class="pill pill-teal">四餐齐全 · 数值已收起</span>` : `<span class="pill ${valid.ok ? 'pill-green' : 'pill-yellow'}">${valid.ok ? '热量与营养已校验' : '正在校验'}</span><span>合计 <strong>${day.totals.kcal} / ${plan.target} kcal</strong></span>`;
    return `<section class="meal-plan-section" id="plan-meal-section"><div class="section-head"><div><h2>这一周怎么吃</h2><p>每天早餐、午餐、晚餐与可选加餐齐全，食材克数可以直接照着准备</p></div><span class="pill pill-soft">${plan.form.kitchen === '无厨房只能加热' || plan.form.kitchen === '完全不做饭' ? '免开火方案' : '有厨房方案'}</span></div>
      <div class="plan-day-tabs" role="tablist" aria-label="选择计划日">${dayTabs}</div>
      <article class="plan-day-card card"><div class="plan-day-head"><div><span class="eyebrow">${esc(dom().formatDate(date, 'full'))}</span><h3>${dayIdx === 0 ? '今天的餐单' : `第 ${dayIdx + 1} 天餐单`}</h3></div><div class="plan-day-summary">${summary}</div></div><div class="plan-meals">${mealCards}</div><div class="plan-day-check"><span>${ui().icon('check')}</span>四餐齐全 · 无过敏原 · 总热量与三大营养素均在允许偏差内</div></article>
    </section>`;
  }

  function renderAlternatives(plan, easy) {
    const alts = plan.alternatives || { lunch: [], dinner: [] };
    const promoted = (plan.promotedAlternatives || []).filter((d) => d >= dom().dateKey()).length;
    return `<section class="alternatives-section"><div class="section-head"><div><h2>外卖与便利店备选</h2><p>每个午餐和晚餐都有可以直接说出口的选择方法</p></div>${promoted ? `<span class="pill pill-teal">已加 ${promoted} 份便利备选</span>` : ''}</div>
      <div class="alternatives-grid"><div class="alternative-group"><h3>${KD.DATA.mealMeta.lunch.icon} 午餐备选</h3>${(alts.lunch || []).map((a) => renderAlternativeCard(a, easy)).join('')}</div><div class="alternative-group"><h3>${KD.DATA.mealMeta.dinner.icon} 晚餐备选</h3>${(alts.dinner || []).map((a) => renderAlternativeCard(a, easy)).join('')}</div></div>
      <p class="tiny muted">外卖请自行确认配料与过敏原；所有备选均为通用品类，不含品牌广告。</p>
    </section>`;
  }

  function renderDynamics(plan, easy) {
    const list = (plan.adjustments || []).slice().reverse();
    const items = list.length ? list.map((a) => {
      const changed = a.increase > 0;
      const changeText = easy ? (changed ? '把目标放宽了一点，并加了更方便的备选' : '只把餐单换得更方便了一点') : (changed ? `目标 ${a.from.target} → ${a.to.target} kcal（+${a.increase}）` : `目标保持 ${a.to.target} kcal（已到每日总消耗），只简化餐单`);
      return `<div class="dynamics-row ${a.undone ? 'is-undone' : ''}"><span class="dynamics-dot"></span><div class="dynamics-main"><div><strong>${a.undone ? '已撤销的调整' : '壳壳把计划放宽了一点'}</strong><em class="pill pill-outline">${esc(dom().formatDate(a.effectiveDate, 'short'))} 生效</em></div><p>${esc(changeText)}</p><small>评估日：${esc(dom().formatDate(a.evaluatedOn, 'short'))} · 原因：连续两个完整自然日有实际记录，且摄入超过当日目标 110%</small></div>${!a.undone && a.effectiveDate >= dom().dateKey() ? `<button type="button" class="btn btn-soft btn-tiny" data-undo-adjustment="${esc(a.id)}">撤销</button>` : ''}</div>`;
    }).join('') : `<div class="dynamics-empty">${ui().icon('leaf')}<p>还没有调整记录。只有连续两个完整自然日都有实际餐食记录、且每天摄入都超过当日目标 110%，壳壳才会在次日把计划放宽一点。单日吃多、没有记录或只有预记都不会触发。</p></div>`;
    return `<section class="dynamics-section" id="plan-dynamics"><div class="section-head"><div><h2>计划动态</h2><p>每次调整的日期、前后目标与原因都保留在这里</p></div><span class="pill pill-soft">${list.length} 条</span></div><div class="card dynamics-card">${items}</div></section>`;
  }

  function renderPlanResult(state) {
    const plan = state.plan; const easy = !!state.settings.easyMode; const today = dom().dateKey(); const paused = !plan.active;
    const dayIndex = app().ui.planDayIndex || 0;
    const title = plan.maintenanceOnly ? '一周维持计划' : '一周启动减脂计划';
    const status = app().statusStrip('plan');
    const floorBanner = plan.floorApplied ? `<div class="floor-banner">${ui().icon('heart')}<div><strong>目标已按${optionLabel(OPTIONS.sex, plan.form.sex)}最低摄入底线调整为 ${easy ? '安全底线' : `${plan.target} kcal`}${easy ? '（数值已收起）' : ''}</strong><p>${easy ? '这个目标已经接近身体的最低需要，壳壳把它守在了底线上。我们先保证吃够，再慢慢来。' : `这个目标已经接近身体的最低需要，壳壳把它守在了 ${plan.target} kcal 的底线上。我们先保证吃够，再慢慢来。`}</p></div></div>` : '';
    const maintenanceBanner = plan.maintenanceOnly ? `<div class="helper-banner warm">${ui().icon('heart')}<span>目前只生成记录与维持型计划，不设置热量缺口；孕期、哺乳期、未成年人、体重过低或有相关健康情况时，请在专业人士指导下进行。</span></div>` : '';
    return `<div class="page plan-page">
      <header class="page-header"><div><div class="page-title-row"><h1>计划</h1><span class="pill pill-yellow">唯一目标来源</span></div><p class="subtitle">先帮自己走稳第一周，不追求一周内的体重变化。</p></div><button type="button" class="icon-btn" data-edit-plan aria-label="编辑计划偏好">${ui().icon('edit')}</button></header>
      ${status}
      ${paused ? `<section class="paused-banner card-warm"><div>${ui().icon('clock')}<div><strong>计划已暂停</strong><p>今天仍沿用当日目标快照，明天 00:00 起回落到维持估算；历史快照保持不变。</p></div></div><div class="paused-actions"><button type="button" class="btn btn-teal btn-small" data-resume-plan>恢复原计划</button><button type="button" class="btn btn-soft btn-small" data-edit-plan>重新制定计划</button></div></section>` : ''}
      ${plan.form.takeoutFreq === '几乎每天' ? renderTakeoutToday(plan, easy) : ''}
      ${renderAdjustmentCard(plan, easy)}
      <section class="plan-result-card card">
        <div class="plan-result-hero"><div><span class="eyebrow">${plan.maintenanceOnly ? '维持型计划' : '减脂启动计划'} · 第 ${plan.version} 版</span><h2>${title}</h2><p class="plan-explain">一周内的体重波动，大多来自水分、糖原和作息的变化；脂肪的减少需要更长周期。这一周我们先做三件事：吃够、吃稳、记录得下去。</p><div class="first-week-goal">${ui().icon('leaf')}第一周目标：建立可执行的三餐节奏</div></div><div class="plan-result-seal"><span><img class="pet-mini" src="assets/pet.png" alt=""></span><small>壳壳陪你<br>走稳第一周</small></div></div>
        ${floorBanner}${maintenanceBanner}
        ${renderPlanMetrics(plan, easy)}
        <div class="plan-result-actions"><button type="button" class="btn btn-primary" data-edit-plan>${ui().icon('edit')}调整表单并重新生成</button>${paused ? `<button type="button" class="btn btn-teal" data-resume-plan>恢复计划</button>` : `<button type="button" class="btn btn-soft" data-pause-plan>暂停计划</button>`}</div>
      </section>
      ${renderMealPlan(plan, easy, dayIndex)}
      ${renderAlternatives(plan, easy)}
      ${renderDynamics(plan, easy)}
      <section class="plan-safety card-paper"><span class="safety-label">安全提示</span><p>${esc(plan.safetyNote)}</p></section>
    </div>`;
  }

  function prefilledForm(state) {
    const base = state.plan && state.plan.form ? Object.assign({}, state.user, state.plan.form) : Object.assign({}, state.user, {
      tastes: ['都可以'], allergens: [], customAllergens: [], restrictions: [], takeoutFreq: '说不清', kitchen: '有完整厨房', budget: '不想设置', exercise: ['暂时不运动'], healthFlags: []
    });
    return dom().normalizeForm(base);
  }
  function chipButtons(group, options, selected, single = false) {
    const set = new Set(Array.isArray(selected) ? selected : [selected]);
    return options.map((opt) => { const value = Array.isArray(opt) ? opt[0] : opt; const label = Array.isArray(opt) ? opt[1] : opt; return `<button type="button" class="chip tiny-chip ${set.has(value) ? 'is-selected' : ''} ${single ? 'single-option' : 'multi-option'}" data-${single ? 'single' : 'chip'}-group="${esc(group)}" data-value="${esc(value)}" aria-pressed="${set.has(value)}">${esc(label)}</button>`; }).join('');
  }
  function customTag(value) { return `<span class="custom-tag" data-custom-value="${esc(value)}">${esc(value)}<button type="button" data-remove-custom aria-label="移除${esc(value)}">${ui().icon('close')}</button></span>`; }
  function renderCustomInput(target, label, placeholder, initial = []) {
    return `<div class="custom-input-wrap" data-custom-wrap="${target}"><div class="input-group"><input class="input" type="text" maxlength="20" data-custom-input="${target}" placeholder="${esc(placeholder)}" aria-label="${esc(label)}"><button type="button" class="btn btn-soft btn-small" data-custom-add="${target}">添加</button></div><div class="custom-tag-list" data-custom-list="${target}">${(initial || []).map(customTag).join('')}</div></div>`;
  }

  function renderPlanForm(state) {
    const form = prefilledForm(state); const status = app().statusStrip('plan'); const hasPlan = !!state.plan; const selectedHealth = (form.healthFlags && form.healthFlags.length) ? form.healthFlags : ['none'];
    const easyUi = !!state.settings.easyMode; const intensityHints = easyUi ? ['先适应节奏', '稳步推进', '适合已有记录习惯'] : ['每日缺口约 200 kcal，先适应节奏', '每日缺口约 350 kcal，稳步推进', '每日缺口约 500 kcal，适合已有记录习惯'];
    const customRestrictions = (form.restrictions || []).filter((r) => !OPTIONS.restrictions.includes(r));
    const activityOptions = OPTIONS.activity.map(([v, l]) => `<option value="${v}" ${form.activity === v ? 'selected' : ''}>${l}</option>`).join('');
    const healthChips = chipButtons('health', OPTIONS.health, selectedHealth, false);
    const sexButtons = OPTIONS.sex.map(([v, l]) => `<button type="button" class="seg-btn ${form.sex === v ? 'is-active' : ''}" data-seg-group="sex" data-value="${v}">${l}</button>`).join('');
    const intensityButtons = OPTIONS.intensity.map(([v, l], idx) => `<button type="button" class="intensity-option ${form.intensity === v ? 'is-selected' : ''}" data-seg-group="intensity" data-value="${v}"><span>${idx === 0 ? '🌱' : (idx === 1 ? '🍃' : '🔥')}</span><strong>${l}</strong><small>${intensityHints[idx]}</small></button>`).join('');
    return `<div class="page plan-page plan-form-page">
      <header class="page-header"><div><div class="page-title-row"><h1>计划</h1><span class="pill pill-yellow">${hasPlan ? '更新目标' : '一周启动'}</span></div><p class="subtitle">把现实里的口味、外卖、厨房和预算写进来，计划才更容易执行。</p></div>${hasPlan ? `<button type="button" class="icon-btn" data-cancel-plan-edit aria-label="返回计划结果">${ui().icon('close')}</button>` : ''}</header>
      ${status}
      ${hasPlan ? `<div class="helper-banner warm edit-plan-banner">${ui().icon('sparkles')}<span>重新生成成功后，从今天起替换今天及未来 6 天的目标；今天之前的每日目标快照不会改变。</span></div>` : `<div class="helper-banner">${ui().icon('leaf')}<span>计划页是每日可摄入目标的唯一写入方。生成后会同步到日历、趋势、食谱与蛋蛋。</span></div>`}
      <div class="plan-form" id="plan-form">
        <section class="form-group"><div class="form-group-title">${ui().icon('heart')}身体数据与目标信息</div>
          <div class="field"><span class="field-label">生理性别 <small>${easyUi ? '只用于计算最低摄入底线，展示时注明用途' : '只用于计算 1200 / 1500 kcal 底线，展示时注明用途'}</small></span><div class="segmented wide" data-seg-group="sex">${sexButtons}</div></div>
          <div class="form-grid form-row"><label class="field"><span class="field-label">年龄</span><div class="input-group"><input class="input" id="plan-age" type="number" min="12" max="100" inputmode="numeric" value="${form.age}"><span class="input-suffix">岁</span></div></label><label class="field"><span class="field-label">身高</span><div class="input-group"><input class="input" id="plan-height" type="number" min="120" max="220" inputmode="decimal" value="${form.height}"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">体重</span><div class="input-group"><input class="input" id="plan-weight" type="number" min="30" max="250" step="0.1" inputmode="decimal" value="${form.weight}"><span class="input-suffix">kg</span></div></label><label class="field"><span class="field-label">日常活动</span><select class="select" id="plan-activity">${activityOptions}</select></label></div>
          <div class="field form-row"><span class="field-label">计划强度</span><div class="intensity-grid">${intensityButtons}</div><p class="field-hint">如果初步目标低于安全底线，系统会优先保护底线，不宣传减重效果。</p></div>
          <div class="field form-row"><span class="field-label">健康与适用性 <small>选填，用于保护底线</small></span><div class="chip-row">${healthChips}</div><p class="field-hint">勾选孕期/哺乳期、未成年、体重过低、慢性病或进食障碍史时，只生成记录与维持型计划，不设置热量缺口。</p></div>
        </section>
        <section class="form-group preferences-group" id="plan-prefs"><div class="form-group-title">${ui().icon('recipes')}生活习惯与偏好 <small>全部选填，不填也能生成</small></div>
          <div class="field"><span class="field-label">口味偏好 <small>最多选 3 项</small></span><div class="chip-row">${chipButtons('tastes', OPTIONS.tastes, form.tastes)}</div></div>
          <div class="field form-row"><span class="field-label">过敏原 <small>硬排除，餐单、备选和食谱推荐都不会出现</small></span><div class="chip-row">${chipButtons('allergens', OPTIONS.allergens, form.allergens)}</div>${renderCustomInput('allergens', '自定义过敏原', '例如：芒果、芝麻（回车添加）', form.customAllergens)}<p class="field-hint">支持自定义项同义词匹配；系统不承诺完全规避外卖后厨的交叉污染，结果页会提醒自行确认配料。</p></div>
          <div class="field form-row"><span class="field-label">忌口与饮食方式 <small>尽量避开，未避开时会标注并给替换项</small></span><div class="chip-row">${chipButtons('restrictions', OPTIONS.restrictions, form.restrictions)}</div>${renderCustomInput('restrictions', '自定义忌口', '例如：不吃芹菜（回车添加）', customRestrictions)}</div>
          <div class="field form-row"><span class="field-label">外卖频率</span><div class="chip-row">${chipButtons('takeout', OPTIONS.takeout, form.takeoutFreq, true)}</div></div>
          <div class="field form-row"><span class="field-label">厨房条件</span><div class="chip-row">${chipButtons('kitchen', OPTIONS.kitchen, form.kitchen, true)}</div></div>
          <div class="field form-row"><span class="field-label">每日餐饮预算</span><div class="chip-row">${chipButtons('budget', OPTIONS.budget, form.budget, true)}</div></div>
          <div class="field form-row"><span class="field-label">运动条件 <small>只用于活动建议，不因不运动降低计划质量</small></span><div class="chip-row">${chipButtons('exercise', OPTIONS.exercise, form.exercise)}</div></div>
        </section>
        <div class="plan-form-actions"><button type="button" class="btn btn-primary btn-block btn-generate" data-generate-plan>${ui().icon('sparkles')}${hasPlan ? '重新生成并同步目标' : '生成一周启动计划'}</button>${hasPlan ? `<button type="button" class="btn btn-ghost btn-block" data-cancel-plan-edit>先不改，返回结果</button>` : ''}<p class="tiny muted text-center">生成时会先校验四餐齐全、热量与营养偏差、过敏原与忌口，再一次性写入计划与目标快照。</p></div>
      </div>
    </div>`;
  }

  function bindCustomInputs(page) {
    page.querySelectorAll('[data-custom-add]').forEach((btn) => {
      const target = btn.dataset.customAdd; const wrap = btn.closest('[data-custom-wrap]'); const input = wrap.querySelector('[data-custom-input]'); const list = wrap.querySelector('[data-custom-list]');
      const addValues = () => {
        const vals = dom().splitCustom(input.value); if (!vals.length) return;
        vals.forEach((val) => { if (list.children.length >= 8) { ui().toast('自定义项最多先记 8 个'); return; } if (!Array.from(list.querySelectorAll('.custom-tag')).some((el) => el.dataset.customValue === val)) list.insertAdjacentHTML('beforeend', customTag(val)); });
        input.value = '';
      };
      btn.onclick = addValues; input.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ',' || e.key === '，') { e.preventDefault(); addValues(); } };
      list.onclick = (e) => { const rm = e.target.closest('[data-remove-custom]'); if (rm) rm.closest('.custom-tag').remove(); };
    });
  }

  function collectForm(page) {
    const active = (group) => { const btn = page.querySelector(`[data-seg-group="${group}"].is-active, [data-seg-group="${group}"].is-selected, [data-seg-group="${group}"] .is-active`); return btn ? btn.dataset.value : null; };
    const selected = (group) => Array.from(page.querySelectorAll(`[data-chip-group="${group}"].is-selected`)).map((b) => b.dataset.value);
    const single = (group) => { const btn = page.querySelector(`[data-single-group="${group}"].is-selected`); return btn ? btn.dataset.value : null; };
    const custom = (target) => Array.from(page.querySelectorAll(`[data-custom-list="${target}"] .custom-tag`)).map((el) => el.dataset.customValue);
    const healthSel = selected('health').filter((v) => v !== 'none');
    const exerciseSel = selected('exercise').filter((v) => v !== '暂时不运动');
    const tastes = selected('tastes');
    const restrictions = selected('restrictions').concat(custom('restrictions'));
    const sex = active('sex'), activity = page.querySelector('#plan-activity').value, intensity = active('intensity');
    return {
      sex, age: Number(page.querySelector('#plan-age').value), height: Number(page.querySelector('#plan-height').value), weight: Number(page.querySelector('#plan-weight').value),
      activity, intensity, healthFlags: healthSel, tastes: tastes.length ? tastes : ['都可以'], allergens: selected('allergens'), customAllergens: custom('allergens'), restrictions,
      takeoutFreq: single('takeout') || '说不清', kitchen: single('kitchen') || '有完整厨房', budget: single('budget') || '不想设置', exercise: exerciseSel.length ? exerciseSel : ['暂时不运动']
    };
  }

  function bindPlanForm(page) {
    const planStrip = page.querySelector('.status-strip'); if (planStrip) planStrip.onclick = () => app().openTodayOverview();
    page.querySelectorAll('.seg-btn').forEach((btn) => { btn.onclick = () => { const group = btn.dataset.segGroup; page.querySelectorAll(`[data-seg-group="${group}"] .seg-btn`).forEach((b) => { b.classList.toggle('is-active', b === btn); }); }; });
    page.querySelectorAll('.intensity-option').forEach((btn) => { btn.onclick = () => { page.querySelectorAll('.intensity-option').forEach((b) => b.classList.toggle('is-selected', b === btn)); }; });
    page.querySelectorAll('.single-option').forEach((btn) => { btn.onclick = () => { const group = btn.dataset.singleGroup; page.querySelectorAll(`[data-single-group="${group}"]`).forEach((b) => { const on = b === btn; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }; });
    page.querySelectorAll('.multi-option').forEach((btn) => {
      btn.onclick = () => {
        const group = btn.dataset.chipGroup; const value = btn.dataset.value; const groupBtns = Array.from(page.querySelectorAll(`[data-chip-group="${group}"]`));
        const exclusiveValue = group === 'health' ? 'none' : (group === 'tastes' ? '都可以' : (group === 'exercise' ? '暂时不运动' : null));
        const setOn = (b, on) => { b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
        if (value === exclusiveValue) { groupBtns.forEach((b) => setOn(b, b === btn)); return; }
        if (exclusiveValue) { const ex = groupBtns.find((b) => b.dataset.value === exclusiveValue); if (ex) setOn(ex, false); }
        const willSelect = !btn.classList.contains('is-selected');
        if (group === 'tastes' && willSelect && groupBtns.filter((b) => b.classList.contains('is-selected') && b.dataset.value !== '都可以').length >= 3) { ui().toast('口味偏好最多选 3 项'); return; }
        setOn(btn, willSelect);
        if (group === 'tastes' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const all = groupBtns.find((b) => b.dataset.value === '都可以'); if (all) setOn(all, true); }
        if (group === 'exercise' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const none = groupBtns.find((b) => b.dataset.value === '暂时不运动'); if (none) setOn(none, true); }
        if (group === 'health' && !groupBtns.some((b) => b.classList.contains('is-selected'))) { const none = groupBtns.find((b) => b.dataset.value === 'none'); if (none) setOn(none, true); }
      };
    });
    bindCustomInputs(page);
    page.querySelectorAll('[data-generate-plan]').forEach((btn) => btn.onclick = () => {
      const form = collectForm(page);
      if (!Number.isFinite(form.age) || form.age < 12 || form.age > 100) { ui().toast('年龄请填 12 至 100 岁之间'); page.querySelector('#plan-age').focus(); return; }
      if (!Number.isFinite(form.height) || form.height < 120 || form.height > 220) { ui().toast('身高请填 120 至 220 cm 之间'); page.querySelector('#plan-height').focus(); return; }
      if (!Number.isFinite(form.weight) || form.weight < 30 || form.weight > 250) { ui().toast('体重请填 30 至 250 kg 之间'); page.querySelector('#plan-weight').focus(); return; }
      if (!form.sex || !form.intensity) { ui().toast('先把性别与计划强度选好'); return; }
      btn.disabled = true; btn.textContent = '壳壳正在把这一周排稳…';
      setTimeout(() => {
        try {
          const plan = dom().generatePlan(form, form); const checks = plan.mealPlan.map((day) => dom().validatePlanDay(day, plan));
          if (!checks.every((x) => x.ok)) throw new Error('plan validation failed');
          store().activatePlan(plan); app().ui.planEditing = false; app().ui.openPlanPrefs = false; app().ui.planDayIndex = 0; app().refresh({ scrollTop: 0 });
          ui().toast('目标已同步到日历', { duration: 3600 }); ui().announce('一周计划已生成，目标已同步到日历、趋势、食谱和蛋蛋');
        } catch (err) { console.warn(err); btn.disabled = false; btn.innerHTML = `${ui().icon('sparkles')}再试一次生成`; ui().toast('计划没有生成成功，请再试一次'); }
      }, 360);
    });
    page.querySelectorAll('[data-cancel-plan-edit]').forEach((btn) => { btn.onclick = () => { app().ui.planEditing = false; app().ui.openPlanPrefs = false; app().refresh({ scrollTop: 0 }); }; });
  }

  function bindPlanResult(page) {
    const state = store().state; const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
    page.querySelectorAll('[data-edit-plan]').forEach((btn) => { btn.onclick = () => { app().ui.planEditing = true; app().refresh({ scrollTop: 0 }); }; });
    page.querySelectorAll('[data-resume-plan]').forEach((btn) => { btn.onclick = () => { store().resumePlan(); app().refresh(); ui().toast('计划已恢复，目标已同步到今天及未来 6 天'); }; });
    page.querySelectorAll('[data-pause-plan]').forEach((btn) => { btn.onclick = async () => {
      const ok = await ui().confirm({ title: '暂停当前计划', message: '暂停后今天仍沿用当日目标快照，明天 00:00 起回落到维持估算。', detail: '历史日期的目标快照不会被修改；之后可以随时恢复原计划或重新制定。', confirmText: '暂停计划', cancelText: '继续执行' });
      if (!ok) { app().refresh(); return; }
      store().pausePlan(); app().refresh(); ui().toast('计划已暂停，今天的目标不变，明天起使用维持估算');
    }; });
    page.querySelectorAll('[data-plan-day]').forEach((btn) => { btn.onclick = () => { app().ui.planDayIndex = Number(btn.dataset.planDay); app().refresh(); }; });
    page.querySelectorAll('[data-view-dynamics]').forEach((btn) => { btn.onclick = () => { const el = document.getElementById('plan-dynamics'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    page.querySelectorAll('[data-undo-adjustment]').forEach((btn) => { btn.onclick = async () => {
      const id = btn.dataset.undoAdjustment; const adj = (state.plan.adjustments || []).find((a) => a.id === id); if (!adj) return;
      const ok = await ui().confirm({ title: '撤销这次调整', message: '撤销后，未来的目标会恢复到调整前，同一组两日窗口不再重复触发。', detail: '已经过去的历史目标快照保持不变；如果调整还没到生效日，会直接撤销未来的新快照。', confirmText: '撤销调整', cancelText: '保留调整' });
      if (!ok) { app().refresh(); return; }
      const done = dom().undoAdjustment(state, id, dom().dateKey()); if (done) { store().save(); app().refresh(); ui().toast('已撤销这次调整，同一组两日窗口不会重复触发'); } else { ui().toast('这次调整已经撤销过了'); }
    }; });
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.plan = {
    render(root) {
      const state = store().state; const uiState = app().ui;
      if (!state.plan) uiState.planEditing = true;
      if (uiState.openPlanPrefs && state.plan) uiState.planEditing = true;
      const showForm = !state.plan || !!uiState.planEditing;
      root.innerHTML = showForm ? renderPlanForm(state) : renderPlanResult(state);
      const page = root.querySelector('.plan-page');
      if (showForm) {
        bindPlanForm(page);
        if (uiState.openPlanPrefs) {
          const prefs = page.querySelector('#plan-prefs');
          setTimeout(() => { if (prefs) prefs.scrollIntoView({ behavior: 'smooth', block: 'start' }); uiState.openPlanPrefs = false; }, 120);
        }
      } else { bindPlanResult(page); }
    }
  };
})();

;
/* ---- egg.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const D = KD.DATA;
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  let idleTimer = null;

  const STATES = {
    touched: { key: 'touched', label: '被触摸', copy: '我在呢。', duration: 2600 },
    recorded: { key: 'recorded', label: '刚记录', copy: '这一餐贴好了。', duration: 5000 },
    exercise: { key: 'exercise', label: '运动完成', copy: '动一动之后，壳壳也跟着精神了。', duration: 6000 },
    water: { key: 'water', label: '饮水达标', copy: '今天的水喝够了，壳壳亮晶晶的。', duration: 6000 },
    over: { key: 'over', label: '吃得饱饱的', copy: '今天吃得饱饱的。下一餐按饿不饿来就好，壳壳陪你慢慢消化。' },
    exerciseBase: { key: 'exerciseBase', label: '运动完成', copy: '动一动之后，壳壳也跟着精神了。' },
    waterBase: { key: 'waterBase', label: '喝够水啦', copy: '今天的水喝够了，壳壳亮晶晶的。' },
    night: { key: 'night', label: '夜间休息', copy: '今天到这里就很好，明天见。' },
    daily: { key: 'daily', label: '日常', copy: '今天也一起慢慢过吧。' }
  };
  const STAGE_NAMES = ['刚住进来的小蛋壳', '会探出头的小蛋壳', '会收贴纸的小蛋壳', '会递贴纸的小蛋壳', '把房间照得暖暖的蛋壳'];

  function stageForGrowth(growth) { return dom().clamp(1 + Math.floor((Number(growth) || 0) / 20), 1, 5); }
  function baseState(state, now = new Date()) {
    const today = dom().dateKey(now); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; const h = now.getHours() + now.getMinutes() / 60;
    if (s.over110 && !easy) return STATES.over;
    if (s.exercises.length > 0) return STATES.exerciseBase;
    if (s.water >= s.waterGoal && s.water > 0) return STATES.waterBase;
    if (h >= 22.5 || h < 6) return STATES.night;
    const dailyCopy = ['今天也一起慢慢过吧。', '壳壳在小房间里，等你贴一枚贴纸。', '风轻轻吹过，今天也慢慢来。'][Number(state.egg.touches || 0) % 3];
    return Object.assign({}, STATES.daily, { copy: dailyCopy });
  }
  function currentEggState(state) {
    const trans = app().ui.eggTransient;
    if (trans && trans.until > Date.now() && STATES[trans.type]) { const base = STATES[trans.type]; const st = STATE_COPY_OVERRIDE[trans.type] || base; return Object.assign({}, st, { transient: true }); }
    if (trans && trans.until <= Date.now()) app().ui.eggTransient = null;
    return baseState(state);
  }
  const STATE_COPY_OVERRIDE = {
    touched: STATES.touched, recorded: STATES.recorded, exercise: STATES.exercise, water: STATES.water
  };

  function mascotMarkup(state, eggState, reduceMotion) {
    const pose = eggState.key;
    const roomId = app().ui.eggRoom && state.egg.unlockedRooms.includes(app().ui.eggRoom) ? app().ui.eggRoom : (state.egg.unlockedRooms[0] || 'sunroom');
    const room = D.rooms.find((r) => r.id === roomId) || D.rooms[0];
    const poseClass = pose === 'exerciseBase' ? 'pose-exercise' : (pose === 'waterBase' ? 'pose-water' : (pose === 'exercise' ? 'pose-exercise' : (pose === 'water' ? 'pose-water' : `pose-${pose}`)));
    const accessory = pose === 'recorded' ? '<span class="egg-accessory accessory-sticker">🍙</span><span class="egg-sparkles">✦ ✧</span>' : (pose === 'touched' ? '<span class="egg-sparkles">✦ ♡ ✧</span>' : (pose === 'exercise' || pose === 'exerciseBase' ? '<span class="egg-accessory accessory-towel">🧺</span>' : (pose === 'water' || pose === 'waterBase' ? '<span class="egg-accessory accessory-cup">💧</span>' : (pose === 'night' ? '<span class="egg-accessory accessory-moon">🌙</span>' : (pose === 'over' ? '<span class="egg-accessory accessory-cushion">☁️</span>' : '<span class="egg-accessory accessory-leaf">🌱</span>')))));
    return `<div class="egg-stage room-${esc(roomId)} ${poseClass} ${reduceMotion ? 'reduce-motion' : ''}" data-egg-stage role="button" tabindex="0" aria-label="摸摸壳壳，当前状态：${esc(eggState.label)}">
      <div class="egg-room-decor"><span class="egg-room-icon">${esc(room.icon)}</span><span class="egg-shelf"></span><span class="egg-window"></span></div>
      <div class="egg-glow"></div>
      <div class="egg-bubble"><span class="egg-state-label">${esc(eggState.label)}</span><p>${esc(eggState.copy)}</p></div>
      <div class="egg-mascot ${poseClass}">
        <span class="egg-shadow"></span>
        <div class="pet-stage">
          <img class="pet-img pet-full" src="assets/pet.png" alt="" draggable="false">
          <img class="pet-img pet-shell" src="assets/pet-shell.png" alt="" draggable="false">
          <img class="pet-img pet-dog" src="assets/pet-dog.png" alt="" draggable="false">
          ${accessory}
          <span class="egg-sleep-cap"></span>
        </div>
      </div>
      <span class="egg-touch-hint">${ui().icon('heart')}戳我：跳一跳 · 转圈 · 跳出蛋壳</span>
    </div>`;
  }

  function renderReviewCard(state, today) {
    const now = new Date(); const before21 = now.getHours() < 21; const prior = state.reviews && state.reviews[today];
    let review = null;
    if (!before21) { try { review = dom().getOrCreateReview(state, today, now); } catch (err) { console.warn('复盘生成失败', err); } }
    if ((!before21 && review) && review !== prior) { try { store().save(); } catch (_) {} }
    const reviewIsNew = !!review && state.meta.reviewDotDate !== today;
    if (reviewIsNew) { state.meta.reviewDotDate = today; try { store().save(); } catch (_) {} }
    if (!review) {
      return `<section class="review-card card-paper" id="egg-review"><div class="review-head"><div><span class="eyebrow">每日 AI 复盘</span><h2>今日复盘</h2></div><span class="pill pill-outline">${ui().icon('clock')}21:00 后生成</span></div><div class="review-waiting"><span class="review-waiting-egg"><img class="pet-mini" src="assets/pet.png" alt=""></span><div><strong>壳壳还在整理今天的贴纸，21:00 后来看</strong><p>今天已经留下 ${dom().daySummary(state, today).actualCount} 枚餐食贴纸。到 21:00 后，复盘会固定写成“今天的一句话、壳壳发现、明天可以试试”三段；21:00 后再改记录，会自动刷新同一张卡片。</p></div></div></section>`;
    }
    const rewrites = Number(review.rewriteIndex) || 0; const maxed = rewrites >= 2;
    return `<section class="review-card card-paper" id="egg-review"><div class="review-head"><div><div class="review-eyebrow-row"><span class="eyebrow">每日 AI 复盘 · ${esc(dom().formatDate(today, 'short'))}</span>${reviewIsNew ? '<span class="review-new-dot" aria-label="今日复盘已生成"></span>' : ''}</div><h2>今日复盘</h2></div><span class="pill pill-teal">${ui().icon('sparkles')}第 ${review.version || 1} 版</span></div>
      <div class="review-sections"><div class="review-section"><span class="review-num">01</span><div><h3>今天的一句话</h3><p>${esc(review.summary)}</p></div></div><div class="review-section"><span class="review-num">02</span><div><h3>壳壳发现</h3><p>${esc(review.discovery)}</p></div></div><div class="review-section advice"><span class="review-num">03</span><div><h3>明天可以试试</h3><p>${esc(review.advice)}</p></div></div></div>
      <div class="review-foot"><p>${review.containsEstimated ? '今天包含估算条目，复盘按区间中值理解。' : '复盘只使用今天的记录、饮水、运动与目标，没有数据的地方如实说暂时看不出。'}${state.settings.easyMode ? ' 轻松模式中只采用定性表达。' : ''}</p><button type="button" class="btn btn-soft btn-small" data-rewrite-review ${maxed ? 'disabled' : ''}>${ui().icon('sparkles')}${maxed ? '今天已换过 2 次' : '换一句说法'}</button></div>
    </section>`;
  }

  function renderWeeklyCard(state, today) {
    const report = dom().buildWeeklyReport(state, today); const easy = !!state.settings.easyMode;
    return `<button type="button" class="egg-weekly-card card-teal" data-egg-weekly><span class="egg-weekly-icon">${ui().icon('calendar')}</span><span class="egg-weekly-copy"><span class="eyebrow">上周周报</span><strong>${report.canDisplay ? '上周的小手账已经收好啦' : '本周周报将在下周一生成'}</strong><small>${report.canDisplay ? `记录 ${report.recordDays}/7 天 · ${report.stickers} 枚贴纸 · 饮水达标 ${report.waterGoalDays} 天 · 运动 ${report.exerciseMinutes} 分钟` : '先贴一张今天的贴纸，壳壳会慢慢整理。'}${easy ? ' · 数值相关展示已收起' : ''}</small></span><span class="egg-weekly-arrow">${ui().icon('chevronRight')}</span></button>`;
  }

  function renderProfile(state) {
    const growth = Number(state.egg.growth) || 0; const stage = stageForGrowth(growth); const inStage = growth % 20; const pct = growth >= 100 ? 100 : inStage / 20 * 100; const fish = Number(state.egg.fish) || 0; const total = Number(state.egg.totalFish) || 0;
    const rooms = D.rooms.map((r) => { const unlocked = state.egg.unlockedRooms.includes(r.id); const selected = app().ui.eggRoom === r.id || (!app().ui.eggRoom && state.egg.unlockedRooms[0] === r.id); return `<button type="button" class="room-tile ${unlocked ? 'is-unlocked' : 'is-locked'} ${selected ? 'is-selected' : ''}" data-room-select="${esc(r.id)}" ${unlocked ? '' : 'disabled'} aria-label="${esc(r.name)}${unlocked ? '，点击切换房间' : `，还差 ${Math.max(0, r.need - total)} 枚收集`}"><span class="room-tile-emoji">${unlocked ? esc(r.icon) : ui().icon('lock')}</span><strong>${esc(r.name)}</strong><small>${unlocked ? (selected ? '正在这里住' : '点一下去看看') : `收集 ${r.need} 枚解锁`}</small></button>`; }).join('');
    return `<section class="egg-profile card"><div class="egg-profile-head"><div><span class="eyebrow">蛋蛋资料</span><h2>${esc(STAGE_NAMES[Math.max(0, stage - 1)])}</h2><p>成长只做正向累加：某天没记录，壳壳也不会变灰、生病，或扣掉小鱼干与成长值。</p></div><span class="pill pill-coral">第 ${stage} 阶段</span></div>
      <div class="growth-row"><div class="growth-copy"><span>成长值</span><strong>${growth}<small>/100</small></strong></div><div class="growth-bar-wrap"><div class="progress"><span style="width:${pct}%"></span></div><small>${growth >= 100 ? '已经长成暖暖的大蛋壳啦' : '每次实际记录 +1 成长，最多累计到 100'}</small></div></div>
      <div class="egg-collection-row"><div class="fish-balance"><span class="fish-icon">🐟</span><div><strong>${fish} 条小鱼干</strong><small>累计收集 ${total} 枚 · 不因漏记扣除</small></div></div><button type="button" class="btn btn-soft btn-small" data-feed-fish ${fish <= 0 ? 'disabled' : ''}>${ui().icon('heart')}喂一条</button></div>
      <div class="egg-collection-row"><div class="fish-balance"><span class="fish-icon">${ui().icon('heart')}</span><div><strong>已经摸过壳壳 ${Number(state.egg.touches) || 0} 次</strong><small>点一点上方蛋壳，壳壳会跳一跳、转圈圈，或者从蛋壳里跳出来</small></div></div></div>
      <div class="divider"></div><div class="section-head"><div><h3>房间收集</h3><p>既有房间与解锁门槛全部保留，不新增货币</p></div><span class="tiny muted">已解锁 ${state.egg.unlockedRooms.length}/${D.rooms.length}</span></div><div class="room-grid">${rooms}</div>
    </section>`;
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.egg = {
    render(root) {
      clearInterval(idleTimer); idleTimer = null;
      const state = store().state; const today = dom().dateKey();
      // 正向收集达到门槛后自动解锁房间
      let newlyUnlocked = [];
      D.rooms.forEach((r) => { if ((Number(state.egg.totalFish) || 0) >= r.need && !state.egg.unlockedRooms.includes(r.id)) { state.egg.unlockedRooms.push(r.id); newlyUnlocked.push(r.name); } });
      state.egg.stage = stageForGrowth(state.egg.growth); if (newlyUnlocked.length) store().save();
      const eggState = currentEggState(state); const roomId = app().ui.eggRoom && state.egg.unlockedRooms.includes(app().ui.eggRoom) ? app().ui.eggRoom : (state.egg.unlockedRooms[0] || 'sunroom');
      const status = app().statusStrip('egg'); const reduceMotion = !!state.settings.reduceMotion;
      root.innerHTML = `<div class="page egg-page">
        <header class="page-header"><div><div class="page-title-row"><h1>蛋蛋</h1><span class="pill pill-coral">温柔陪伴</span></div><p class="subtitle">壳壳是一只住在日历里的小狗蛋壳，不评分，只陪你慢慢过日子。</p></div><button type="button" class="icon-btn" data-open-settings aria-label="陪伴与提醒设置">${ui().icon('settings')}</button></header>
        ${status}
        <section class="egg-room-card card"><div class="egg-room-title"><div><span class="eyebrow">壳壳的小房间</span><h2>${esc((D.rooms.find((r) => r.id === roomId) || D.rooms[0]).name)}</h2></div><span class="pill ${state.settings.easyMode ? 'pill-teal' : 'pill-coral'}">${state.settings.easyMode ? '轻松陪伴中' : esc(eggState.label)}</span></div>${mascotMarkup(state, eggState, reduceMotion)}<div class="egg-party-row"><button type="button" class="egg-party-btn" data-egg-action="hop">🦘 跳一跳</button><button type="button" class="egg-party-btn" data-egg-action="spin">🌀 转圈圈</button><button type="button" class="egg-party-btn" data-egg-action="out">🐣 跳出蛋壳</button></div><p class="egg-room-note">点一点蛋壳，它会随机跳一跳、转圈圈或从蛋壳里跳出来；也可以点下面的按钮指定动作。状态会在记录、饮水或运动变化后 1 秒内更新。</p></section>
        ${renderReviewCard(state, today)}
        ${renderWeeklyCard(state, today)}
        ${renderProfile(state)}
        <section class="egg-voice-note card-paper"><span>${ui().icon('heart')}</span><p>壳壳不会说“你应该”“你必须”，也不会用体重数字评价你。建议短、具体、可以做，也允许你随时不做。</p></section>
      </div>`;

      const page = root.querySelector('.egg-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelector('[data-open-settings]').onclick = () => app().openSettings();
      const ACTION_COPY = {
        hop: ['跳一跳', '嘿咻！跳得高高的～'],
        spin: ['转圈圈', '转呀转，心情也转晴啦～'],
        wiggle: ['晃一晃', '晃晃脑袋，今天也慢慢来。'],
        out: ['跳出蛋壳', '我出来啦！壳壳也想透透气～']
      };
      const noAnim = () => !!state.settings.reduceMotion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      let actionTimer = null;
      const spawnHearts = (action) => {
        const stageEl = page.querySelector('.egg-stage');
        if (!stageEl || noAnim()) return;
        const glyphs = action === 'out' ? ['✨', '💛', '🫧', '⭐'] : ['💗', '✨', '⭐', '🌸'];
        for (let i = 0; i < 5; i += 1) {
          const s = document.createElement('span');
          s.className = 'egg-float-heart'; s.textContent = glyphs[i % glyphs.length];
          s.style.left = `${30 + Math.random() * 38}%`;
          s.style.setProperty('--dx', `${Math.round(Math.random() * 80 - 40)}px`);
          s.style.animationDelay = `${i * 60}ms`;
          stageEl.appendChild(s);
          setTimeout(() => s.remove(), 1250);
        }
      };
      const setEggCopy = (labelText, copyText) => {
        const labelEl = page.querySelector('.egg-state-label'); const pEl = page.querySelector('.egg-bubble p');
        if (labelEl) labelEl.textContent = labelText;
        if (pEl) pEl.textContent = copyText;
      };
      const playAction = (action) => {
        const m = page.querySelector('.egg-mascot'); if (!m) return;
        const act = ACTION_COPY[action] ? action : 'hop';
        const cls = act === 'out' ? 'is-split' : `is-${act}`;
        m.classList.remove('is-hop', 'is-spin', 'is-wiggle', 'is-split');
        void m.offsetWidth;
        m.classList.add(cls);
        spawnHearts(act);
        setEggCopy(ACTION_COPY[act][0], ACTION_COPY[act][1]);
        clearTimeout(actionTimer);
        actionTimer = setTimeout(() => {
          m.classList.remove(cls);
          const st = currentEggState(state);
          setEggCopy(st.label, st.copy);
        }, act === 'out' ? 1250 : (act === 'spin' ? 950 : 730));
      };
      const actions = ['hop', 'spin', 'out', 'wiggle'];
      const touchEgg = () => { playAction(actions[Math.floor(Math.random() * actions.length)]); };
      const stage = page.querySelector('[data-egg-stage]'); stage.onclick = touchEgg; stage.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touchEgg(); } };
      page.querySelectorAll('[data-egg-action]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); playAction(btn.dataset.eggAction); }; });
      if (!noAnim()) {
        idleTimer = setInterval(() => {
          if (!document.body.contains(page) || document.hidden) return;
          if (root.querySelector('.modal-backdrop')) return;
          playAction(Math.random() < 0.55 ? 'wiggle' : 'hop');
        }, 11000);
      }
      const rewrite = page.querySelector('[data-rewrite-review]'); if (rewrite) rewrite.onclick = () => { const cur = state.reviews[today]; if (!cur || (Number(cur.rewriteIndex) || 0) >= 2) return; const nextIdx = (Number(cur.rewriteIndex) || 0) + 1; const next = dom().buildReview(state, today, nextIdx); next.version = (cur.version || 1) + 1; state.reviews[today] = next; store().save(); app().refresh(); ui().toast('换了一种说法，事实和结构都没有改变'); };
      page.querySelector('[data-egg-weekly]').onclick = () => { if (KD.tabs.trends && KD.tabs.trends.openWeeklyReport) KD.tabs.trends.openWeeklyReport(); };
      page.querySelectorAll('[data-room-select]').forEach((btn) => { btn.onclick = () => { const id = btn.dataset.roomSelect; if (!state.egg.unlockedRooms.includes(id)) return; app().ui.eggRoom = id; app().refresh(); }; });
      const feed = page.querySelector('[data-feed-fish]'); if (feed) feed.onclick = () => { if ((Number(state.egg.fish) || 0) <= 0) return; state.egg.fish -= 1; state.egg.growth = Math.min(100, (Number(state.egg.growth) || 0) + 2); state.egg.stage = stageForGrowth(state.egg.growth); state.egg.touches = (Number(state.egg.touches) || 0) + 1; store().save(); app().refresh(); ui().toast('壳壳吃掉一条小鱼干，开心地晃了晃'); };
      if (newlyUnlocked.length) ui().toast(`收集到新的小鱼干，${newlyUnlocked.join('、')}解锁啦`, { duration: 4200 });
    },
    unmount() {
      clearInterval(idleTimer); idleTimer = null;
    }
  };
  KD.tabs.egg.getState = currentEggState;
  KD.tabs.egg.baseState = baseState;
})();

;
/* ---- wardrobe.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const app = () => KD.app;
  const esc = (v) => KD.domain.escapeHTML(v);
  const occasions = ['通勤', '休闲', '约会', '出行'];
  const categories = ['上衣', '下装', '外套', '鞋履', '配饰'];
  const emojiOptions = ['👕', '👔', '👗', '👖', '🧥', '🧶', '👟', '👞', '👜', '🧢', '🧣', '🧤'];

  function bodyEntryCard(state) {
    const checkins = state.checkins || []; const collapsed = !!state.settings.bodyCardCollapsed; const last = checkins[0]; const count = checkins.length;
    const dateText = last ? `上次打卡 ${dom().formatDate(last.date, 'short')} · 已坚持 ${count} 次` : '拍一张固定角度的照片，过段时间回看';
    return `<section class="body-entry-card ${collapsed ? 'is-collapsed' : ''}">
      <button type="button" class="body-entry-main" data-body-records aria-label="查看体型打卡与周期对比"><span class="body-entry-icon">${ui().icon('camera')}</span><span class="body-entry-copy"><span class="eyebrow">体型打卡 · 隐私保护</span><strong>${dateText}</strong>${collapsed ? '' : `<small>${last ? `最近一次：${last.view === 'front' ? '正面' : '侧面'}${last.misaligned ? ' · 未按基准角度' : ''} · 只记录，不评分` : '正面与侧面固定角度，可选填体重与围度，不评价身材'}</small>`}</span></button>
      <div class="body-entry-actions"><button type="button" class="icon-btn small plain body-collapse-btn" data-toggle-body-card aria-label="${collapsed ? '展开体型打卡卡片' : '折叠体型打卡卡片'}" aria-expanded="${!collapsed}">${ui().icon(collapsed ? 'chevronRight' : 'chevronLeft')}</button><button type="button" class="btn btn-primary btn-small" data-body-checkin>去打卡</button></div>
    </section>`;
  }
  function outfitCard(state, occasion) {
    const outfit = dom().bestOutfit(state, occasion); const latest = (state.outfitHistory || []).find((x) => x.date === dom().dateKey() && x.occasion === occasion);
    return `<section class="outfit-card card"><div class="section-head"><div><span class="eyebrow">今天穿什么</span><h2>今日穿搭</h2><p>从你的衣橱按类别与场合挑一套，不要求先打卡</p></div><button type="button" class="link-btn" data-outfit-records>已记 ${state.outfitHistory.length} 套</button></div>
      <div class="segmented wide outfit-occasions">${occasions.map((o) => `<button type="button" class="${occasion === o ? 'is-active' : ''}" data-occasion="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="outfit-board">${outfit.length ? outfit.map((c) => `<button type="button" class="outfit-item" data-clothing-detail="${esc(c.id)}" style="--item-color:${c.color}"><span class="outfit-item-emoji">${esc(c.emoji)}</span><strong>${esc(c.name)}</strong><small>${esc(c.category)}</small></button>`).join('') : `<div class="state-empty small-empty">${ui().icon('wardrobe')}<p>衣橱里还没有衣物，先添加几件常穿的吧。</p></div>`}</div>
      <div class="outfit-footer"><p>${latest ? `今天就这套已经记过啦 · ${esc(occasion)}` : `按“${esc(occasion)}”挑出的一套，可以随时换场合看看`}</p><button type="button" class="btn btn-primary btn-small" data-wear-outfit ${!outfit.length ? 'disabled' : ''}>${ui().icon('check')}${latest ? '再记一次' : '就这套'}</button></div>
    </section>`;
  }
  function clothingCard(item) { return `<article class="clothing-card card-soft" style="--item-color:${item.color}"><button type="button" class="clothing-main" data-clothing-detail="${esc(item.id)}"><span class="clothing-emoji">${esc(item.emoji)}</span><strong>${esc(item.name)}</strong><small>${esc(item.category)} · ${esc((item.occasion || []).slice(0, 2).join(' / '))}</small></button><button type="button" class="icon-btn small plain clothing-remove" data-remove-clothing="${esc(item.id)}" aria-label="删除${esc(item.name)}">${ui().icon('close')}</button></article>`; }

  function openAddClothingModal() {
    const draft = { name: '', emoji: '👕', color: '#d9b99e', category: '上衣', occasion: ['通勤', '休闲'], favorite: true };
    const paint = (panel) => {
      panel.querySelector('.modal-body').innerHTML = `<div class="clothing-form">
        <div class="clothing-preview" style="--item-color:${draft.color}"><span>${esc(draft.emoji)}</span><div><strong>${esc(draft.name || '新衣物预览')}</strong><small>${esc(draft.category)} · ${esc(draft.occasion.join(' / ') || '还没选场合')}</small></div></div>
        <label class="field"><span class="field-label">衣物名称</span><input class="input" id="clothing-name" maxlength="20" placeholder="例如：奶油白衬衫" value="${esc(draft.name)}"></label>
        <div class="field form-row"><span class="field-label">图标</span><div class="chip-row emoji-picker">${emojiOptions.map((e) => `<button type="button" class="emoji-choice ${draft.emoji === e ? 'is-selected' : ''}" data-clothing-emoji="${e}" aria-label="选择图标${e}">${e}</button>`).join('')}</div></div>
        <div class="form-grid form-row"><label class="field"><span class="field-label">类别</span><select class="select" id="clothing-category">${categories.map((c) => `<option ${draft.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="field"><span class="field-label">颜色</span><div class="color-input"><input id="clothing-color" type="color" value="${draft.color}" aria-label="衣物颜色"><span>${esc(draft.color)}</span></div></label></div>
        <div class="field form-row"><span class="field-label">适合场合</span><div class="chip-row">${occasions.map((o) => `<button type="button" class="chip tiny-chip multi-cloth-occasion ${draft.occasion.includes(o) ? 'is-selected' : ''}" data-cloth-occasion="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>
        <label class="check-row form-row"><input type="checkbox" id="clothing-fav" ${draft.favorite ? 'checked' : ''}><span><strong>设为常穿</strong><small>推荐今日穿搭时会优先考虑</small></span></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-clothing-cancel>先不添加</button><button type="button" class="btn btn-primary" data-clothing-save>${ui().icon('check')}放进衣橱</button></div>
      </div>`;
      panel.querySelector('#clothing-name').oninput = (e) => { draft.name = e.target.value; panel.querySelector('.clothing-preview strong').textContent = draft.name || '新衣物预览'; };
      panel.querySelectorAll('[data-clothing-emoji]').forEach((btn) => { btn.onclick = () => { draft.emoji = btn.dataset.clothingEmoji; paint(panel); }; });
      panel.querySelector('#clothing-category').onchange = (e) => { draft.category = e.target.value; paint(panel); };
      panel.querySelector('#clothing-color').oninput = (e) => { draft.color = e.target.value; const pv = panel.querySelector('.clothing-preview'); pv.style.setProperty('--item-color', draft.color); pv.querySelector('div small').textContent = draft.color; };
      panel.querySelectorAll('[data-cloth-occasion]').forEach((btn) => { btn.onclick = () => { const o = btn.dataset.clothOccasion; const idx = draft.occasion.indexOf(o); if (idx >= 0) draft.occasion.splice(idx, 1); else draft.occasion.push(o); paint(panel); }; });
      panel.querySelector('#clothing-fav').onchange = (e) => { draft.favorite = e.target.checked; };
      panel.querySelector('[data-clothing-cancel]').onclick = () => ui().closeModal();
      panel.querySelector('[data-clothing-save]').onclick = () => { const name = draft.name.trim(); if (!name) { ui().toast('先给这件衣物起个名字'); panel.querySelector('#clothing-name').focus(); return; } if (!draft.occasion.length) { ui().toast('至少选一个适合的场合'); return; } store().addClothing({ id: dom().uid('cloth'), name, emoji: draft.emoji, color: draft.color, category: draft.category, occasion: draft.occasion.slice(), warmth: '四季', favorite: draft.favorite }); ui().closeModal(true); app().refresh(); ui().toast('新衣物已经放进衣橱'); };
    };
    ui().openModal({ title: '添加衣物', eyebrow: '我的衣橱', className: 'modal-tall', content: '<div class="clothing-form"></div>', onMount: paint });
  }
  function openClothingDetail(id) {
    const state = store().state; const item = state.clothes.find((c) => c.id === id); if (!item) return;
    const content = `<div class="clothing-detail"><div class="clothing-detail-visual" style="--item-color:${item.color}"><span>${esc(item.emoji)}</span></div><h3>${esc(item.name)}</h3><div class="chip-row centered"><span class="pill pill-coral">${esc(item.category)}</span>${(item.occasion || []).map((o) => `<span class="pill pill-soft">${esc(o)}</span>`).join('')}${item.favorite ? '<span class="pill pill-yellow">常穿</span>' : ''}</div><p class="small muted text-center">${item.warmth || '四季'} · 颜色 ${esc(item.color)}</p><div class="modal-actions"><button type="button" class="btn btn-ghost" data-cloth-detail-close>关闭</button><button type="button" class="btn btn-danger-soft" data-cloth-detail-delete>从衣橱移除</button></div></div>`;
    ui().openModal({ title: item.name, eyebrow: '衣物详情', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-cloth-detail-close]').onclick = () => ui().closeModal();
      panel.querySelector('[data-cloth-detail-delete]').onclick = async () => { const ok = await ui().confirm({ title: '从衣橱移除', message: `要把“${item.name}”从衣橱里移除吗？`, confirmText: '移除', cancelText: '先留着', danger: true }); if (ok) { store().removeClothing(item.id); ui().closeModal(true); app().refresh(); ui().toast('已经把这件衣物从衣橱移除'); } else { openClothingDetail(item.id); } };
    }});
  }
  function openOutfitHistoryModal() {
    const state = store().state; const hist = state.outfitHistory || [];
    const content = hist.length ? `<div class="outfit-history-list">${hist.map((h) => { const items = (h.ids || []).map((id) => state.clothes.find((c) => c.id === id)).filter(Boolean); return `<div class="outfit-history-row"><div class="outfit-history-date"><strong>${esc(dom().formatDate(h.date, 'short'))}</strong><span>${esc(h.occasion)}</span></div><div class="outfit-history-items">${items.map((c) => `<span class="mini-cloth" style="--item-color:${c.color}">${esc(c.emoji)}<small>${esc(c.name)}</small></span>`).join('')}</div></div>`; }).join('')}</div>` : ui().emptyState('wardrobe', '还没有“就这套”记录', '遇到满意的一套，点一下“就这套”就收进这里。');
    ui().openModal({ title: '穿搭记录', eyebrow: '我的衣橱', className: 'modal-tall', content });
  }

  function previousForView(state, view, excludeId) {
    return (state.checkins || []).filter((c) => c.view === view && c.id !== excludeId).slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)))[0] || null;
  }
  function bodySilhouetteSvg() {
    return `<svg class="body-guide-svg" viewBox="0 0 240 430" aria-hidden="true"><path d="M120 24c-17 0-29 14-29 34 0 14 7 27 16 33-6 20-24 42-27 85-2 28 7 56 19 73-5 38-7 72-12 120h29c6-30 9-60 13-91 4 31 7 61 13 91h29c-5-48-7-82-12-120 12-17 21-45 19-73-3-43-21-65-27-85 9-6 16-19 16-33 0-20-12-34-29-34-11 0-20 7-27 19-7-12-16-19-27-19Z" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 6"/></svg>`;
  }

  function openBodyCheckinModal() {
    const state = store().state; const today = dom().dateKey();
    const draft = { date: today, view: 'front', photo: null, photoWidth: 0, photoHeight: 0, source: 'camera', misaligned: false, overlayOpacity: 25, weight: '', waist: '', hip: '', note: '' };
    const finishClose = () => ui().closeModal(true);
    const paint = (panel) => {
      const previous = previousForView(state, draft.view, null); const rootEl = panel.querySelector('.body-checkin-full');
      rootEl.innerHTML = `<div class="full-topbar"><button type="button" class="icon-btn" data-checkin-close aria-label="关闭体型打卡">${ui().icon('close')}</button><div><span class="eyebrow">体型打卡 · 固定角度</span><h2>${previous ? '照着上次的位置再拍一张' : '先拍一张这个视角的基准照片'}</h2></div><span class="pill pill-teal">${ui().icon('lock')}${state.settings.bodyCloudSync ? '账号同步' : '仅本机'}</span></div>
        <div class="body-checkin-scroll">
          <section class="checkin-stage"><div class="checkin-viewfinder ${draft.photo ? 'has-photo' : ''}">
            ${draft.photo ? `<img class="checkin-current-photo" src="${esc(draft.photo)}" alt="本次打卡照片预览">` : `<div class="checkin-placeholder"><span>${ui().icon('camera')}</span><strong>手机竖直，高度与胸口齐平</strong><small>把肩、腰、胯放进参考线内，距离以能看见全身为准</small></div>`}
            ${previous ? `<img class="checkin-overlay-photo" src="${esc(previous.photo)}" alt="上一张同视角照片参考" style="opacity:${draft.photo ? draft.overlayOpacity / 100 : Math.min(.2, draft.overlayOpacity / 100)}">` : ''}
            ${bodySilhouetteSvg()}
            ${previous ? `<span class="viewfinder-badge left">${ui().icon('sparkles')}叠加上一张${draft.view === 'front' ? '正面' : '侧面'} · ${draft.overlayOpacity}%</span>` : '<span class="viewfinder-badge left">基准角度参考线</span>'}
            ${draft.misaligned ? '<span class="viewfinder-badge right warn">未按基准角度</span>' : ''}
            <span class="viewfinder-corner tl"></span><span class="viewfinder-corner tr"></span><span class="viewfinder-corner bl"></span><span class="viewfinder-corner br"></span>
          </div>
          <div class="checkin-photo-actions"><label class="btn btn-primary btn-small photo-label">${ui().icon('camera')}拍照<input type="file" accept="image/*" capture="environment" data-body-photo="camera" hidden></label><label class="btn btn-soft btn-small photo-label">从相册选择<input type="file" accept="image/*" data-body-photo="album" hidden></label><p>${draft.photo ? (draft.source === 'album' ? '来自相册的照片会标注“未按基准角度”，仍可保存并用于“仅供参考”的对比。' : '现场拍照会叠加同视角上一张照片，方便对齐肩、腰、胯。') : '相机权限不方便时，可以直接从相册选择。'}</p></div>
          </section>
          <section class="checkin-form card">
            <div class="form-group-title">${ui().icon('camera')}本次记录</div>
            <div class="field"><span class="field-label">视角</span><div class="segmented wide">${[['front', '正面'], ['side', '侧面']].map(([v, l]) => `<button type="button" class="${draft.view === v ? 'is-active' : ''}" data-checkin-view="${v}">${l}</button>`).join('')}</div></div>
            ${previous ? `<div class="field form-row checkin-opacity"><div class="field-label-row"><span class="field-label">叠加透明度</span><strong><span id="body-opacity-value">${draft.overlayOpacity}</span>%</strong></div><input id="body-opacity" type="range" min="10" max="40" step="1" value="${draft.overlayOpacity}" aria-label="上一张照片叠加透明度"><p class="field-hint">范围 10% 至 40%，只影响取景时的视觉参考。</p></div>` : `<div class="helper-banner">${ui().icon('sparkles')}<span>保存后这张照片会成为“${draft.view === 'front' ? '正面' : '侧面'}”的基准照片；下次同视角打卡会自动叠加它。</span></div>`}
            <div class="form-grid form-row"><label class="field"><span class="field-label">日期</span><input class="input" id="checkin-date" type="date" value="${draft.date}" max="${today}"></label><div class="field"><span class="field-label">视角确认</span><div class="readonly-field">${draft.view === 'front' ? '正面' : '侧面'} · ${draft.source === 'album' ? '相册图' : '现场拍照'}</div></div></div>
            <details class="optional-details" ${draft.optionalOpen ? 'open' : ''}><summary>选填：体重、腰围、臀围、备注</summary><p class="field-hint">不填也能保存；未填写的数据不会推算，也不会显示。</p><div class="form-grid"><label class="field"><span class="field-label">体重</span><div class="input-group"><input class="input" id="body-weight" type="number" min="20" max="300" step="0.1" value="${esc(draft.weight)}" placeholder="可不填"><span class="input-suffix">kg</span></div></label><label class="field"><span class="field-label">腰围</span><div class="input-group"><input class="input" id="body-waist" type="number" min="30" max="250" step="0.1" value="${esc(draft.waist)}" placeholder="可不填"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">臀围</span><div class="input-group"><input class="input" id="body-hip" type="number" min="30" max="250" step="0.1" value="${esc(draft.hip)}" placeholder="可不填"><span class="input-suffix">cm</span></div></label><label class="field"><span class="field-label">备注</span><input class="input" id="body-note" maxlength="60" value="${esc(draft.note)}" placeholder="比如：早上拍的"></label></div></details>
            <div class="helper-banner"><span>${ui().icon('heart')}</span><span>壳壳不识别身体部位、不估算体脂，不对照片做美化或瘦身，也不给“胖了 / 瘦了”的判断。这里只做记录。</span></div>
          </section>
        </div>
        <div class="full-footer"><button type="button" class="btn btn-ghost" data-checkin-cancel>先不保存</button><button type="button" class="btn btn-primary" data-checkin-save ${draft.photo ? '' : 'disabled'}>${ui().icon('check')}保存这次打卡</button></div>`;
      rootEl.querySelector('[data-checkin-close]').onclick = finishClose; rootEl.querySelector('[data-checkin-cancel]').onclick = finishClose;
      rootEl.querySelectorAll('[data-body-photo]').forEach((input) => { input.onchange = () => {
        const file = input.files && input.files[0]; if (!file) return; const source = input.dataset.bodyPhoto;
        ui().compressImage(file, 680, 0.72).then((img) => {
          draft.photo = img.dataUrl; draft.photoWidth = img.width || 0; draft.photoHeight = img.height || 0; draft.source = source;
          let misaligned = source === 'album'; const prev = previousForView(state, draft.view, null);
          if (prev && img.width && img.height && prev.photoWidth && prev.photoHeight) { const ratio = img.width / img.height; const prevRatio = prev.photoWidth / prev.photoHeight; if (Math.abs(ratio - prevRatio) / prevRatio > 0.12) misaligned = true; }
          draft.misaligned = misaligned; paint(panel);
        }).catch(() => ui().toast('这张照片没有读出来，可以换一张再试'));
      }; });
      rootEl.querySelectorAll('[data-checkin-view]').forEach((btn) => { btn.onclick = () => { draft.view = btn.dataset.checkinView; draft.misaligned = draft.photo ? draft.source === 'album' : false; draft.optionalOpen = !!rootEl.querySelector('.optional-details[open]'); paint(panel); }; });
      const opacity = rootEl.querySelector('#body-opacity'); if (opacity) opacity.oninput = () => { draft.overlayOpacity = Number(opacity.value); const val = rootEl.querySelector('#body-opacity-value'); if (val) val.textContent = draft.overlayOpacity; const ov = rootEl.querySelector('.checkin-overlay-photo'); if (ov) ov.style.opacity = draft.photo ? draft.overlayOpacity / 100 : Math.min(.2, draft.overlayOpacity / 100); };
      const dateInput = rootEl.querySelector('#checkin-date'); if (dateInput) dateInput.onchange = () => { draft.date = dateInput.value || today; };
      const details = rootEl.querySelector('.optional-details'); if (details) details.ontoggle = () => { draft.optionalOpen = details.open; };
      const weight = rootEl.querySelector('#body-weight'); if (weight) weight.oninput = () => { draft.weight = weight.value; };
      const waist = rootEl.querySelector('#body-waist'); if (waist) waist.oninput = () => { draft.waist = waist.value; };
      const hip = rootEl.querySelector('#body-hip'); if (hip) hip.oninput = () => { draft.hip = hip.value; };
      const note = rootEl.querySelector('#body-note'); if (note) note.oninput = () => { draft.note = note.value; };
      rootEl.querySelector('[data-checkin-save]').onclick = () => {
        if (!draft.photo) { ui().toast('先拍一张照片或从相册选一张'); return; }
        const prev = previousForView(state, draft.view, null); const num = (v) => v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v);
        const checkin = { id: dom().uid('body'), date: draft.date || today, view: draft.view, photo: draft.photo, photoWidth: draft.photoWidth, photoHeight: draft.photoHeight, aligned: !draft.misaligned, misaligned: !!draft.misaligned, weight: num(draft.weight), waist: num(draft.waist), hip: num(draft.hip), note: String(draft.note || '').slice(0, 60), overlayUsed: !!prev, source: draft.source, createdAt: new Date().toISOString() };
        store().addCheckin(checkin); ui().closeModal(true); if (app().refresh) app().refresh(); const cloudOn = !!state.settings.bodyCloudSync; ui().toast(prev ? (cloudOn ? '这次打卡已经收好，照片会随账号同步' : '这次打卡已经收好，照片只保存在本机') : (cloudOn ? '第一张基准照片已经保存，照片会随账号同步' : '第一张基准照片已经保存，下次可以叠着它对齐')); ui().announce(cloudOn ? '体型打卡已保存，照片会随账号同步' : '体型打卡已保存，仅本机可见');
      };
    };
    ui().openModal({ hideHeader: true, immersive: true, className: 'modal-full modal-body-checkin', content: '<div class="body-checkin-full"></div>', onMount: paint });
  }

  function openDeleteCheckinDialog(id) {
    const state = store().state; const item = state.checkins.find((c) => c.id === id); if (!item) return;
    const content = `<div class="confirm-copy"><p>删除后不可恢复，已生成的对比图不会自动删除</p><p class="confirm-detail">${esc(dom().formatDate(item.date, 'short'))} · ${item.view === 'front' ? '正面' : '侧面'}。如果希望一并移除由它生成或参与的对比图，请在下面勾选。</p></div><label class="check-row"><input type="checkbox" id="delete-related-comps"><span><strong>同时删除相关对比图</strong><small>不勾选时，已生成的对比图仍保留在本地记录里。</small></span></label><div class="modal-actions"><button type="button" class="btn btn-ghost" data-del-checkin-cancel>先留着</button><button type="button" class="btn btn-danger-soft" data-del-checkin-ok>删除这次打卡</button></div>`;
    ui().openModal({ title: '删除这次打卡', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-del-checkin-cancel]').onclick = () => openBodyRecordsModal();
      panel.querySelector('[data-del-checkin-ok]').onclick = () => { const also = panel.querySelector('#delete-related-comps').checked; store().deleteCheckin(id, also); ui().closeModal(true); if (app().refresh) app().refresh(); ui().toast('这次打卡已删除'); openBodyRecordsModal(); };
    }});
  }

  function openBodyRecordsModal() {
    const state = store().state; const all = (state.checkins || []).slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)));
    const front = all.filter((c) => c.view === 'front'); const seedView = front.length >= 2 ? 'front' : (all[0] ? all[0].view : 'front'); const sameView = all.filter((c) => c.view === seedView).slice().sort((a, b) => a.date.localeCompare(b.date));
    let selected = sameView.length >= 2 ? [sameView[0].id, sameView[sameView.length - 1].id] : (sameView[0] ? [sameView[0].id] : []);
    const paint = (panel) => {
      const easy = !!state.settings.easyMode; const rows = all.map((c) => `<article class="checkin-record ${selected.includes(c.id) ? 'is-selected' : ''}"><button type="button" class="checkin-select ${selected.includes(c.id) ? 'is-selected' : ''}" data-select-checkin="${esc(c.id)}" aria-label="选择${esc(dom().formatDate(c.date, 'short'))}打卡" aria-pressed="${selected.includes(c.id)}">${ui().icon('check')}</button><div class="checkin-thumb"><img src="${esc(c.photo)}" alt="${esc(dom().formatDate(c.date, 'short'))}${c.view === 'front' ? '正面' : '侧面'}打卡照片"></div><div class="checkin-info"><div><strong>${esc(dom().formatDate(c.date, 'short'))}</strong><span class="pill pill-soft">${c.view === 'front' ? '正面' : '侧面'}</span>${c.misaligned ? '<span class="pill pill-yellow">未按基准角度</span>' : ''}</div><p>${[c.weight != null ? `体重 ${c.weight}kg` : '', c.waist != null ? `腰围 ${c.waist}cm` : '', c.hip != null ? `臀围 ${c.hip}cm` : ''].filter(Boolean).join(' · ') || '未填可选项'}</p>${c.note ? `<small>${esc(c.note)}</small>` : ''}</div><button type="button" class="icon-btn small plain" data-delete-checkin="${esc(c.id)}" aria-label="删除${esc(dom().formatDate(c.date, 'short'))}打卡">${ui().icon('trash')}</button></article>`).join('');
      panel.querySelector('.modal-body').innerHTML = `<div class="body-records-modal">
        <div class="body-privacy-panel"><div>${ui().icon('lock')}<div><strong>体型照片默认仅本机可见</strong><p>不进入餐食 AI 识别链路，不用于模型训练；开启云端同步后会随账号上传，可随时关闭并从云端删除副本；不开放公开分享广场。</p></div></div><div class="privacy-switch"><span>云端同步</span>${ui().settingSwitch(!!state.settings.bodyCloudSync, 'data-body-cloud-sync', '体型照片云端同步')}</div></div>
        ${rows || ui().emptyState('camera', '还没有体型打卡', '第一次先拍正面或侧面的基准照片，不需要一次做很多。')}
        ${all.length ? `<div class="compare-help">${ui().icon('sparkles')}<p>勾选任意两次<strong>同一视角</strong>的打卡，点击下方生成周期对比图。默认已选中当前周期较早与最近一次。</p></div>` : ''}
        <div class="compare-action-bar"><span>已选择 <strong>${selected.length}</strong> / 2 次</span><button type="button" class="btn btn-primary" data-generate-compare ${all.length < 2 ? 'disabled' : ''}>${ui().icon('sparkles')}生成对比图</button></div>
      </div>`;
      panel.querySelectorAll('[data-select-checkin]').forEach((btn) => { btn.onclick = () => { const id = btn.dataset.selectCheckin; const idx = selected.indexOf(id); if (idx >= 0) selected.splice(idx, 1); else { selected.push(id); if (selected.length > 2) selected.shift(); } paint(panel); }; });
      panel.querySelectorAll('[data-delete-checkin]').forEach((btn) => { btn.onclick = () => openDeleteCheckinDialog(btn.dataset.deleteCheckin); });
      const syncSwitch = panel.querySelector('[data-body-cloud-sync]'); if (syncSwitch) syncSwitch.onclick = async () => {
        if (!state.settings.bodyCloudSync) { const ok = await ui().confirm({ title: '开启体型照片云同步', message: '开启后，登录账号时体型打卡与对比照片会随账号同步到云端；你可以随时关闭并删除云端副本。', detail: '未登录时只保存同步偏好，不会上传；登录后照片会进入账号的同步数据。', confirmText: '确认开启', cancelText: '保持仅本机' }); if (!ok) { openBodyRecordsModal(); return; } store().setSetting('bodyCloudSync', true); ui().toast('已开启体型照片云同步'); openBodyRecordsModal(); }
        else { store().setSetting('bodyCloudSync', false); ui().toast('已关闭云同步，云端照片副本会在下次同步时移除，本机照片保留'); paint(panel); }
      };
      const gen = panel.querySelector('[data-generate-compare]'); if (gen) gen.onclick = () => { if (selected.length !== 2) { ui().toast('请选择两次打卡来生成对比图'); return; } const pair = selected.map((id) => all.find((c) => c.id === id)).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date)); if (pair.length !== 2) return; if (pair[0].view !== pair[1].view) { ui().toast('请选择同一视角的两张照片'); ui().announce('不同视角不能生成并排对比，请选择同一视角的两张照片'); return; } openBodyCompareModal(pair[0].id, pair[1].id); };
    };
    ui().openModal({ title: '体型打卡与周期对比', eyebrow: '隐私保护 · 不评分', className: 'modal-tall modal-body-records', content: '<div class="body-records-modal"></div>', onMount: paint });
  }

  function commonChanges(from, to) {
    const list = [];
    const add = (key, label, unit) => { if (from[key] != null && to[key] != null && Number.isFinite(Number(from[key])) && Number.isFinite(Number(to[key]))) { const delta = Math.round((Number(to[key]) - Number(from[key])) * 10) / 10; list.push({ key, label, unit, from: Number(from[key]), to: Number(to[key]), delta, text: `${label} ${from[key]} → ${to[key]} ${unit}（${delta > 0 ? '+' : ''}${delta}）` }); } };
    add('weight', '体重', 'kg'); add('waist', '腰围', 'cm'); add('hip', '臀围', 'cm'); return list;
  }
  function loadCanvasImage(src) { return new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error('image load failed')); img.src = src; }); }
  function roundedClip(ctx, x, y, w, h, r) { const rr = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }
  function drawImageCover(ctx, img, x, y, w, h) { const iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1; const scale = Math.max(w / iw, h / ih); const sw = w / scale, sh = h / scale; const sx = (iw - sw) / 2, sy = (ih - sh) / 2; ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
  function fitCanvasText(ctx, text, x, y, maxWidth) { let t = String(text || ''); if (ctx.measureText(t).width <= maxWidth) return t; while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1); return t + '…'; }

  async function buildComparisonCanvas(from, to, options = {}) {
    const opts = Object.assign({ style: 'side', includeMetrics: false, includeDate: true, includeNote: false }, options || {});
    const [imgFrom, imgTo] = await Promise.all([loadCanvasImage(from.photo), loadCanvasImage(to.photo)]);
    const W = 1200, H = 980; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fff9f2'); bg.addColorStop(1, '#f6ddd2'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.42)'; for (let y = 22; y < H; y += 28) for (let x = 20 + (Math.floor(y / 28) % 2) * 14; x < W; x += 28) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#c66f61'; ctx.font = '700 20px "Microsoft YaHei", sans-serif'; ctx.fillText('SHELL DIARY · 体型打卡', 68, 68);
    ctx.fillStyle = '#493327'; ctx.font = '800 46px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('同视角 · 记录变化', 66, 124);
    if (from.misaligned || to.misaligned) { ctx.textAlign = 'right'; ctx.fillStyle = '#8a6722'; ctx.font = '600 18px "Microsoft YaHei", sans-serif'; ctx.fillText('角度可能不同，变化仅供参考', 1130, 116); ctx.textAlign = 'left'; }
    const drawLabel = (label, item, x, align) => { ctx.textAlign = align; ctx.fillStyle = '#5d4336'; ctx.font = '800 25px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText(label, x, 184); if (opts.includeDate) { ctx.fillStyle = '#8f7466'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText(dom().formatDate(item.date, 'short') + ' · ' + (item.view === 'front' ? '正面' : '侧面'), x, 212); } ctx.textAlign = 'left'; };
    if (opts.style === 'slider') {
      const x = 70, y = 232, w = 1060, h = 520;
      ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); drawImageCover(ctx, imgFrom, x, y, w, h); ctx.restore();
      ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); ctx.beginPath(); ctx.rect(x + w * 0.5, y, w * 0.5, h); ctx.clip(); drawImageCover(ctx, imgTo, x, y, w, h); ctx.restore();
      const midX = x + w * 0.5; ctx.strokeStyle = '#fffaf4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(midX, y + 8); ctx.lineTo(midX, y + h - 8); ctx.stroke(); ctx.beginPath(); ctx.arc(midX, y + h / 2, 26, 0, Math.PI * 2); ctx.fillStyle = '#fffaf4'; ctx.fill(); ctx.fillStyle = '#c66f61'; ctx.font = '700 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('↔', midX, y + h / 2 + 9); ctx.textAlign = 'left';
      drawLabel('较早一次', from, x + 26, 'left'); drawLabel('最近一次', to, x + w - 26, 'right');
    } else {
      const y = 232, h = 520, w = 500; const boxes = [[70, imgFrom, from, '较早一次'], [630, imgTo, to, '最近一次']];
      boxes.forEach(([x, img, item, label]) => { ctx.save(); roundedClip(ctx, x, y, w, h, 30); ctx.clip(); drawImageCover(ctx, img, x, y, w, h); ctx.restore(); ctx.strokeStyle = 'rgba(255,250,244,.9)'; ctx.lineWidth = 7; roundedClip(ctx, x, y, w, h, 30); ctx.stroke(); drawLabel(label, item, x + 8, 'left'); });
    }
    let bottomY = 806; ctx.fillStyle = '#5d4336'; ctx.font = '600 20px "Microsoft YaHei", sans-serif';
    if (opts.includeMetrics) { const changes = commonChanges(from, to); if (changes.length) { ctx.fillStyle = '#8f7466'; ctx.font = '600 17px "Microsoft YaHei", sans-serif'; ctx.fillText('可选变化记录（仅在主动勾选后展示）', 70, bottomY); bottomY += 32; ctx.fillStyle = '#5d4336'; ctx.font = '600 20px "Microsoft YaHei", sans-serif'; ctx.fillText(fitCanvasText(ctx, changes.map((c) => c.text).join('　·　'), 70, bottomY, 980), 70, bottomY); bottomY += 32; } }
    if (opts.includeNote) { const notes = [from.note, to.note].filter(Boolean); if (notes.length) { ctx.fillStyle = '#8f7466'; ctx.font = '500 18px "Microsoft YaHei", sans-serif'; ctx.fillText(fitCanvasText(ctx, `备注：${notes.join(' / ')}`, 70, bottomY, 1020), 70, bottomY); bottomY += 32; } }
    ctx.fillStyle = '#9b8172'; ctx.font = '500 19px "Microsoft YaHei", sans-serif'; ctx.fillText('记录变化，不定义美丑。', 70, 925); ctx.textAlign = 'right'; ctx.fillStyle = '#c66f61'; ctx.font = '800 21px "YouYuan", "Microsoft YaHei", sans-serif'; ctx.fillText('壳壳日记', 1130, 925); ctx.textAlign = 'left';
    return canvas.toDataURL('image/png');
  }

  function openBodyShareChecklist(from, to, comp, mode) {
    const changes = commonChanges(from, to);
    const content = `<div class="share-checklist">
      <div class="helper-banner warm">${ui().icon('lock')}<span>分享前请确认内容。默认只包含照片与日期，不包含体重、围度与备注；取消则不会保存到相册，也不会上传。</span></div>
      ${(from.misaligned || to.misaligned) ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>两张照片角度可能不同，变化仅供参考。</span></div>` : ''}
      <div class="checklist-items"><label class="check-row"><input type="checkbox" id="share-include-date" checked><span><strong>包含日期</strong><small>照片下方显示拍摄日期与视角</small></span></label><label class="check-row"><input type="checkbox" id="share-include-metrics" ${changes.length ? '' : 'disabled'}><span><strong>包含体重与围度</strong><small>${changes.length ? '仅在主动勾选后显示双方都填过的变化值' : '两次打卡没有可同时比较的体重或围度，因此不会显示'}</small></span></label><label class="check-row"><input type="checkbox" id="share-include-note"><span><strong>包含备注</strong><small>${from.note || to.note ? '会把两次打卡的备注写进图片' : '两次打卡都没有备注'}</small></span></label></div>
      <p class="tiny muted">不会使用暗示身材焦虑的对比文案；图片底部固定为“记录变化，不定义美丑”。</p>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" data-share-checklist-cancel>先不${mode === 'share' ? '分享' : '保存'}</button><button type="button" class="btn btn-primary" data-share-checklist-ok>${ui().icon('share')}${mode === 'share' ? '确认并分享' : '生成并保存'}</button></div>
    </div>`;
    ui().openModal({ title: mode === 'share' ? '确认分享内容' : '确认保存到相册', eyebrow: '体型照片隐私确认', className: 'modal-dialog', content, onMount: (panel) => {
      panel.querySelector('[data-share-checklist-cancel]').onclick = () => openBodyCompareModal(from.id, to.id, comp.id);
      panel.querySelector('[data-share-checklist-ok]').onclick = async () => {
        const options = { style: comp.style || 'side', includeMetrics: panel.querySelector('#share-include-metrics').checked, includeDate: panel.querySelector('#share-include-date').checked, includeNote: panel.querySelector('#share-include-note').checked };
        const okBtn = panel.querySelector('[data-share-checklist-ok]'); okBtn.disabled = true; okBtn.textContent = '正在生成…';
        try {
          const dataUrl = await buildComparisonCanvas(from, to, options); comp.options = options; comp.dataUrl = dataUrl; comp.updatedAt = new Date().toISOString(); store().save();
          if (mode === 'save') { ui().downloadDataUrl(dataUrl, `壳壳日记_周期对比_${from.date}_${to.date}.png`); ui().closeModal(true); ui().toast('对比图已保存到本地打卡记录，并已导出图片'); }
          else {
            const blob = await (await fetch(dataUrl)).blob(); const file = new File([blob], `壳壳日记_周期对比_${from.date}_${to.date}.png`, { type: 'image/png' });
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: '壳壳日记 · 周期对比' }); else { ui().downloadDataUrl(dataUrl, file.name); ui().toast('当前浏览器不支持系统分享，已保存图片供你手动分享', { duration: 4400 }); }
            ui().closeModal(true);
          }
          if (app().refresh) app().refresh();
        } catch (err) { if (err && err.name === 'AbortError') { openBodyCompareModal(from.id, to.id, comp.id); return; } okBtn.disabled = false; okBtn.textContent = '再试一次'; ui().toast('对比图没有生成成功，原始打卡仍保存在本地'); }
      };
    }});
  }

  async function openBodyCompareModal(fromId, toId, existingCompId) {
    const state = store().state; const from = state.checkins.find((c) => c.id === fromId); const to = state.checkins.find((c) => c.id === toId); if (!from || !to) return;
    if (from.view !== to.view) { ui().toast('请选择同一视角的两张照片'); return; }
    let comp = existingCompId ? (state.comparisons || []).find((c) => c.id === existingCompId) : null;
    const defaultOptions = { style: 'side', includeMetrics: false, includeDate: true, includeNote: false };
    if (!comp) {
      let dataUrl = ''; try { dataUrl = await buildComparisonCanvas(from, to, defaultOptions); } catch (err) { console.warn('compare canvas failed', err); }
      comp = { id: dom().uid('comp'), createdAt: new Date().toISOString(), fromId: from.id, toId: to.id, view: from.view, style: 'side', options: defaultOptions, dataUrl };
      store().addComparison(comp);
    }
    const paint = (panel) => {
      const changes = commonChanges(from, to); const misaligned = from.misaligned || to.misaligned; const style = comp.style || 'side';
      const sidePreview = `<div class="compare-side-preview"><figure><img src="${esc(from.photo)}" alt="较早一次打卡照片"><figcaption><strong>较早一次</strong><span>${esc(dom().formatDate(from.date, 'short'))} · ${from.view === 'front' ? '正面' : '侧面'}</span></figcaption></figure><figure><img src="${esc(to.photo)}" alt="最近一次打卡照片"><figcaption><strong>最近一次</strong><span>${esc(dom().formatDate(to.date, 'short'))} · ${to.view === 'front' ? '正面' : '侧面'}</span></figcaption></figure></div>`;
      const sliderPreview = `<div class="compare-slider-preview"><img src="${esc(from.photo)}" alt="较早一次打卡照片"><img class="compare-slider-to" id="compare-slider-to" src="${esc(to.photo)}" alt="最近一次打卡照片" style="clip-path:inset(0 0 0 50%)"><div class="compare-slider-handle" id="compare-slider-handle" style="left:50%">↔</div><span class="compare-slider-label left">较早一次</span><span class="compare-slider-label right">最近一次</span></div><input type="range" id="compare-slider-range" class="compare-slider-range" min="5" max="95" value="50" aria-label="拖动分割线对比两张照片">`;
      panel.querySelector('.modal-body').innerHTML = `<div class="body-compare-modal">
        ${misaligned ? `<div class="helper-banner warm">${ui().icon('sparkles')}<span>两张照片角度可能不同，变化仅供参考</span></div>` : ''}
        <div class="compare-style-row"><div><strong>对比样式</strong><span>左右并排，或拖动分割线</span></div><div class="segmented"><button type="button" class="${style === 'side' ? 'is-active' : ''}" data-compare-style="side">左右并排</button><button type="button" class="${style === 'slider' ? 'is-active' : ''}" data-compare-style="slider">拖动分割</button></div></div>
        <div class="compare-preview-card">${style === 'slider' ? sliderPreview : sidePreview}</div>
        ${changes.length ? `<label class="check-row compare-metrics-toggle"><input type="checkbox" id="compare-show-metrics" ${comp.options && comp.options.includeMetrics ? 'checked' : ''}><span><strong>在对比图显示变化值</strong><small>${comp.options && comp.options.includeMetrics ? changes.map((c) => c.text).join(' · ') : '默认不显示；分享前还会再次确认，默认仍不包含体重与围度。'}</small></span></label>` : ''}
        <p class="compare-created-note">${ui().icon('check')}对比图已自动保存到本地打卡记录，原始照片未做美化、拉伸或瘦身处理。</p>
        <div class="poster-actions"><button type="button" class="btn btn-soft" data-compare-save>${ui().icon('download')}保存到相册</button><button type="button" class="btn btn-primary" data-compare-share>${ui().icon('share')}分享</button></div>
      </div>`;
      panel.querySelectorAll('[data-compare-style]').forEach((btn) => { btn.onclick = async () => { comp.style = btn.dataset.compareStyle; try { comp.dataUrl = await buildComparisonCanvas(from, to, Object.assign({}, comp.options, { style: comp.style })); store().save(); } catch (_) {} paint(panel); }; });
      const metricsToggle = panel.querySelector('#compare-show-metrics'); if (metricsToggle) metricsToggle.onchange = async () => { comp.options = Object.assign({}, comp.options, { includeMetrics: metricsToggle.checked }); try { comp.dataUrl = await buildComparisonCanvas(from, to, comp.options); store().save(); } catch (_) {} paint(panel); };
      const range = panel.querySelector('#compare-slider-range'); if (range) range.oninput = () => { const v = Number(range.value); const toImg = panel.querySelector('#compare-slider-to'); const handle = panel.querySelector('#compare-slider-handle'); if (toImg) toImg.style.clipPath = `inset(0 0 0 ${v}%)`; if (handle) handle.style.left = `${v}%`; };
      panel.querySelector('[data-compare-save]').onclick = () => openBodyShareChecklist(from, to, comp, 'save');
      panel.querySelector('[data-compare-share]').onclick = () => openBodyShareChecklist(from, to, comp, 'share');
    };
    ui().openModal({ title: '周期对比图', eyebrow: `${from.view === 'front' ? '正面' : '侧面'} · ${dom().formatDate(from.date, 'short')} → ${dom().formatDate(to.date, 'short')}`, className: 'modal-tall modal-body-compare', content: '<div class="body-compare-modal"></div>', onMount: paint });
  }

  KD.tabs = KD.tabs || {};
  KD.tabs.wardrobe = {
    render(root) {
      const state = store().state; const occasion = app().ui.wardrobeOccasion || '通勤'; const filter = app().ui.wardrobeFilter || '全部'; const status = app().statusStrip('wardrobe');
      const clothes = state.clothes.filter((c) => filter === '全部' || c.category === filter);
      root.innerHTML = `<div class="page wardrobe-page">
        <header class="page-header"><div><div class="page-title-row"><h1>衣橱</h1><span class="pill pill-coral">线条的变化</span></div><p class="subtitle">穿搭与体型打卡都在这里，不打卡也能照常搭配。</p></div><button type="button" class="icon-btn" data-add-clothing aria-label="添加衣物">${ui().icon('plus')}</button></header>
        ${status}
        ${outfitCard(state, occasion)}
        ${bodyEntryCard(state)}
        <section class="wardrobe-section"><div class="section-head"><div><h2>我的衣橱</h2><p>${state.clothes.length} 件衣物 · 可录入、打标与按场合推荐</p></div><button type="button" class="link-btn" data-add-clothing>${ui().icon('plus')}添加衣物</button></div>
          <div class="chip-row wardrobe-filters">${['全部', ...categories].map((c) => `<button type="button" class="chip tiny-chip ${filter === c ? 'is-selected' : ''}" data-clothing-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <div class="clothing-grid">${clothes.length ? clothes.map(clothingCard).join('') : `<div class="state-empty small-empty">${ui().icon('wardrobe')}<h3>这个分类还没有衣物</h3><p>点“添加衣物”放进你的第一件。</p></div>`}</div>
        </section>
        <section class="wardrobe-privacy-note card-paper"><span>${ui().icon('lock')}</span><p>体型照片默认仅存储在本机，可在体型打卡中主动开启云同步；不进入餐食照片的 AI 识别链路，不用于模型训练；分享与保存到相册都由你主动发起。</p></section>
      </div>`;
      const page = root.querySelector('.wardrobe-page'); const strip = page.querySelector('.status-strip'); if (strip) strip.onclick = () => app().openTodayOverview();
      page.querySelectorAll('[data-occasion]').forEach((btn) => { btn.onclick = () => { app().ui.wardrobeOccasion = btn.dataset.occasion; app().refresh(); }; });
      const wear = page.querySelector('[data-wear-outfit]'); if (wear) wear.onclick = () => { const outfit = dom().bestOutfit(state, occasion); if (!outfit.length) return; store().recordOutfit(occasion, outfit.map((c) => c.id)); app().refresh(); ui().toast('就把这套记进今天啦'); };
      page.querySelector('[data-outfit-records]').onclick = () => openOutfitHistoryModal();
      page.querySelector('[data-toggle-body-card]').onclick = () => { store().setSetting('bodyCardCollapsed', !state.settings.bodyCardCollapsed); app().refresh(); };
      page.querySelector('[data-body-records]').onclick = () => openBodyRecordsModal();
      page.querySelector('[data-body-checkin]').onclick = () => openBodyCheckinModal();
      page.querySelectorAll('[data-add-clothing]').forEach((btn) => { btn.onclick = () => openAddClothingModal(); });
      page.querySelectorAll('[data-clothing-filter]').forEach((btn) => { btn.onclick = () => { app().ui.wardrobeFilter = btn.dataset.clothingFilter; app().refresh(); }; });
      page.querySelectorAll('[data-clothing-detail]').forEach((btn) => { btn.onclick = () => openClothingDetail(btn.dataset.clothingDetail); });
      page.querySelectorAll('[data-remove-clothing]').forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); const item = state.clothes.find((c) => c.id === btn.dataset.removeClothing); if (!item) return; ui().confirm({ title: '从衣橱移除', message: `要把“${item.name}”从衣橱里移除吗？`, confirmText: '移除', cancelText: '先留着', danger: true }).then((ok) => { if (ok) { store().removeClothing(item.id); app().refresh(); ui().toast('已经把这件衣物从衣橱移除'); } }); }; });
    }
  };
  KD.tabs.wardrobe.openBodyCheckinModal = openBodyCheckinModal;
  KD.tabs.wardrobe.openBodyRecordsModal = openBodyRecordsModal;
})();

;
/* ---- app.js ---- */
(function () {
  'use strict';
  const KD = (window.KD = window.KD || {});
  const dom = () => KD.domain;
  const ui = () => KD.ui;
  const store = () => KD.store;
  const esc = (v) => KD.domain.escapeHTML(v);
  const TABS = [
    { key: 'calendar', label: '日历', icon: 'calendar' },
    { key: 'trends', label: '趋势', icon: 'trends' },
    { key: 'wardrobe', label: '衣橱', icon: 'wardrobe' },
    { key: 'recipes', label: '食谱', icon: 'recipes' },
    { key: 'plan', label: '计划', icon: 'plan' },
    { key: 'egg', label: '蛋蛋', icon: 'egg' }
  ];
  const app = {
    activeTab: 'calendar', ui: {}, lastDay: null, startupAdaptive: null,
    init() {
      store().init();
      if (KD.account) KD.account.init();
      if (KD.sync) KD.sync.init();
      if (KD.auth) KD.auth.init();
      const state = store().state; const today = dom().dateKey();
      this.ui = {
        activeTab: 'calendar', selectedDate: today, calendarMonth: today.slice(0, 7), stickerEdit: null,
        eggTransient: null, trendRange: 7, recipeBatch: 0, recipeCategory: '全部', recipeQuery: '',
        planEditing: false, planDayIndex: 0, openPlanPrefs: false, wardrobeOccasion: '通勤', wardrobeFilter: '全部', eggRoom: (state.egg.unlockedRooms || [])[0] || 'sunroom'
      };
      this.lastDay = today; this.activeTab = 'calendar';
      this.applyPreferences();
      this.startupAdaptive = dom().checkAdaptive(state, today); if (this.startupAdaptive && this.startupAdaptive.applied) store().save();
      this.renderNav(); this.renderPage({ scrollTop: 0 });
      this.setupFloatDrag(); this.setupGlobalEvents();
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
      requestAnimationFrame(() => this.applyFloatPosition());
      if (this.startupAdaptive && this.startupAdaptive.applied) setTimeout(() => { ui().toast('这两天按原计划有点紧，壳壳把目标放宽了一点，计划页可以查看或撤销', { duration: 5200, tone: 'warm' }); }, 420);
      try { window.dispatchEvent(new CustomEvent('keke-app-ready')); } catch (_) {}
    },
    applyPreferences() {
      const rm = !!(store().state && store().state.settings.reduceMotion);
      document.documentElement.classList.toggle('reduce-motion', rm);
      document.body.classList.toggle('reduce-motion', rm);
      const appEl = document.getElementById('app'); if (appEl) appEl.classList.toggle('reduce-motion', rm);
    },
    renderNav() {
      const nav = document.getElementById('tabbar');
      nav.innerHTML = TABS.map((t) => `<button type="button" class="tab-btn" data-tab="${t.key}" aria-label="${t.label}页" aria-current="page"><span class="tab-icon">${ui().icon(t.icon)}</span><span class="tab-label">${t.label}</span></button>`).join('');
      nav.querySelectorAll('[data-tab]').forEach((btn) => { btn.onclick = () => this.switchTab(btn.dataset.tab); });
      this.updateNav();
    },
    updateNav() {
      document.querySelectorAll('#tabbar [data-tab]').forEach((btn) => { const active = btn.dataset.tab === this.activeTab; btn.classList.toggle('is-active', active); if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current'); });
    },
    switchTab(tab, opts = {}) {
      if (!KD.tabs || !KD.tabs[tab]) return;
      if (this.activeTab === tab && !opts.force) { const root = document.getElementById('page-root'); if (root) root.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const current = KD.tabs[this.activeTab]; if (current && current.unmount) current.unmount();
      if (ui().isModalOpen()) ui().closeModal(true);
      this.ui.stickerEdit = null; this.activeTab = tab; this.ui.activeTab = tab; this.updateNav();
      this.renderPage({ scrollTop: 0 });
    },
    renderPage(opts = {}) {
      const root = document.getElementById('page-root'); const prevScroll = root.scrollTop; const module = KD.tabs[this.activeTab];
      try { module.render(root); }
      catch (err) { console.error('页面渲染失败', err); root.innerHTML = `<div class="page"><div class="card state-empty"><h3>页面刚才没有整理好</h3><p>记录都还在本机，可以切到其他 Tab，或点下面的按钮重新加载。</p><button type="button" class="btn btn-primary" onclick="location.reload()">重新加载</button></div></div>`; }
      this.updateNav(); const tabDef = TABS.find((t) => t.key === this.activeTab); document.title = `${tabDef ? tabDef.label : '日历'} · 壳壳日记`;
      requestAnimationFrame(() => {
        if (typeof opts.scrollTop === 'number') root.scrollTop = opts.scrollTop; else if (opts.keepScroll === true) root.scrollTop = prevScroll;
        if (opts.keepFocus) { const el = root.querySelector(opts.keepFocus); if (el) { el.focus(); if (el.setSelectionRange && el.value) { const len = el.value.length; try { el.setSelectionRange(len, len); } catch (_) {} } } }
      });
    },
    refresh(opts = {}) {
      if (opts.keepScroll == null) opts.keepScroll = true;
      this.renderPage(opts);
    },
    setSelectedDate(date) { if (!date) return; this.ui.selectedDate = date; this.ui.calendarMonth = date.slice(0, 7); },
    goToDate(date, openDetail = false) {
      if (!date) return;
      if (ui().isModalOpen()) ui().closeModal(true);
      const current = KD.tabs[this.activeTab]; if (current && current.unmount) current.unmount();
      this.ui.stickerEdit = null; this.ui.selectedDate = date; this.ui.calendarMonth = date.slice(0, 7); this.activeTab = 'calendar'; this.ui.activeTab = 'calendar'; this.updateNav(); this.renderPage({ scrollTop: 0 });
      setTimeout(() => {
        if (openDetail && KD.meal && KD.meal.openDayDetail) KD.meal.openDayDetail(date);
        else { const panel = document.querySelector('.selected-day-panel'); if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }, 80);
    },

    statusStrip(tab) {
      const state = store().state; const today = dom().dateKey(); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; let left = '', right = '', attention = false;
      if (easy) {
        if (tab === 'plan' && state.plan && (state.plan.adjustments || []).some((a) => !a.undone && a.effectiveDate >= today)) { left = '轻松记录中'; right = '有调整'; attention = true; }
        else { left = `轻松记录中 · 今天已贴 ${s.actualCount} 枚`; right = '<span class="easy-badge">数值已收起</span>'; }
      } else if (tab === 'trends') {
        left = `今日${s.hasEstimate ? '约 ' : ''}${s.actualKcal} / 目标 ${s.target.target} kcal`;
        right = `饮水 ${(s.water / 1000).toFixed(2).replace(/0$/, '')} / ${(s.waterGoal / 1000).toFixed(1)} L`;
      } else if (tab === 'wardrobe') {
        left = `今日已贴 ${s.actualCount} 枚贴纸`; right = `今日目标 ${s.target.target} kcal`;
      } else if (tab === 'recipes') {
        const gap = dom().getGap(state, today); left = gap.kcalGap >= 0 ? `今日剩余约 ${gap.kcalGap} kcal` : '今天已经吃得很充实'; right = gap.pGap > 0 ? `蛋白质还差 ${gap.pGap}g` : '蛋白质已够';
      } else if (tab === 'plan') {
        const pending = state.plan && (state.plan.adjustments || []).some((a) => !a.undone && a.effectiveDate >= today);
        if (s.target.source === 'maintenance') { left = `维持估算 ${s.target.target} kcal`; right = '尚未制定计划'; }
        else { left = `今日目标 ${s.target.target} kcal`; right = pending ? '有调整' : `碳 ${s.target.carbs}g · 蛋 ${s.target.protein}g · 脂 ${s.target.fat}g`; attention = pending; }
      } else if (tab === 'egg') {
        const eggState = KD.tabs.egg.getState(state); const map = { daily: '壳壳在陪你', touched: '我在呢', recorded: '刚记录', exercise: '运动完成', exerciseBase: '动过啦', water: '喝够水啦', waterBase: '喝够水啦', over: '吃得饱饱的', night: '夜间休息' };
        left = `今日已贴 ${s.actualCount} 枚贴纸`; right = map[eggState.key] || eggState.label;
      }
      return `<button type="button" class="status-strip" data-open-overview aria-label="打开今日速览"><span class="status-left">${esc(left)}</span><span class="status-right ${attention ? 'attention' : ''}">${right}</span></button>`;
    },

    openTodayOverview() {
      const paint = (panel) => {
        const state = store().state; const today = dom().dateKey(); const s = dom().daySummary(state, today); const easy = !!state.settings.easyMode; const isMaintenance = s.target.source === 'maintenance';
        const pending = s.plannedRecords.slice().sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
        const pendingHtml = pending.length ? `<section class="overview-pending"><div class="section-head"><div><h3>待确认预记</h3><p>确认后才计入已摄入，未确认不参与当日状态判断</p></div><span class="pill pill-yellow">${pending.length} 枚</span></div>${pending.map((r) => { const n = dom().calcRecord(r); return `<div class="overview-pending-row"><span>${esc(r.coverEmoji || '🍽️')}</span><div><strong>${esc(KD.DATA.mealMeta[r.meal].label)} · ${esc((r.items || []).map((it) => it.name).slice(0, 3).join(' + '))}</strong><small>${easy ? '营养数值已收起' : `${Math.round(n.kcal)} kcal · 预记不计入已摄入`}</small></div><button type="button" class="btn btn-teal btn-tiny" data-overview-confirm="${esc(r.id)}">${ui().icon('check')}确认已吃</button></div>`; }).join('')}</section>` : '';
        const macros = easy ? '' : `<div class="overview-macro-grid">${[['蛋白质', s.actualP, s.target.protein, 'protein'], ['碳水', s.actualC, s.target.carbs, 'carb'], ['脂肪', s.actualF, s.target.fat, 'fat']].map(([label, val, target, cls]) => `<div class="overview-macro-card ${cls}"><div><span>${label}</span><strong>${val} / ${target}g</strong></div><div class="progress ${cls === 'protein' ? 'teal' : ''}"><span style="width:${dom().clamp(val / Math.max(target, 1) * 100, 0, 100)}%"></span></div><small>${val <= target ? `还剩 ${Math.round((target - val) * 10) / 10}g` : '今天已经吃得比较充实'}</small></div>`).join('')}</div>`;
        const hero = easy
          ? `<div class="overview-hero"><div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><div class="hero-value">今天已贴 ${s.actualCount} 枚</div><div class="hero-label">数值先收起来，贴纸、餐次、饮水和运动都还在。</div></div><span class="easy-badge">数值已收起</span></div>`
          : `<div class="overview-hero"><div><span class="eyebrow">${esc(dom().formatDate(today, 'full'))}</span><div class="hero-value">${s.actualKcal} <small>/ ${s.target.target} kcal</small></div><div class="hero-label">${s.remaining >= 0 ? `今天还剩约 ${s.remaining} kcal` : `今天已经吃得很充实，超出约 ${Math.abs(s.remaining)} kcal，下一餐按饿不饿来就好`}${s.plannedKcal ? ` · 待确认预记 ${s.plannedKcal} kcal` : ''}</div></div><span class="pill ${isMaintenance ? 'pill-yellow' : 'pill-coral'}">${isMaintenance ? '维持估算' : '当日目标快照'}</span><div class="progress ${s.ratio > 1 ? 'over' : ''}"><span style="width:${dom().clamp(s.ratio * 100, 0, 100)}%"></span></div></div>`;
        const grid = easy
          ? `<div class="overview-grid"><div class="overview-mini"><span class="mini-label">${ui().icon('calendar')}贴纸数量</span><strong>${s.actualCount} 枚</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('recipes')}实际餐次</span><strong>${new Set(s.actualRecords.map((r) => r.meal)).size} 餐</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('drop')}饮水</span><strong>${s.water} ml</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('shoe')}运动时长</span><strong>${s.exerciseMin} 分钟</strong></div></div>`
          : `<div class="overview-grid"><div class="overview-mini"><span class="mini-label">${ui().icon('drop')}饮水</span><strong>${s.water} / ${s.waterGoal} ml</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('shoe')}运动</span><strong>${s.exerciseMin} 分钟 · 估算 ${s.exerciseKcal} kcal</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('calendar')}贴纸数量</span><strong>${s.actualCount} 枚</strong></div><div class="overview-mini"><span class="mini-label">${ui().icon('clock')}预记数量</span><strong>${s.plannedCount} 枚</strong></div></div>`;
        panel.querySelector('.modal-body').innerHTML = `<div class="overview-sheet">
          ${hero}${macros}${grid}
          ${isMaintenance ? `<div class="maintenance-note"><span>${ui().icon('leaf')}维持估算，尚未制定计划</span><button type="button" class="link-btn" data-overview-go-plan>去制定一周计划${ui().icon('arrowRight')}</button></div>` : ''}
          ${pendingHtml}
          <div class="overview-mode-row"><div><strong>轻松模式</strong><p>${easy ? '数值先收起来，贴纸和记录都还在。' : '打开后，全应用隐藏热量、宏量营养与占比数值。'}</p></div>${ui().settingSwitch(easy, 'data-overview-easy', '轻松模式')}</div>
          ${easy ? `<div class="overview-mode-row sub"><div><strong>同时隐藏体重</strong><p>默认关闭；体重数值也能一起收起。</p></div>${ui().settingSwitch(!!state.settings.hideWeight, 'data-overview-hide-weight', '同时隐藏体重')}</div>` : `<p class="overview-readonly-note">${ui().icon('lock')}今日速览是只读浮层，不提供记餐入口；补记和记一餐请回到日历。</p>`}
          <div class="overview-actions"><button type="button" class="btn btn-soft" data-overview-calendar>查看日历</button><button type="button" class="btn btn-primary" data-overview-close>关闭</button></div>
        </div>`;
        panel.querySelector('[data-overview-close]').onclick = () => ui().closeModal();
        panel.querySelector('[data-overview-calendar]').onclick = () => { ui().closeModal(true); this.goToDate(today, false); };
        const goPlan = panel.querySelector('[data-overview-go-plan]'); if (goPlan) goPlan.onclick = () => { ui().closeModal(true); this.switchTab('plan'); };
        panel.querySelector('[data-overview-easy]').onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); this.applyPreferences(); this.refresh(); paint(panel); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
        const hide = panel.querySelector('[data-overview-hide-weight]'); if (hide) hide.onclick = () => { store().setSetting('hideWeight', !store().state.settings.hideWeight); this.refresh(); paint(panel); };
        panel.querySelectorAll('[data-overview-confirm]').forEach((btn) => { btn.onclick = () => { const rec = store().confirmRecord(btn.dataset.overviewConfirm); if (!rec) return; this.refresh(); this.pulseEgg('recorded'); paint(panel); ui().toast('已确认，这枚贴纸计入今天啦'); }; });
      };
      ui().openModal({ title: '今日速览', eyebrow: '只读 · 今天的记录与目标', className: 'modal-tall modal-overview', content: '<div class="overview-sheet"></div>', onMount: paint });
    },

    pulseEgg(type) {
      const durations = { touched: 2600, recorded: 5000, exercise: 6000, water: 6000 }; const duration = durations[type] || 3000;
      this.ui.eggTransient = { type, until: Date.now() + duration };
      const floatBtn = document.getElementById('egg-float'); if (floatBtn) { floatBtn.classList.remove('is-pulsing'); void floatBtn.offsetWidth; floatBtn.classList.add('is-pulsing'); setTimeout(() => floatBtn.classList.remove('is-pulsing'), 850); }
      if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true });
      clearTimeout(this.eggTransientTimer);
      this.eggTransientTimer = setTimeout(() => { if (this.ui.eggTransient && Date.now() >= this.ui.eggTransient.until) { this.ui.eggTransient = null; if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true }); } }, duration + 50);
    },
    showFloatBubble(text) {
      if (!text) return;
      let b = document.getElementById('egg-float-bubble');
      if (!b) { b = document.createElement('div'); b.id = 'egg-float-bubble'; b.className = 'egg-float-bubble'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b); }
      b.textContent = text;
      const btn = document.getElementById('egg-float');
      if (btn) {
        const r = btn.getBoundingClientRect(); const bw = 210;
        const left = Math.min(window.innerWidth - bw - 10, Math.max(10, r.left + r.width / 2 - bw / 2));
        b.style.left = `${left}px`; b.style.width = `${bw}px`; b.style.top = `${Math.max(10, r.top - 46)}px`;
      }
      b.classList.add('is-show');
      clearTimeout(this.floatBubbleTimer);
      this.floatBubbleTimer = setTimeout(() => b.classList.remove('is-show'), 1800);
    },
    evaluateAdaptive() {
      const res = dom().checkAdaptive(store().state, dom().dateKey());
      if (res && res.applied) { store().save(); ui().toast(res.adjustment.increase > 0 ? '这两天按原计划有点紧，壳壳把目标放宽了一点，计划页可以查看或撤销' : '壳壳把餐单换得更方便了一点，计划页可以查看或撤销', { duration: 5200, tone: 'warm' }); }
      return res || { applied: false };
    },
    afterMealSaved(record, message) {
      this.ui.stickerEdit = null; this.refresh(); const adj = this.evaluateAdaptive();
      if (record && record.status === 'actual') this.pulseEgg('recorded');
      if (!adj.applied) ui().toast(message || '这一餐贴好了');
      ui().announce(record && record.status === 'planned' ? '预记贴纸已经保存，不计入已摄入' : '餐食和贴纸已保存，已计入当日记录');
    },
    enterStickerEdit(date, stickerId) {
      if (KD.tabs.calendar && KD.tabs.calendar.enterStickerEdit) KD.tabs.calendar.enterStickerEdit(date, stickerId);
    },

    resetRuntimeState(tab = 'calendar') {
      const state = store().state; const today = dom().dateKey(); const oldManualTab = this.activeTab;
      if (KD.tabs[oldManualTab] && KD.tabs[oldManualTab].unmount) KD.tabs[oldManualTab].unmount();
      this.ui = { activeTab: tab, selectedDate: today, calendarMonth: today.slice(0, 7), stickerEdit: null, eggTransient: null, trendRange: 7, recipeBatch: 0, recipeCategory: '全部', recipeQuery: '', planEditing: false, planDayIndex: 0, openPlanPrefs: false, wardrobeOccasion: '通勤', wardrobeFilter: '全部', eggRoom: (state.egg.unlockedRooms || [])[0] || 'sunroom' };
      this.activeTab = tab; this.lastDay = today; this.applyPreferences(); this.updateNav(); this.renderPage({ scrollTop: 0 }); requestAnimationFrame(() => this.applyFloatPosition());
    },

    openSettings() {
      const paint = (panel) => {
        const state = store().state; const s = state.settings; const easy = !!s.easyMode;
        const synced = !!(KD.auth && KD.auth.state && KD.auth.state.user && KD.auth.state.status !== 'anonymous');
        panel.querySelector('.modal-body').innerHTML = `<div class="settings-modal">
          <section class="settings-section" data-account-section>${KD.account ? KD.account.settingsSectionContent() : ''}</section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('sparkles')}显示偏好</div>
            <div class="setting-row"><div><strong>轻松模式</strong><p>全应用隐藏热量、宏量营养数值与供能占比；贴纸、克数、饮水、运动记录继续可用。</p></div>${ui().settingSwitch(easy, 'data-setting-easy', '轻松模式')}</div>
            <div class="setting-row sub ${easy ? '' : 'is-disabled'}"><div><strong>同时隐藏体重</strong><p>${easy ? '体重数值与体重趋势图一并收起；关闭轻松模式时自动恢复。' : '开启轻松模式后，可以选择把体重数值也一起收起。'}</p></div>${ui().settingSwitch(easy && !!s.hideWeight, `data-setting-hide-weight ${easy ? '' : 'disabled'}`, '同时隐藏体重')}</div>
          </section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('heart')}陪伴与提醒</div>
            <div class="setting-row"><div><strong>每日复盘提醒</strong><p>21:00 后提醒“壳壳把今天的复盘放在房间里了”；关闭后卡片仍会生成。</p></div>${ui().settingSwitch(!!s.reviewNotify, 'data-setting-review', '每日复盘提醒')}</div>
            <div class="setting-row"><div><strong>周报 / 月报轻提示</strong><p>周报与月报由本地模板自动生成，不自动发布到外部平台。</p></div>${ui().settingSwitch(!!s.weeklyNotify, 'data-setting-weekly', '周报轻提示')}</div>
            <div class="setting-row"><div><strong>减少动态效果</strong><p>壳壳、贴纸与页面切换动效降级为静态或淡入淡出。</p></div>${ui().settingSwitch(!!s.reduceMotion, 'data-setting-motion', '减少动态效果')}</div>
            <div class="setting-row"><div><strong>预记到点提醒</strong><p>预记提醒默认关闭；仅在创建预记时主动打开才会提醒一次。</p></div>${ui().settingSwitch(!!s.plannedReminders, 'data-setting-planned', '预记到点提醒')}</div>
            <div class="helper-banner warm">${ui().icon('sparkles')}<span>提醒开关只保存偏好：不会主动请求系统通知权限，也不会发送外部消息。</span></div>
          </section>
          <section class="settings-section"><div class="settings-section-title">${ui().icon('lock')}隐私与数据</div>
            <div class="setting-row static"><div><strong>数据位置</strong><p>${synced ? '未登录时只保存在本机；登录后餐食、计划与体重等会按账号同步到云端。体型照片仅在开启「体型照片云同步」后上传。' : '当前未登录，餐食、体型照片、体重、围度与全部记录只保存在此浏览器的本机存储中；登录后可按账号同步。'}</p></div><span class="pill pill-teal">${synced ? '本机 + 云端' : '仅本机'}</span></div>
            <div class="setting-row static"><div><strong>体型照片云同步</strong><p>${s.bodyCloudSync ? '已开启：体型打卡与对比照片会随账号同步；关闭后会从云端删除照片副本，本机照片保留。' : '默认关闭：只同步文字与数值，体型照片只保留在本机。'}</p></div><span class="pill ${s.bodyCloudSync ? 'pill-yellow' : 'pill-outline'}">${s.bodyCloudSync ? '已开启' : '已关闭'}</span></div>
            <div class="settings-data-actions"><button type="button" class="btn btn-soft btn-small" data-reset-demo>${ui().icon('sparkles')}恢复演示数据</button><button type="button" class="btn btn-danger-soft btn-small" data-reset-fresh>${ui().icon('trash')}清空为全新用户</button></div>
          </section>
          <section class="settings-about"><div class="settings-about-egg"><img class="pet-mini" src="assets/pet.png" alt=""></div><div><strong>壳壳日记 · V1.0</strong><p>把每一餐贴成手账，让数据有温度，让陪伴有分寸。</p><small>6 个 Tab 原位增强 · 本地优先 · 离线可用 · 可选账号同步</small></div></section>
        </div>`;
        const refreshAndPaint = () => { this.applyPreferences(); this.refresh(); paint(panel); };
        panel.querySelector('[data-setting-easy]').onclick = () => { const next = !store().state.settings.easyMode; store().setEasyMode(next); refreshAndPaint(); ui().toast(next ? '数值先收起来，贴纸和记录都还在。' : '数值恢复显示，记录和目标都没有改变。'); };
        const hide = panel.querySelector('[data-setting-hide-weight]'); if (hide) hide.onclick = () => { if (!store().state.settings.easyMode) { ui().toast('开启轻松模式后，也可以把体重一起收起'); return; } store().setSetting('hideWeight', !store().state.settings.hideWeight); refreshAndPaint(); };
        const bindToggle = (selector, key, messageOn, messageOff) => { const btn = panel.querySelector(selector); if (btn) btn.onclick = () => { const next = !store().state.settings[key]; store().setSetting(key, next); refreshAndPaint(); if (next && messageOn) ui().toast(messageOn); else if (!next && messageOff) ui().toast(messageOff); }; };
        bindToggle('[data-setting-review]', 'reviewNotify', '每日复盘提醒已开启（本地偏好）', '每日复盘提醒已关闭，21:00 后卡片仍会生成');
        bindToggle('[data-setting-weekly]', 'weeklyNotify', '周报 / 月报轻提示已开启', '周报 / 月报轻提示已关闭');
        bindToggle('[data-setting-motion]', 'reduceMotion', '已减少动态效果', '动效已恢复');
        bindToggle('[data-setting-planned]', 'plannedReminders', '预记提醒默认开启（本地偏好）', '预记到点提醒已关闭');
        const syncResetWarning = synced ? ' 已登录账号时，这次重置会同步到云端并影响其他设备；只想重置本机请先退出登录。' : '';
        panel.querySelector('[data-reset-demo]').onclick = async () => { const ok = await ui().confirm({ title: '恢复演示数据', message: '会覆盖当前本机上的所有记录，并恢复为带示例计划、贴纸与体型打卡的演示状态。', detail: `这个操作无法撤销。${syncResetWarning}`, confirmText: '恢复演示数据', cancelText: '先不恢复', danger: true }); if (!ok) { this.openSettings(); return; } store().resetDemo(); ui().closeModal(true); this.resetRuntimeState('calendar'); ui().toast('演示数据已经恢复'); };
        panel.querySelector('[data-reset-fresh]').onclick = async () => { const ok = await ui().confirm({ title: '清空为全新用户', message: '会删除当前本机上的计划、餐食、饮水、运动、复盘和体型打卡，只保留基础衣橱与默认设置。', detail: `这个操作无法撤销。新用户会先使用“维持估算”，并可从计划页制定一周计划。${syncResetWarning}`, confirmText: '清空并重新开始', cancelText: '先不清空', danger: true }); if (!ok) { this.openSettings(); return; } store().resetFresh(); ui().closeModal(true); this.resetRuntimeState('calendar'); ui().toast('已经准备好一份空白手账，慢慢来就好'); };
      };
      ui().openModal({ title: '设置与隐私', eyebrow: '显示 · 陪伴 · 隐私', className: 'modal-tall modal-settings', content: '<div class="settings-modal"></div>', onMount: paint });
    },

    setupFloatDrag() {
      const btn = document.getElementById('egg-float'); const appEl = document.getElementById('app'); if (!btn || !appEl) return;
      let drag = null; let suppressClick = 0;
      const floatLines = ['我在呢～', '今天想吃什么呀？', '点我，我会跳给你看！', '记得喝水呀～', '陪我玩一会儿嘛～'];
      const activate = () => { if (Date.now() < suppressClick) return; const wasEgg = this.activeTab === 'egg'; this.switchTab('egg'); setTimeout(() => this.pulseEgg('touched'), wasEgg ? 0 : 40); this.showFloatBubble(floatLines[Math.floor(Math.random() * floatLines.length)]); };
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const appRect = appEl.getBoundingClientRect(); const btnRect = btn.getBoundingClientRect();
        drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, origLeft: btnRect.left - appRect.left, origTop: btnRect.top - appRect.top, width: btnRect.width, height: btnRect.height, appW: appRect.width, appH: appRect.height, moved: false, left: btnRect.left - appRect.left, top: btnRect.top - appRect.top };
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
      });
      btn.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; btn.classList.add('is-dragging'); }
        if (!drag.moved) return;
        const maxTop = Math.max(8, drag.appH - 56 - drag.height - 8); drag.top = dom().clamp(drag.origTop + dy, 8, maxTop); drag.left = dom().clamp(drag.origLeft + dx, 4, drag.appW - drag.width - 4);
        btn.style.left = `${drag.left}px`; btn.style.top = `${drag.top}px`; btn.style.right = 'auto'; btn.style.bottom = 'auto';
      });
      const finish = (e) => {
        if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
        const d = drag; drag = null; btn.classList.remove('is-dragging');
        if (!d.moved) { activate(); return; }
        suppressClick = Date.now() + 300; const side = (d.left + d.width / 2) < d.appW / 2 ? 'left' : 'right'; const left = side === 'left' ? 6 : d.appW - d.width - 6; btn.style.left = `${left}px`; btn.style.top = `${d.top}px`; btn.style.right = 'auto'; btn.style.bottom = 'auto';
        store().setSetting('eggFloat', { top: Math.round(d.top), side });
      };
      btn.addEventListener('pointerup', finish); btn.addEventListener('pointercancel', finish);
      btn.addEventListener('click', (e) => { if (e.detail === 0) activate(); });
      btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
    },
    applyFloatPosition() {
      const btn = document.getElementById('egg-float'); const appEl = document.getElementById('app'); if (!btn || !appEl) return; const saved = store().state.settings.eggFloat;
      if (!saved) { btn.style.left = ''; btn.style.top = ''; btn.style.right = ''; btn.style.bottom = ''; return; }
      const maxTop = Math.max(8, appEl.clientHeight - 56 - btn.offsetHeight - 8); const top = dom().clamp(Number(saved.top) || 0, 8, maxTop); const left = saved.side === 'left' ? 6 : appEl.clientWidth - btn.offsetWidth - 6;
      btn.style.bottom = 'auto'; btn.style.right = 'auto'; btn.style.top = `${top}px`; btn.style.left = `${left}px`;
    },
    setupGlobalEvents() {
      window.addEventListener('keke-save-error', () => { const now = Date.now(); if (now - (this.ui.lastStorageErrorAt || 0) < 5000) return; this.ui.lastStorageErrorAt = now; ui().toast('本机存储空间不足，这次改动可能没有保存。可以先删除几张旧照片后再试', { duration: 5600, tone: 'warm' }); });
      window.addEventListener('resize', () => this.applyFloatPosition());
      window.addEventListener('online', () => ui().toast('网络回来了，AI 识别可以重新使用'));
      window.addEventListener('offline', () => ui().toast('现在离线也能拍照记餐、手动搜索和编辑，记录会保存在本机', { duration: 4200 }));
      window.addEventListener('beforeunload', () => { try { store().save(true); } catch (_) {} });
      window.addEventListener('error', () => { try { ui().toast('刚才有点小状况，你的记录仍保存在本机'); } catch (_) {} });
      setInterval(() => {
        const today = dom().dateKey(); const now = new Date();
        if (today !== this.lastDay) { this.lastDay = today; this.ui.selectedDate = today; this.ui.calendarMonth = today.slice(0, 7); this.evaluateAdaptive(); if (!ui().isModalOpen()) this.refresh({ scrollTop: 0 }); }
        else if (this.activeTab === 'egg' && !ui().isModalOpen()) this.refresh({ keepScroll: true });
        const dot = document.getElementById('egg-float'); if (dot) dot.classList.remove('has-dot');
      }, 30000);
    }
  };

  KD.app = app;
  try { app.init(); }
  catch (err) {
    console.error('应用初始化失败', err); const root = document.getElementById('page-root'); if (root) root.innerHTML = '<div class="page"><div class="card state-empty"><h3>壳壳日记没有成功打开</h3><p>请刷新页面重试。问题信息已输出到控制台。</p><button type="button" class="btn btn-primary" onclick="location.reload()">重新加载</button></div></div>';
  }
})();
